import secrets

from django.conf import settings
from django.db import models


def generate_api_key() -> str:
    return f"sk_live_{secrets.token_urlsafe(32)}"


class UserProfile(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="profile",
    )
    google_id = models.CharField(max_length=255, unique=True, blank=True, null=True)
    picture = models.URLField(blank=True, default="")
    api_key = models.CharField(max_length=128, unique=True, default=generate_api_key)
    api_key_created_at = models.DateTimeField(auto_now_add=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def regenerate_api_key(self) -> str:
        self.api_key = generate_api_key()
        self.save(update_fields=["api_key", "updated_at"])
        return self.api_key

    def __str__(self) -> str:
        return f"{self.user.email} profile"
