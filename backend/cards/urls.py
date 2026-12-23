
"""
GenTap Digital Card URL Configuration
"""

from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    SocialLinkViewSet,
    ServiceViewSet,
    ProjectViewSet,
    CardThemeView,
)


router = DefaultRouter()

router.register("social-links", SocialLinkViewSet, basename="social-link")
router.register("services", ServiceViewSet, basename="service")
router.register("projects", ProjectViewSet, basename="project")


urlpatterns = [
    path("", include(router.urls)),
    path("theme/", CardThemeView.as_view(), name="card-theme"),
]
