from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from profiles.models import Profile


User = get_user_model()


class ProfileAPITests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="profile-test@example.com",
            password="TestPassword@12345",
        )

        self.client.force_authenticate(user=self.user)

        self.profile = Profile.objects.create(
            user=self.user,
            name="GenTap Test User",
            role="Software Developer",
            company="GenTap",
            email=self.user.email,
            bio="Testing the GenTap profile API.",
            is_public=True,
        )

    def test_authenticated_user_can_retrieve_own_profile(self):
        response = self.client.get("/api/profiles/me/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["success"], True)
        self.assertEqual(response.data["profile"]["name"], "GenTap Test User")

    def test_authenticated_user_can_update_own_profile(self):
        response = self.client.patch(
            "/api/profiles/me/",
            {
                "name": "Updated GenTap User",
                "role": "Marketing Executive",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.profile.refresh_from_db()

        self.assertEqual(self.profile.name, "Updated GenTap User")
        self.assertEqual(self.profile.role, "Marketing Executive")

    def test_unauthenticated_user_cannot_access_private_profile_api(self):
        self.client.force_authenticate(user=None)

        response = self.client.get("/api/profiles/me/")

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_public_profile_is_available(self):
        self.client.force_authenticate(user=None)

        response = self.client.get(
            f"/api/profiles/public/{self.profile.slug}/"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data["success"])
        self.assertEqual(
            response.data["profile"]["name"],
            "GenTap Test User",
        )

    def test_private_profile_is_not_publicly_available(self):
        self.profile.is_public = False
        self.profile.save()

        self.client.force_authenticate(user=None)

        response = self.client.get(
            f"/api/profiles/public/{self.profile.slug}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )