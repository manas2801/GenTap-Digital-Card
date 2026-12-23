
"""
GenTap Digital Card Administration
"""

from django.contrib import admin

from .models import CardTheme, Project, Service, SocialLink


@admin.register(SocialLink)
class SocialLinkAdmin(admin.ModelAdmin):
    list_display = (
        "profile",
        "platform",
        "label",
        "url",
        "is_visible",
        "display_order",
    )

    list_filter = (
        "platform",
        "is_visible",
    )

    search_fields = (
        "profile__name",
        "profile__user__email",
        "label",
        "url",
    )

    ordering = ("profile", "display_order")


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "profile",
        "description",
        "is_visible",
        "display_order",
    )

    list_filter = (
        "is_visible",
    )

    search_fields = (
        "title",
        "profile__name",
        "profile__user__email",
    )

    ordering = ("profile", "display_order")


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "profile",
        "is_featured",
        "is_visible",
        "display_order",
        "created_at",
    )

    list_filter = (
        "is_featured",
        "is_visible",
        "created_at",
    )

    search_fields = (
        "title",
        "profile__name",
        "profile__user__email",
        "description",
    )

    readonly_fields = (
        "id",
        "slug",
        "created_at",
        "updated_at",
    )

    ordering = ("profile", "display_order")


@admin.register(CardTheme)
class CardThemeAdmin(admin.ModelAdmin):
    list_display = (
        "profile",
        "theme_mode",
        "primary_color",
        "secondary_color",
        "enable_animations",
        "enable_3d_effects",
        "updated_at",
    )

    list_filter = (
        "theme_mode",
        "enable_animations",
        "enable_3d_effects",
    )

    search_fields = (
        "profile__name",
        "profile__user__email",
    )

    readonly_fields = (
        "id",
        "updated_at",
    )

    ordering = ("profile",)
