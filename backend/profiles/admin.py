
"""
GenTap Profile Administration
"""

from django.contrib import admin

from .models import Profile


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):

    list_display = (
        "name",
        "user",
        "role",
        "company",
        "is_public",
        "created_at",
        "updated_at",
    )

    list_filter = (
        "is_public",
        "created_at",
        "updated_at",
    )

    search_fields = (
        "name",
        "user__email",
        "role",
        "company",
        "email",
        "phone",
    )

    readonly_fields = (
        "id",
        "slug",
        "created_at",
        "updated_at",
    )

    fieldsets = (
        ("Account", {
            "fields": (
                "user",
            )
        }),
        ("Professional Information", {
            "fields": (
                "name",
                "slug",
                "role",
                "company",
                "bio",
            )
        }),
        ("Contact Information", {
            "fields": (
                "email",
                "phone",
                "website",
                "location",
            )
        }),
        ("Images", {
            "fields": (
                "profile_image",
                "cover_image",
            )
        }),
        ("Visibility", {
            "fields": (
                "is_public",
            )
        }),
        ("Timestamps", {
            "fields": (
                "id",
                "created_at",
                "updated_at",
            )
        }),
    )

    ordering = ("-created_at",)

    list_per_page = 25
