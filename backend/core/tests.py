from datetime import timedelta

from django.contrib.auth.models import User
from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from .models import (
    Customer, InventoryBalance, Product, ProductGroup, Sale, Unit, Warehouse,
)


class ERPApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username="admin", password="StrongPass123!", is_staff=True
        )
        self.group = ProductGroup.objects.create(group_name="Raw")
        self.unit = Unit.objects.create(unit_name="Kilogram", unit_symbol="kg")
        self.source = Warehouse.objects.create(
            warehouse_name="Main", warehouse_type="main"
        )
        self.target = Warehouse.objects.create(
            warehouse_name="Second", warehouse_type="branch"
        )

    def authenticate(self):
        response = self.client.post(
            "/staff/auth/login",
            {"username": "admin", "password": "StrongPass123!"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {response.data['access_token']}"
        )

    def test_login_me_and_product_crud(self):
        self.authenticate()
        me = self.client.get("/staff/auth/me")
        self.assertEqual(me.status_code, 200)
        self.assertEqual(me.data["username"], "admin")

        created = self.client.post(
            "/products",
            {
                "product_name": "Flour",
                "product_group_id": self.group.pk,
                "unit_id": self.unit.pk,
                "product_type": "raw_material",
                "sale_price": 10,
            },
            format="json",
        )
        self.assertEqual(created.status_code, 201)
        product_id = created.data["product_id"]
        self.assertEqual(created.data["product_name"], "Flour")

        listed = self.client.get("/products")
        self.assertEqual(listed.status_code, 200)
        self.assertEqual(listed.data["total"], 1)

        updated = self.client.patch(
            f"/products/{product_id}",
            {"product_name": "Fine Flour"},
            format="json",
        )
        self.assertEqual(updated.status_code, 200)
        self.assertEqual(updated.data["product_name"], "Fine Flour")

        top_products = self.client.get("/dashboard/top-products")
        self.assertEqual(top_products.status_code, 200)

    def test_checkout_and_customer_360(self):
        product = Product.objects.create(
            product_name="Bread",
            product_group=self.group,
            unit=self.unit,
            product_type="finished_good",
            sale_price=25,
        )
        response = self.client.post(
            "/checkout",
            {
                "customer_name": "Sara",
                "mobile": "09120000000",
                "shipping_address": "Tehran",
                "items": [{"product_id": product.pk, "quantity": 2}],
            },
            format="json",
        )
        self.assertEqual(response.status_code, 201)

        self.authenticate()
        address = self.client.post(
            "/customers/1/addresses",
            {"address": "Tehran", "is_default": True},
            format="json",
        )
        self.assertEqual(address.status_code, 201)
        contact = self.client.post(
            "/customers/1/contacts",
            {"contact_name": "Sara", "is_primary": True},
            format="json",
        )
        self.assertEqual(contact.status_code, 201)

        customer_360 = self.client.get("/customers/1/360")
        self.assertEqual(customer_360.status_code, 200)
        self.assertEqual(customer_360.data["customer"]["customer_name"], "Sara")
        self.assertEqual(len(customer_360.data["addresses"]), 1)
        self.assertEqual(len(customer_360.data["contacts"]), 1)

        tracked = self.client.post(
            "/checkout/track",
            {
                "mobile": "09120000000",
                "order_number": response.data["order_number"],
            },
            format="json",
        )
        self.assertEqual(tracked.status_code, 200)
        self.assertEqual(tracked.data[0]["order_number"], response.data["order_number"])

    def test_inventory_transfer_updates_both_balances(self):
        self.authenticate()
        product = Product.objects.create(
            product_name="Sugar",
            product_group=self.group,
            unit=self.unit,
            product_type="raw_material",
        )
        InventoryBalance.objects.create(
            product=product, warehouse=self.source, quantity=10, average_cost=2
        )

        response = self.client.post(
            "/inventory/transfer",
            {
                "product_id": product.pk,
                "from_warehouse_id": self.source.pk,
                "to_warehouse_id": self.target.pk,
                "quantity": 4,
            },
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            InventoryBalance.objects.get(
                product=product, warehouse=self.source
            ).quantity,
            6,
        )
        self.assertEqual(
            InventoryBalance.objects.get(
                product=product, warehouse=self.target
            ).quantity,
            4,
        )

    def test_top_customers_counts_sales_within_requested_period(self):
        self.authenticate()
        customer = Customer.objects.create(customer_name="Sara")
        today = timezone.localdate()
        Sale.objects.create(
            sale_number="OLD-001",
            customer=customer,
            sale_date=today - timedelta(days=31),
            total_amount=100,
        )
        Sale.objects.create(
            sale_number="RECENT-001",
            customer=customer,
            sale_date=today,
            total_amount=50,
        )

        response = self.client.get("/dashboard/top-customers?days=30")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["items"][0]["sales_count"], 1)
