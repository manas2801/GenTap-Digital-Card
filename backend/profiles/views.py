
"""
GenTap Profile API Views
"""

from rest_framework import status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Profile
from .serializers import ProfileSerializer, PublicProfileSerializer

from cards.models import SocialLink, Service, Project, CardTheme
from cards.serializers import (
    SocialLinkSerializer,
    ServiceSerializer,
    ProjectSerializer,
    CardThemeSerializer,
)


class MyProfileView(APIView):
    """
    Allows an authenticated user to create, view,
    and update their own GenTap profile.
    """

    permission_classes = [IsAuthenticated]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get(self, request):
        try:
            profile = Profile.objects.get(user=request.user)
        except Profile.DoesNotExist:
            return Response(
                {
                    "success": False,
                    "message": "Profile not found. Please create your profile.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = ProfileSerializer(
            profile,
            context={"request": request},
        )

        return Response(
            {
                "success": True,
                "profile": serializer.data,
            },
            status=status.HTTP_200_OK,
        )

    def post(self, request):
        if Profile.objects.filter(user=request.user).exists():
            return Response(
                {
                    "success": False,
                    "message": "You already have a profile. Please update it.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = ProfileSerializer(
            data=request.data,
            context={"request": request},
        )

        if serializer.is_valid():
            profile = serializer.save(user=request.user)

            return Response(
                {
                    "success": True,
                    "message": "GenTap profile created successfully.",
                    "profile": ProfileSerializer(
                        profile,
                        context={"request": request},
                    ).data,
                },
                status=status.HTTP_201_CREATED,
            )

        return Response(
            {
                "success": False,
                "errors": serializer.errors,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    def put(self, request):
        return self.update_profile(request, partial=False)

    def patch(self, request):
        return self.update_profile(request, partial=True)

    def update_profile(self, request, partial=False):
        try:
            profile = Profile.objects.get(user=request.user)
        except Profile.DoesNotExist:
            return Response(
                {
                    "success": False,
                    "message": "Profile not found. Please create your profile first.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = ProfileSerializer(
            profile,
            data=request.data,
            partial=partial,
            context={"request": request},
        )

        if serializer.is_valid():
            serializer.save()

            return Response(
                {
                    "success": True,
                    "message": "GenTap profile updated successfully.",
                    "profile": serializer.data,
                },
                status=status.HTTP_200_OK,
            )

        return Response(
            {
                "success": False,
                "errors": serializer.errors,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )


class PublicProfileView(APIView):
    """
    Allows anyone to view a published GenTap digital card
    using its unique profile slug.
    """

    permission_classes = [AllowAny]

    def get(self, request, slug):
        try:
            profile = Profile.objects.get(
                slug=slug,
                is_public=True,
            )
        except Profile.DoesNotExist:
            return Response(
                {
                    "success": False,
                    "message": "This GenTap profile does not exist or is not public.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        context = {"request": request}

        social_links = SocialLink.objects.filter(
            profile=profile,
            is_visible=True,
        ).order_by("display_order", "created_at")

        services = Service.objects.filter(
            profile=profile,
            is_visible=True,
        ).order_by("display_order", "created_at")

        projects = Project.objects.filter(
            profile=profile,
            is_visible=True,
        ).order_by("display_order", "created_at")

        theme = CardTheme.objects.filter(
            profile=profile,
        ).first()

        return Response(
            {
                "success": True,
                "profile": PublicProfileSerializer(
                    profile,
                    context=context,
                ).data,
                "social_links": SocialLinkSerializer(
                    social_links,
                    many=True,
                    context=context,
                ).data,
                "services": ServiceSerializer(
                    services,
                    many=True,
                    context=context,
                ).data,
                "projects": ProjectSerializer(
                    projects,
                    many=True,
                    context=context,
                ).data,
                "theme": (
                    CardThemeSerializer(
                        theme,
                        context=context,
                    ).data
                    if theme
                    else None
                ),
            },
            status=status.HTTP_200_OK,
        )
