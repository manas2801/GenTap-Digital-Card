
from django.urls import path

from .views import MyProfileView, PublicProfileView
from .admin_views import (
    AdminCustomerListCreateView,
    AdminCustomerDetailView,
)

urlpatterns = [
    path("me/", MyProfileView.as_view(), name="my-profile"),

    path(
        "public/<slug:slug>/",
        PublicProfileView.as_view(),
        name="public-profile",
    ),

    path(
        "admin/customers/",
        AdminCustomerListCreateView.as_view(),
        name="admin-customer-list-create",
    ),

    path(
        "admin/customers/<uuid:profile_id>/",
        AdminCustomerDetailView.as_view(),
        name="admin-customer-detail",
    ),
]
