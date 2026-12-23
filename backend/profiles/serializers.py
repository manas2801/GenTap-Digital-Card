
"""
GenTap Profile Serializers
"""

from rest_framework import serializers

from .models import Profile


class ProfileSerializer(serializers.ModelSerializer):
    """
    Serializer for creating, viewing and updating
    a user's GenTap digital card profile.
    """

    class Meta:
        model = Profile

        fields = [
            "id",
            "name",
            "slug",
            "role",
            "company",
            "email",
            "phone",
            "website",
            "bio",
            "profile_image",
            "cover_image",
            "location",
            "is_public",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "slug",
            "created_at",
            "updated_at",
        ]


class PublicProfileSerializer(serializers.ModelSerializer):
    """
    Serializer for public GenTap digital cards.
    Exposes only information intended for public display.
    """

    class Meta:
        model = Profile

        fields = [
            "name",
            "slug",
            "role",
            "company",
            "email",
            "phone",
            "website",
            "bio",
            "profile_image",
            "cover_image",
            "location",
        ]
