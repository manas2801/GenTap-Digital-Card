
"""
GenTap Digital Card Serializers
"""

from rest_framework import serializers

from .models import SocialLink, Service, Project, CardTheme


class SocialLinkSerializer(serializers.ModelSerializer):
    class Meta:
        model = SocialLink
        fields = "__all__"
        read_only_fields = ["id", "profile", "created_at", "updated_at"]


class ServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = "__all__"
        read_only_fields = ["id", "profile", "created_at", "updated_at"]


class ProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = "__all__"
        read_only_fields = ["id", "profile", "created_at", "updated_at"]


class CardThemeSerializer(serializers.ModelSerializer):
    class Meta:
        model = CardTheme
        fields = "__all__"
        read_only_fields = ["id", "profile", "updated_at"]
