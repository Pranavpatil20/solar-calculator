from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.authentication import APIKeyAuthentication, JWTAuthentication

from .services import calculate_solar


class SolarCalculateView(APIView):
    """
    Public REST API for the solar calculator.

    Protected by per-user API key (X-API-Key header).
    JWT from the web app is also accepted so the logged-in UI can call it.
    """

    authentication_classes = [APIKeyAuthentication, JWTAuthentication]
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        data = request.data or {}

        try:
            rooftop_area = float(data.get("rooftop_area_sqft", data.get("rooftop_area")))
        except (TypeError, ValueError):
            return Response(
                {"detail": "rooftop_area_sqft is required and must be a number"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        monthly_raw = data.get(
            "monthly_consumption_kwh",
            data.get("monthly_consumption"),
        )
        monthly = None
        if monthly_raw is not None and monthly_raw != "":
            try:
                monthly = float(monthly_raw)
            except (TypeError, ValueError):
                return Response(
                    {"detail": "monthly_consumption_kwh must be a number"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        consumer_type = data.get("consumer_type", "Commercial")

        try:
            result = calculate_solar(
                rooftop_area_sqft=rooftop_area,
                monthly_consumption_kwh=monthly,
                consumer_type=consumer_type,
            )
        except ValueError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        return Response(result)
