from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from rest_framework import status


User = get_user_model()


class AccountAuthenticationTests(APITestCase):
    def setUp(self):
        self.email = "gentap-test@example.com"
        self.password = "TestPassword@12345"

        self.user = User.objects.create_user(
            email=self.email,
            password=self.password,
        )

    def test_login_with_valid_credentials(self):
        response = self.client.post(
            "/api/accounts/login/",
            {
                "email": self.email,
                "password": self.password,
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("token", response.data)
        self.assertIn("user", response.data)

    def test_login_with_invalid_password(self):
        response = self.client.post(
            "/api/accounts/login/",
            {
                "email": self.email,
                "password": "WrongPassword123!",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
           status.HTTP_401_UNAUTHORIZED,
        )

    def test_current_user_requires_authentication(self):
        response = self.client.get("/api/accounts/me/")

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_authenticated_user_can_access_current_user(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.get("/api/accounts/me/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["success"], True)
        self.assertEqual(response.data["user"]["email"], self.email)

    def test_logout_requires_authentication(self):
        response = self.client.post("/api/accounts/logout/")

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_authenticated_user_can_logout(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post("/api/accounts/logout/")

        self.assertIn(
            response.status_code,
            [
                status.HTTP_200_OK,
                status.HTTP_204_NO_CONTENT,
            ],
        )