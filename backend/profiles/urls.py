
"""
GenTap Profile URL Configuration
"""

from django.urls import path

from .views import MyProfileView, PublicProfileView


urlpatterns = [
    path("me/", MyProfileView.as_view(), name="my-profile"),
    path(
        "public/<slug:slug>/",
        PublicProfileView.as_view(),
        name="public-profile",
    ),
]
