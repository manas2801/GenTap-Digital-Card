from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from profiles.models import Profile
from cards.models import SocialLink, Service, Project, CardTheme


User = get_user_model()


class DigitalCardAPITests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="card-test@example.com",
            password="TestPassword@12345",
        )

        self.client.force_authenticate(user=self.user)

        self.profile = Profile.objects.create(
            user=self.user,
            name="GenTap Card Tester",
            email=self.user.email,
            is_public=True,
        )

    def test_social_link_can_be_created(self):
        response = self.client.post(
            "/api/cards/social-links/",
            {
                "platform": "linkedin",
                "label": "LinkedIn",
                "url": "https://www.linkedin.com/in/gentap-test/",
                "display_order": 1,
                "is_visible": True,
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(SocialLink.objects.count(), 1)
        self.assertEqual(
            SocialLink.objects.first().profile,
            self.profile,
        )

    def test_service_can_be_created(self):
        response = self.client.post(
            "/api/cards/services/",
            {
                "title": "Web Development",
                "description": "Modern website development services.",
                "icon": "code",
                "display_order": 1,
                "is_visible": True,
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Service.objects.count(), 1)

    def test_project_can_be_created(self):
        response = self.client.post(
            "/api/cards/projects/",
            {
                "title": "GenTap Platform",
                "description": "Digital business card platform.",
                "project_url": "https://example.com/project",
                "display_order": 1,
                "is_featured": True,
                "is_visible": True,
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Project.objects.count(), 1)

    def test_theme_can_be_created(self):
        response = self.client.post(
            "/api/cards/theme/",
            {
                "theme_mode": "dark",
                "primary_color": "#073F35",
                "secondary_color": "#F2B44B",
                "background_color": "#052F28",
                "text_color": "#F8F4E9",
                "font_family": "Inter",
                "enable_animations": True,
                "enable_3d_effects": False,
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(CardTheme.objects.filter(profile=self.profile).exists())

    def test_user_cannot_access_card_data_without_authentication(self):
        self.client.force_authenticate(user=None)

        response = self.client.get("/api/cards/social-links/")

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_user_cannot_access_another_users_social_links(self):
        another_user = User.objects.create_user(
            email="another-card-user@example.com",
            password="TestPassword@12345",
        )

        another_profile = Profile.objects.create(
            user=another_user,
            name="Another User",
            email=another_user.email,
        )

        SocialLink.objects.create(
            profile=another_profile,
            platform="linkedin",
            label="Private LinkedIn",
            url="https://www.linkedin.com/in/private-user/",
        )

        response = self.client.get("/api/cards/social-links/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 0)