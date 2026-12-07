from django.urls import path

from .views import APIKeyView, GoogleLoginView, MeView

urlpatterns = [
    path("google/", GoogleLoginView.as_view(), name="google-login"),
    path("me/", MeView.as_view(), name="me"),
    path("api-key/", APIKeyView.as_view(), name="api-key"),
]
