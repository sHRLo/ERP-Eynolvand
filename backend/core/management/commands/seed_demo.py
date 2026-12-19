from datetime import timedelta
from decimal import Decimal

from django.contrib.auth.models import User
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from core.models import (
    Customer, CustomerType, InventoryBalance, PaymentAccount, Permission,
    Product, ProductGroup, Purchase, PurchaseItem, Role, Sale, SaleItem,
    SalePayment, StaffProfile, Supplier, Unit, Warehouse,
)


class Command(BaseCommand):
    help = "Create demo staff, permissions, and basic ERP reference data."

    def add_arguments(self, parser):
        parser.add_argument("--username", default="admin")
        parser.add_argument("--password", default="admin123")

    @transaction.atomic
    def handle(self, *args, **options):
        permission_codes = [
            "products.view", "products.manage",
            "customers.view", "customers.manage",
            "inventory.view", "inventory.manage",
            "sales.view", "sales.manage",
            "purchases.view", "purchases.manage",
            "production.view", "production.manage",
            "reports.view", "staff.manage",
        ]
        for code in permission_codes:
            Permission.objects.get_or_create(
                permission_code=code,
                defaults={
                    "permission_name": code,
                    "module": code.split(".", 1)[0],
                },
            )

        role, _ = Role.objects.get_or_create(
            role_code="superadmin",
            defaults={
                "role_name": "Superadmin",
                "is_superadmin": True,
                "is_system": True,
            },
        )
        role.permissions.set(Permission.objects.all())

        user, created = User.objects.get_or_create(
            username=options["username"],
            defaults={
                "is_staff": True,
                "is_superuser": True,
                "is_active": True,
            },
        )
        if created:
            user.set_password(options["password"])
            user.save(update_fields=["password"])
        StaffProfile.objects.update_or_create(user=user, defaults={"role": role})

        for name in ("Raw materials", "Finished goods", "Packaging"):
            ProductGroup.objects.get_or_create(group_name=name)
        for name, symbol in (("Kilogram", "kg"), ("Piece", "pcs"), ("Liter", "L")):
            Unit.objects.get_or_create(unit_name=name, defaults={"unit_symbol": symbol})
        for name, kind in (("Main warehouse", "main"), ("Returns", "returns")):
            Warehouse.objects.get_or_create(
                warehouse_name=name,
                defaults={"warehouse_type": kind},
            )

        raw_group = ProductGroup.objects.get(group_name="Raw materials")
        finished_group = ProductGroup.objects.get(group_name="Finished goods")
        piece = Unit.objects.get(unit_name="Piece")
        kilogram = Unit.objects.get(unit_name="Kilogram")
        warehouse = Warehouse.objects.get(warehouse_name="Main warehouse")

        product_specs = [
            ("DEMO-BREAD-001", "نان سنگک", finished_group, piece, "finished_good", "45000"),
            ("DEMO-BREAD-002", "نان بربری", finished_group, piece, "finished_good", "35000"),
            ("DEMO-BREAD-003", "نان لواش", finished_group, piece, "finished_good", "12000"),
            ("DEMO-BREAD-004", "نان تست", finished_group, piece, "finished_good", "68000"),
            ("DEMO-RAW-001", "آرد گندم", raw_group, kilogram, "raw_material", "0"),
            ("DEMO-RAW-002", "کنجد", raw_group, kilogram, "raw_material", "0"),
            ("DEMO-RAW-003", "خمیرمایه", raw_group, kilogram, "raw_material", "0"),
        ]
        products = {}
        for barcode, name, group, unit, product_type, price in product_specs:
            product, _ = Product.objects.get_or_create(
                barcode=barcode,
                defaults={
                    "product_name": name,
                    "product_group": group,
                    "unit": unit,
                    "product_type": product_type,
                    "sale_price": Decimal(price),
                    "description": "Demo bakery item",
                },
            )
            products[barcode] = product
            InventoryBalance.objects.update_or_create(
                product=product,
                warehouse=warehouse,
                defaults={
                    "quantity": Decimal("3") if barcode == "DEMO-BREAD-003" else Decimal("80"),
                    "average_cost": Decimal("22000") if product_type == "finished_good" else Decimal("50000"),
                    "min_stock": Decimal("5"),
                    "reorder_point": Decimal("10"),
                    "max_stock": Decimal("200"),
                },
            )

        customer_type, _ = CustomerType.objects.get_or_create(type_name="Retail")
        customers = []
        for name, mobile in (
            ("مریم رضایی", "09120000011"),
            ("علی محمدی", "09120000012"),
            ("سارا احمدی", "09120000013"),
            ("رضا کریمی", "09120000014"),
            ("فروشگاه بهار", "09120000015"),
        ):
            customer, _ = Customer.objects.get_or_create(
                mobile=mobile,
                defaults={"customer_name": name, "customer_type": customer_type},
            )
            customers.append(customer)

        supplier, _ = Supplier.objects.get_or_create(
            supplier_name="تأمین آرد نمونه",
            defaults={
                "mobile": "02155550000",
                "contact_person": "واحد فروش",
                "address": "تهران - بازار مواد اولیه",
            },
        )
        payment_account, _ = PaymentAccount.objects.get_or_create(
            account_name="صندوق فروشگاه",
            defaults={"account_type": "cash"},
        )

        today = timezone.localdate()
        breads = [products[f"DEMO-BREAD-{number:03d}"] for number in range(1, 5)]
        for day_offset in range(12):
            sale_date = today - timedelta(days=day_offset)
            sale, created = Sale.objects.get_or_create(
                sale_number=f"DEMO-SALE-{sale_date:%Y%m%d}",
                defaults={
                    "customer": customers[day_offset % len(customers)],
                    "warehouse": warehouse,
                    "sale_date": sale_date,
                    "status": "completed",
                    "payment_status": "paid",
                    "subtotal": Decimal("90000"),
                    "total_amount": Decimal("90000"),
                    "paid_amount": Decimal("90000"),
                    "notes": "Demo bakery sale",
                },
            )
            if created:
                first_product = breads[day_offset % len(breads)]
                second_product = breads[(day_offset + 1) % len(breads)]
                SaleItem.objects.create(
                    sale=sale,
                    product=first_product,
                    quantity=2,
                    unit_price=first_product.sale_price,
                )
                SaleItem.objects.create(
                    sale=sale,
                    product=second_product,
                    quantity=1,
                    unit_price=second_product.sale_price,
                )
                SalePayment.objects.create(
                    sale=sale,
                    amount=sale.total_amount,
                    method="cash",
                    payment_account=payment_account,
                )

        flour = products["DEMO-RAW-001"]
        sesame = products["DEMO-RAW-002"]
        for day_offset in (1, 8, 15):
            purchase_date = today - timedelta(days=day_offset)
            purchase, created = Purchase.objects.get_or_create(
                purchase_number=f"DEMO-PURCHASE-{purchase_date:%Y%m%d}",
                defaults={
                    "supplier": supplier,
                    "warehouse": warehouse,
                    "purchase_date": purchase_date,
                    "status": "received",
                    "payment_status": "paid",
                    "subtotal": Decimal("6500000"),
                    "total_amount": Decimal("6500000"),
                    "paid_amount": Decimal("6500000"),
                    "notes": "Demo raw materials purchase",
                },
            )
            if created:
                PurchaseItem.objects.create(
                    purchase=purchase,
                    product=flour,
                    quantity=100,
                    unit_price=Decimal("50000"),
                )
                PurchaseItem.objects.create(
                    purchase=purchase,
                    product=sesame,
                    quantity=30,
                    unit_price=Decimal("50000"),
                )

        self.stdout.write(
            self.style.SUCCESS(
                "Demo ERP data is ready: 7 products, 5 customers, "
                "12 sales, and 3 purchases."
            )
        )
