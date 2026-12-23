
"""
GenTap Digital Card API Views
"""

from django.shortcuts import get_object_or_404

from rest_framework import status, viewsets
from rest_framework.exceptions import NotFound
from rest_framework.parsers import (
    FormParser,
    JSONParser,
    MultiPartParser,
)
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from profiles.models import Profile

from .models import SocialLink, Service, Project, CardTheme

from .serializers import (
    SocialLinkSerializer,
    ServiceSerializer,
    ProjectSerializer,
    CardThemeSerializer,
)


class UserProfileMixin:
    """
    Provides access only to the authenticated user's profile.
    """

    def get_user_profile(self):
        try:
            return Profile.objects.get(user=self.request.user)
        except Profile.DoesNotExist:
            raise NotFound(
                "Please create your GenTap profile first."
            )


class SocialLinkViewSet(UserProfileMixin, viewsets.ModelViewSet):
    """
    Create, view, update and delete social links.
    """

    serializer_class = SocialLinkSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get_queryset(self):
        return SocialLink.objects.filter(
            profile__user=self.request.user
        )

    def perform_create(self, serializer):
        serializer.save(profile=self.get_user_profile())


class ServiceViewSet(UserProfileMixin, viewsets.ModelViewSet):
    """
    Create, view, update and delete services.
    """

    serializer_class = ServiceSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get_queryset(self):
        return Service.objects.filter(
            profile__user=self.request.user
        )

    def perform_create(self, serializer):
        serializer.save(profile=self.get_user_profile())


class ProjectViewSet(UserProfileMixin, viewsets.ModelViewSet):
    """
    Create, view, update and delete portfolio projects.
    """

    serializer_class = ProjectSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get_queryset(self):
        return Project.objects.filter(
            profile__user=self.request.user
        )

    def perform_create(self, serializer):
        serializer.save(profile=self.get_user_profile())


class CardThemeView(UserProfileMixin, APIView):
    """
    Create, view and update digital card theme settings.
    """

    permission_classes = [IsAuthenticated]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get(self, request):
        profile = self.get_user_profile()

        try:
            theme = CardTheme.objects.get(profile=profile)
        except CardTheme.DoesNotExist:
            return Response(
                {
                    "success": False,
                    "message": "Card theme not found.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = CardThemeSerializer(
            theme,
            context={"request": request},
        )

        return Response(
            {
                "success": True,
                "theme": serializer.data,
            },
            status=status.HTTP_200_OK,
        )

    def post(self, request):
        profile = self.get_user_profile()

        if CardTheme.objects.filter(profile=profile).exists():
            return Response(
                {
                    "success": False,
                    "message": "A card theme already exists. Please update it.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = CardThemeSerializer(
            data=request.data,
            context={"request": request},
        )

        if serializer.is_valid():
            theme = serializer.save(profile=profile)

            return Response(
                {
                    "success": True,
                    "message": "Card theme created successfully.",
                    "theme": CardThemeSerializer(
                        theme,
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
        return self.update_theme(request, partial=False)

    def patch(self, request):
        return self.update_theme(request, partial=True)

    def update_theme(self, request, partial=False):
        profile = self.get_user_profile()

        theme = get_object_or_404(
            CardTheme,
            profile=profile,
        )

        serializer = CardThemeSerializer(
            theme,
            data=request.data,
            partial=partial,
            context={"request": request},
        )

        if serializer.is_valid():
            serializer.save()

            return Response(
                {
                    "success": True,
                    "message": "Card theme updated successfully.",
                    "theme": serializer.data,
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
