
from django.contrib.auth import get_user_model
from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import status
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Profile


User = get_user_model()


class AdminCustomerListCreateView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        profiles = Profile.objects.select_related("user").all()

        customers = [
            {
                "id": str(profile.id),
                "user_id": profile.user_id,
                "email": profile.user.email,
                "name": profile.name,
                "slug": profile.slug,
                "role": profile.role,
                "company": profile.company,
                "profile_image": (
                    request.build_absolute_uri(profile.profile_image.url)
                    if profile.profile_image
                    else None
                ),
                "phone": profile.phone,
                "website": profile.website,
                "bio": profile.bio,
                "location": profile.location,
                "is_public": profile.is_public,
                "created_at": profile.created_at,
            }
            for profile in profiles
        ]

        return Response({
            "success": True,
            "customers": customers,
            "count": len(customers),
        })

    @transaction.atomic
    def post(self, request):
        email = str(request.data.get("email", "")).strip().lower()
        password = request.data.get("password", "")
        name = str(request.data.get("name", "")).strip()

        if not email or not password or not name:
            return Response(
                {
                    "success": False,
                    "message": "Name, email and password are required.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if User.objects.filter(email=email).exists():
            return Response(
                {
                    "success": False,
                    "message": "An account with this email already exists.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = User.objects.create_user(
            email=email,
            password=password,
            is_active=True,
        )

        profile = Profile.objects.create(
            user=user,
            name=name,
            role=request.data.get("role", ""),
            company=request.data.get("company", ""),
            email=request.data.get("contact_email", email),
            phone=request.data.get("phone", ""),
            website=request.data.get("website", ""),
            bio=request.data.get("bio", ""),
            location=request.data.get("location", ""),
            is_public=request.data.get("is_public", True),
        )

        return Response(
            {
                "success": True,
                "message": "Customer created successfully.",
                "customer": {
                    "id": str(profile.id),
                    "email": user.email,
                    "name": profile.name,
                    "slug": profile.slug,
                    "is_public": profile.is_public,
                },
            },
            status=status.HTTP_201_CREATED,
        )


class AdminCustomerDetailView(APIView):
    permission_classes = [IsAdminUser]

    def get_profile(self, profile_id):
        return get_object_or_404(
            Profile.objects.select_related("user"),
            id=profile_id,
        )

    def put(self, request, profile_id):
        return self.update_customer(request, profile_id)

    def patch(self, request, profile_id):
        return self.update_customer(request, profile_id)

    @transaction.atomic
    def update_customer(self, request, profile_id):
        profile = self.get_profile(profile_id)

        fields = [
            "name",
            "role",
            "company",
            "email",
            "phone",
            "website",
            "bio",
            "location",
            "is_public",
        ]

        for field in fields:
            if field in request.data:
                setattr(profile, field, request.data[field])

        if "account_email" in request.data:
            account_email = str(
                request.data["account_email"]
            ).strip().lower()

            if User.objects.exclude(pk=profile.user_id).filter(
                email=account_email
            ).exists():
                return Response(
                    {
                        "success": False,
                        "message": "This account email is already in use.",
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            profile.user.email = account_email
            profile.user.save(update_fields=["email"])

        profile.save()

        return Response({
            "success": True,
            "message": "Customer updated successfully.",
            "customer": {
                "id": str(profile.id),
                "email": profile.user.email,
                "name": profile.name,
                "slug": profile.slug,
                "role": profile.role,
                "company": profile.company,
                "is_public": profile.is_public,
            },
        })

    @transaction.atomic
    def delete(self, request, profile_id):
        profile = self.get_profile(profile_id)
        user = profile.user

        profile_name = profile.name
        user.delete()

        return Response({
            "success": True,
            "message": f"{profile_name} was deleted successfully.",
        })
