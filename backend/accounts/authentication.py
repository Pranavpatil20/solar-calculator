from datetime import datetime, timedelta, timezone

import jwt
from django.conf import settings
from django.contrib.auth import get_user_model
from rest_framework import authentication, exceptions

from .models import UserProfile

User = get_user_model()


def create_access_token(user) -> str:
    payload = {
        "user_id": user.id,
        "email": user.email,
        "exp": datetime.now(timezone.utc)
        + timedelta(hours=settings.JWT_EXPIRY_HOURS),
        "iat": datetime.now(timezone.utc),
    }
    return jwt.encode(payload, settings.JWT_SECRET, algorithm="HS256")


class JWTAuthentication(authentication.BaseAuthentication):
    """Authenticate web UI requests via Bearer JWT from Google login."""

    keyword = "Bearer"

    def authenticate(self, request):
        header = authentication.get_authorization_header(request).decode("utf-8")
        if not header:
            return None

        parts = header.split()
        if len(parts) != 2 or parts[0] != self.keyword:
            return None

        token = parts[1]
        try:
            payload = jwt.decode(token, settings.JWT_SECRET, algorithms=["HS256"])
        except jwt.ExpiredSignatureError as exc:
            raise exceptions.AuthenticationFailed("Token has expired") from exc
        except jwt.InvalidTokenError as exc:
            raise exceptions.AuthenticationFailed("Invalid token") from exc

        try:
            user = User.objects.get(id=payload["user_id"])
        except User.DoesNotExist as exc:
            raise exceptions.AuthenticationFailed("User not found") from exc

        return (user, token)


class APIKeyAuthentication(authentication.BaseAuthentication):
    """Authenticate public REST API requests via X-API-Key header."""

    header_name = "HTTP_X_API_KEY"

    def authenticate(self, request):
        api_key = request.META.get(self.header_name)
        if not api_key:
            # Also accept Authorization: Api-Key <key>
            header = authentication.get_authorization_header(request).decode("utf-8")
            if header.startswith("Api-Key "):
                api_key = header[8:].strip()

        if not api_key:
            return None

        try:
            profile = UserProfile.objects.select_related("user").get(api_key=api_key)
        except UserProfile.DoesNotExist as exc:
            raise exceptions.AuthenticationFailed("Invalid API key") from exc

        if not profile.user.is_active:
            raise exceptions.AuthenticationFailed("User account is disabled")

        return (profile.user, api_key)
