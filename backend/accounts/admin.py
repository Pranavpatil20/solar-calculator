from django.contrib import admin

from .models import UserProfile


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "google_id", "api_key", "api_key_created_at", "created_at")
    search_fields = ("user__email", "google_id", "api_key")
    readonly_fields = ("api_key", "api_key_created_at", "created_at", "updated_at")
