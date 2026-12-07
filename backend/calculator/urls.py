from django.urls import path

from .views import SolarCalculateView

urlpatterns = [
    path("calculate/", SolarCalculateView.as_view(), name="solar-calculate"),
]
