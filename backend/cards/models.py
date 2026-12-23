
"""
GenTap Digital Card Models
"""

import uuid

from django.db import models
from django.utils.text import slugify

from profiles.models import Profile


class SocialLink(models.Model):
    """
    Social media and professional links displayed on a digital card.
    """

    PLATFORM_CHOICES = [
        ("linkedin", "LinkedIn"),
        ("instagram", "Instagram"),
        ("facebook", "Facebook"),
        ("github", "GitHub"),
        ("twitter", "X / Twitter"),
        ("youtube", "YouTube"),
        ("whatsapp", "WhatsApp"),
        ("telegram", "Telegram"),
        ("website", "Website"),
        ("other", "Other"),
    ]

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    profile = models.ForeignKey(
        Profile,
        on_delete=models.CASCADE,
        related_name="social_links",
    )

    platform = models.CharField(
        max_length=30,
        choices=PLATFORM_CHOICES,
    )

    label = models.CharField(max_length=100, blank=True)

    url = models.URLField(max_length=500)

    display_order = models.PositiveIntegerField(default=0)

    is_visible = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_order", "created_at"]
        verbose_name = "Social Link"
        verbose_name_plural = "Social Links"

    def __str__(self):
        return f"{self.get_platform_display()} - {self.profile.name}"


class Service(models.Model):
    """
    Services displayed on a user's digital card.
    """

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    profile = models.ForeignKey(
        Profile,
        on_delete=models.CASCADE,
        related_name="services",
    )

    title = models.CharField(max_length=150)

    description = models.CharField(max_length=300, blank=True)

    icon = models.CharField(max_length=50, blank=True)

    display_order = models.PositiveIntegerField(default=0)

    is_visible = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_order", "created_at"]
        verbose_name = "Service"
        verbose_name_plural = "Services"

    def __str__(self):
        return f"{self.title} - {self.profile.name}"


class Project(models.Model):
    """
    Portfolio projects displayed on a user's digital card.
    """

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    profile = models.ForeignKey(
        Profile,
        on_delete=models.CASCADE,
        related_name="projects",
    )

    title = models.CharField(max_length=180)

    slug = models.SlugField(max_length=200, blank=True)

    description = models.TextField(max_length=1500, blank=True)

    project_url = models.URLField(max_length=500, blank=True)

    image = models.ImageField(
        upload_to="cards/projects/",
        blank=True,
        null=True,
    )

    display_order = models.PositiveIntegerField(default=0)

    is_featured = models.BooleanField(default=False)

    is_visible = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_order", "-created_at"]
        verbose_name = "Project"
        verbose_name_plural = "Projects"

    def save(self, *args, **kwargs):
        if not self.slug and self.title:
            base_slug = slugify(self.title) or "project"
            candidate = base_slug
            counter = 1

            while Project.objects.filter(
                profile=self.profile,
                slug=candidate,
            ).exclude(pk=self.pk).exists():
                counter += 1
                candidate = f"{base_slug}-{counter}"

            self.slug = candidate

        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.title} - {self.profile.name}"


class CardTheme(models.Model):
    """
    Stores visual customization settings for a digital card.
    """

    THEME_CHOICES = [
        ("light", "Light"),
        ("dark", "Dark"),
        ("custom", "Custom"),
    ]

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    profile = models.OneToOneField(
        Profile,
        on_delete=models.CASCADE,
        related_name="theme",
    )

    theme_mode = models.CharField(
        max_length=20,
        choices=THEME_CHOICES,
        default="light",
    )

    primary_color = models.CharField(
        max_length=7,
        default="#073F35",
    )

    secondary_color = models.CharField(
        max_length=7,
        default="#F2B44B",
    )

    background_color = models.CharField(
        max_length=7,
        default="#F8F4E9",
    )

    text_color = models.CharField(
        max_length=7,
        default="#052F28",
    )

    font_family = models.CharField(
        max_length=100,
        default="Inter",
    )

    enable_animations = models.BooleanField(default=True)

    enable_3d_effects = models.BooleanField(default=False)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Card Theme"
        verbose_name_plural = "Card Themes"

    def __str__(self):
        return f"Theme - {self.profile.name}"
