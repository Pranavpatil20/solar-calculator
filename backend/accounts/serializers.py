from rest_framework import serializers


class UserSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    email = serializers.EmailField()
    first_name = serializers.CharField()
    last_name = serializers.CharField()
    picture = serializers.URLField(allow_blank=True)
    api_key = serializers.CharField()
    api_key_created_at = serializers.DateTimeField()


class GoogleAuthSerializer(serializers.Serializer):
    credential = serializers.CharField(
        help_text="Google ID token (credential) from Google Sign-In"
    )
