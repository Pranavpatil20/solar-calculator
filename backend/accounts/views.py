from django.conf import settings
from django.contrib.auth import get_user_model
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .authentication import create_access_token
from .models import UserProfile
from .serializers import GoogleAuthSerializer

User = get_user_model()


def serialize_user(user) -> dict:
    profile = user.profile
    return {
        "id": user.id,
        "email": user.email,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "picture": profile.picture,
        "api_key": profile.api_key,
        "api_key_created_at": profile.api_key_created_at,
    }


class GoogleLoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = GoogleAuthSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        credential = serializer.validated_data["credential"]

        if not settings.GOOGLE_CLIENT_ID:
            return Response(
                {"detail": "GOOGLE_CLIENT_ID is not configured on the server."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        try:
            info = id_token.verify_oauth2_token(
                credential,
                google_requests.Request(),
                settings.GOOGLE_CLIENT_ID,
            )
        except ValueError as exc:
            return Response(
                {"detail": f"Invalid Google token: {exc}"},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        email = info.get("email")
        google_id = info.get("sub")
        if not email or not google_id:
            return Response(
                {"detail": "Google account did not return an email."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                "username": email,
                "first_name": info.get("given_name", ""),
                "last_name": info.get("family_name", ""),
            },
        )

        if not created:
            user.first_name = info.get("given_name", user.first_name)
            user.last_name = info.get("family_name", user.last_name)
            user.save(update_fields=["first_name", "last_name"])

        profile, _ = UserProfile.objects.get_or_create(user=user)
        profile.google_id = google_id
        profile.picture = info.get("picture", "") or profile.picture
        profile.save(update_fields=["google_id", "picture", "updated_at"])

        token = create_access_token(user)
        return Response(
            {
                "token": token,
                "user": serialize_user(user),
            }
        )


class MeView(APIView):
    def get(self, request):
        return Response(serialize_user(request.user))


class APIKeyView(APIView):
    """Get current API key or regenerate it."""

    def get(self, request):
        profile = request.user.profile
        return Response(
            {
                "api_key": profile.api_key,
                "api_key_created_at": profile.api_key_created_at,
            }
        )

    def post(self, request):
        """Generate / regenerate API key."""
        profile = request.user.profile
        new_key = profile.regenerate_api_key()
        return Response(
            {
                "api_key": new_key,
                "api_key_created_at": profile.updated_at,
                "message": "API key regenerated successfully. Update any clients using the old key.",
            }
        )
