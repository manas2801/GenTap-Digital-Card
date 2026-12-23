
"""
GenTap Profile Models
"""

import uuid

from django.conf import settings
from django.db import models
from django.utils.text import slugify


def profile_image_upload_path(instance, filename):
    return f"profiles/{instance.user_id}/images/{filename}"


class Profile(models.Model):
    """
    Stores professional and personal information
    displayed on a user's GenTap digital card.
    """

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="profile",
    )

    name = models.CharField(max_length=150)

    slug = models.SlugField(
        max_length=180,
        unique=True,
        blank=True,
    )

    role = models.CharField(max_length=150, blank=True)

    company = models.CharField(max_length=150, blank=True)

    email = models.EmailField(blank=True)

    phone = models.CharField(max_length=30, blank=True)

    website = models.URLField(blank=True)

    bio = models.TextField(max_length=1000, blank=True)

    profile_image = models.ImageField(
        upload_to=profile_image_upload_path,
        blank=True,
        null=True,
    )

    cover_image = models.ImageField(
        upload_to=profile_image_upload_path,
        blank=True,
        null=True,
    )

    location = models.CharField(max_length=150, blank=True)

    is_public = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Profile"
        verbose_name_plural = "Profiles"
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        if not self.slug and self.name:
            base_slug = slugify(self.name) or "profile"
            candidate = base_slug
            counter = 1

            while Profile.objects.filter(slug=candidate).exclude(pk=self.pk).exists():
                counter += 1
                candidate = f"{base_slug}-{counter}"

            self.slug = candidate

        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.name} - {self.user.email}"
