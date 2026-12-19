from django.contrib.auth.models import User
from django.db import models
from django.utils import timezone


class TimestampModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class Permission(models.Model):
    permission_code = models.CharField(max_length=100, unique=True)
    permission_name = models.CharField(max_length=150)
    module = models.CharField(max_length=100)
    description = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)


class Role(models.Model):
    role_code = models.CharField(max_length=100, unique=True)
    role_name = models.CharField(max_length=150)
    description = models.TextField(null=True, blank=True)
    is_superadmin = models.BooleanField(default=False)
    is_system = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    permissions = models.ManyToManyField(Permission, blank=True)


class StaffProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="staff_profile")
    mobile = models.CharField(max_length=30, null=True, blank=True)
    branch_id = models.IntegerField(null=True, blank=True)
    role = models.ForeignKey(Role, null=True, blank=True, on_delete=models.SET_NULL)


class ProductGroup(models.Model):
    group_name = models.CharField(max_length=150)


class Unit(models.Model):
    unit_name = models.CharField(max_length=100)
    unit_symbol = models.CharField(max_length=20, null=True, blank=True)
    unit_group = models.CharField(max_length=100, null=True, blank=True)
    conversion_factor = models.DecimalField(max_digits=18, decimal_places=6, null=True, blank=True)


class Product(TimestampModel):
    barcode = models.CharField(max_length=100, null=True, blank=True, unique=True)
    product_name = models.CharField(max_length=200)
    product_group = models.ForeignKey(ProductGroup, on_delete=models.PROTECT)
    unit = models.ForeignKey(Unit, on_delete=models.PROTECT)
    product_type = models.CharField(max_length=30)
    weight = models.DecimalField(max_digits=18, decimal_places=6, null=True, blank=True)
    status = models.BooleanField(default=True)
    sale_price = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    profit_margin = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    description = models.TextField(null=True, blank=True)
    highest_cost = models.DecimalField(max_digits=18, decimal_places=2, null=True, blank=True)


class CustomerType(TimestampModel):
    type_name = models.CharField(max_length=100)
    is_active = models.BooleanField(default=True)


class Customer(TimestampModel):
    customer_name = models.CharField(max_length=200)
    mobile = models.CharField(max_length=30, null=True, blank=True)
    phone = models.CharField(max_length=30, null=True, blank=True)
    email = models.EmailField(null=True, blank=True)
    national_id = models.CharField(max_length=50, null=True, blank=True)
    address = models.TextField(null=True, blank=True)
    customer_type = models.ForeignKey(CustomerType, null=True, blank=True, on_delete=models.SET_NULL)
    referrer = models.ForeignKey("self", null=True, blank=True, on_delete=models.SET_NULL)
    referral_source = models.CharField(max_length=150, null=True, blank=True)
    is_active = models.BooleanField(default=True)
    description = models.TextField(null=True, blank=True)


class CustomerAccount(TimestampModel):
    customer = models.OneToOneField(Customer, on_delete=models.CASCADE, related_name="account")
    credit_limit = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    current_balance = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    payment_term_days = models.IntegerField(default=0)
    is_credit_enabled = models.BooleanField(default=False)


class CustomerAddress(models.Model):
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name="addresses")
    address_title = models.CharField(max_length=150, null=True, blank=True)
    province = models.CharField(max_length=100, null=True, blank=True)
    city = models.CharField(max_length=100, null=True, blank=True)
    postal_code = models.CharField(max_length=20, null=True, blank=True)
    address = models.TextField()
    latitude = models.DecimalField(max_digits=18, decimal_places=8, null=True, blank=True)
    longitude = models.DecimalField(max_digits=18, decimal_places=8, null=True, blank=True)
    is_default = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)


class CustomerContact(models.Model):
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name="contacts")
    contact_name = models.CharField(max_length=200)
    position = models.CharField(max_length=150, null=True, blank=True)
    mobile = models.CharField(max_length=30, null=True, blank=True)
    phone = models.CharField(max_length=30, null=True, blank=True)
    email = models.EmailField(null=True, blank=True)
    is_primary = models.BooleanField(default=False)


class Supplier(TimestampModel):
    supplier_name = models.CharField(max_length=200)
    mobile = models.CharField(max_length=30, null=True, blank=True)
    phone = models.CharField(max_length=30, null=True, blank=True)
    email = models.EmailField(null=True, blank=True)
    national_id = models.CharField(max_length=50, null=True, blank=True)
    economic_code = models.CharField(max_length=50, null=True, blank=True)
    address = models.TextField(null=True, blank=True)
    postal_code = models.CharField(max_length=20, null=True, blank=True)
    contact_person = models.CharField(max_length=150, null=True, blank=True)
    notes = models.TextField(null=True, blank=True)
    is_active = models.BooleanField(default=True)


class Warehouse(models.Model):
    branch_id = models.IntegerField(null=True, blank=True)
    warehouse_name = models.CharField(max_length=200)
    warehouse_type = models.CharField(max_length=50)
    is_active = models.BooleanField(default=True)


class InventoryBalance(models.Model):
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    warehouse = models.ForeignKey(Warehouse, on_delete=models.PROTECT)
    quantity = models.DecimalField(max_digits=18, decimal_places=6, default=0)
    reserved_quantity = models.DecimalField(max_digits=18, decimal_places=6, default=0)
    average_cost = models.DecimalField(max_digits=18, decimal_places=6, default=0)
    highest_cost = models.DecimalField(max_digits=18, decimal_places=6, default=0)
    min_stock = models.DecimalField(max_digits=18, decimal_places=6, default=0)
    reorder_point = models.DecimalField(max_digits=18, decimal_places=6, default=0)
    max_stock = models.DecimalField(max_digits=18, decimal_places=6, default=0)
    location_code = models.CharField(max_length=100, null=True, blank=True)
    notes = models.TextField(null=True, blank=True)

    class Meta:
        unique_together = ("product", "warehouse")


class InventoryTransaction(TimestampModel):
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    warehouse = models.ForeignKey(Warehouse, on_delete=models.PROTECT)
    transaction_type = models.CharField(max_length=50)
    reference_type = models.CharField(max_length=50, null=True, blank=True)
    reference_id = models.IntegerField(null=True, blank=True)
    counterpart_warehouse = models.ForeignKey(Warehouse, null=True, blank=True, on_delete=models.SET_NULL, related_name="+")
    transfer_group_id = models.CharField(max_length=100, null=True, blank=True)
    quantity = models.DecimalField(max_digits=18, decimal_places=6)
    unit_cost = models.DecimalField(max_digits=18, decimal_places=6, default=0)
    quantity_before = models.DecimalField(max_digits=18, decimal_places=6, null=True, blank=True)
    quantity_after = models.DecimalField(max_digits=18, decimal_places=6, null=True, blank=True)
    notes = models.TextField(null=True, blank=True)
    transaction_date = models.DateTimeField(default=timezone.now)


class PaymentAccount(models.Model):
    account_name = models.CharField(max_length=150)
    account_type = models.CharField(max_length=50)
    bank_name = models.CharField(max_length=150, null=True, blank=True)
    account_number = models.CharField(max_length=100, null=True, blank=True)
    card_number = models.CharField(max_length=100, null=True, blank=True)
    is_active = models.BooleanField(default=True)


class SalesOrder(TimestampModel):
    order_number = models.CharField(max_length=50, unique=True)
    customer = models.ForeignKey(Customer, null=True, blank=True, on_delete=models.SET_NULL)
    order_date = models.DateField(default=timezone.localdate)
    channel = models.CharField(max_length=50)
    status = models.CharField(max_length=30, default="draft")
    subtotal = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    discount = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    tax = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    total_amount = models.DecimalField(max_digits=18, decimal_places=2, default=0)


class SalesOrderItem(models.Model):
    order = models.ForeignKey(SalesOrder, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    quantity = models.DecimalField(max_digits=18, decimal_places=6)
    unit_price = models.DecimalField(max_digits=18, decimal_places=2)
    discount = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    tax = models.DecimalField(max_digits=18, decimal_places=2, default=0)


class Sale(TimestampModel):
    sale_number = models.CharField(max_length=50, unique=True)
    invoice_number = models.CharField(max_length=50, null=True, blank=True)
    customer = models.ForeignKey(Customer, null=True, blank=True, on_delete=models.SET_NULL)
    warehouse = models.ForeignKey(Warehouse, null=True, blank=True, on_delete=models.SET_NULL)
    sales_order = models.ForeignKey(SalesOrder, null=True, blank=True, on_delete=models.SET_NULL)
    sale_date = models.DateField(default=timezone.localdate)
    status = models.CharField(max_length=30, default="completed")
    payment_status = models.CharField(max_length=30, default="unpaid")
    is_credit = models.BooleanField(default=False)
    subtotal = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    discount = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    tax = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    total_amount = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    paid_amount = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    notes = models.TextField(null=True, blank=True)


class SaleItem(models.Model):
    sale = models.ForeignKey(Sale, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    quantity = models.DecimalField(max_digits=18, decimal_places=6)
    unit_price = models.DecimalField(max_digits=18, decimal_places=2)
    discount = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    tax = models.DecimalField(max_digits=18, decimal_places=2, default=0)


class SalePayment(models.Model):
    sale = models.ForeignKey(Sale, on_delete=models.CASCADE, related_name="payments")
    amount = models.DecimalField(max_digits=18, decimal_places=2)
    method = models.CharField(max_length=50)
    status = models.CharField(max_length=30, default="completed")
    payment_account = models.ForeignKey(PaymentAccount, null=True, blank=True, on_delete=models.SET_NULL)
    reference_no = models.CharField(max_length=100, null=True, blank=True)
    notes = models.TextField(null=True, blank=True)
    payment_date = models.DateTimeField(default=timezone.now)


class Purchase(TimestampModel):
    purchase_number = models.CharField(max_length=50, unique=True)
    supplier = models.ForeignKey(Supplier, on_delete=models.PROTECT)
    warehouse = models.ForeignKey(Warehouse, null=True, blank=True, on_delete=models.SET_NULL)
    supplier_invoice_number = models.CharField(max_length=100, null=True, blank=True)
    purchase_date = models.DateField(default=timezone.localdate)
    status = models.CharField(max_length=30, default="draft")
    subtotal = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    discount = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    tax = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    total_amount = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    paid_amount = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    payment_status = models.CharField(max_length=30, default="unpaid")
    notes = models.TextField(null=True, blank=True)


class PurchaseItem(models.Model):
    purchase = models.ForeignKey(Purchase, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    quantity = models.DecimalField(max_digits=18, decimal_places=6)
    unit_price = models.DecimalField(max_digits=18, decimal_places=2)
    discount = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    tax = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    lot_id = models.IntegerField(null=True, blank=True)


class PurchasePayment(models.Model):
    purchase = models.ForeignKey(Purchase, on_delete=models.CASCADE, related_name="payments")
    amount = models.DecimalField(max_digits=18, decimal_places=2)
    method = models.CharField(max_length=50)
    status = models.CharField(max_length=30, default="completed")
    payment_account = models.ForeignKey(PaymentAccount, null=True, blank=True, on_delete=models.SET_NULL)
    reference_no = models.CharField(max_length=100, null=True, blank=True)
    notes = models.TextField(null=True, blank=True)
    payment_date = models.DateTimeField(default=timezone.now)


class Recipe(TimestampModel):
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    recipe_name = models.CharField(max_length=200)
    status = models.CharField(max_length=30, default="active")
    labor_cost_type = models.CharField(max_length=30, default="fixed")
    labor_cost_value = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    energy_cost_type = models.CharField(max_length=30, default="fixed")
    energy_cost_value = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    overhead_cost_type = models.CharField(max_length=30, default="fixed")
    overhead_cost_value = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    tax_percent = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    profit_margin_percent = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    notes = models.TextField(null=True, blank=True)


class RecipeVersion(TimestampModel):
    recipe = models.ForeignKey(Recipe, on_delete=models.CASCADE, related_name="versions")
    version_no = models.IntegerField(default=1)
    effective_from = models.DateField(default=timezone.localdate)
    effective_to = models.DateField(null=True, blank=True)
    yield_quantity = models.DecimalField(max_digits=18, decimal_places=6)
    yield_unit = models.ForeignKey(Unit, on_delete=models.PROTECT)
    status = models.CharField(max_length=30, default="active")
    notes = models.TextField(null=True, blank=True)


class RecipeItem(models.Model):
    version = models.ForeignKey(RecipeVersion, on_delete=models.CASCADE, related_name="items")
    component_product = models.ForeignKey(Product, on_delete=models.PROTECT)
    quantity = models.DecimalField(max_digits=18, decimal_places=6)
    unit = models.ForeignKey(Unit, on_delete=models.PROTECT)
    waste_percent = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    sequence_no = models.IntegerField(null=True, blank=True)
    notes = models.TextField(null=True, blank=True)


class ProductionOrder(TimestampModel):
    production_number = models.CharField(max_length=50, unique=True)
    sales_order = models.ForeignKey(SalesOrder, null=True, blank=True, on_delete=models.SET_NULL)
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    recipe_version = models.ForeignKey(RecipeVersion, null=True, blank=True, on_delete=models.SET_NULL)
    warehouse = models.ForeignKey(Warehouse, on_delete=models.PROTECT)
    planned_quantity = models.DecimalField(max_digits=18, decimal_places=6)
    actual_quantity = models.DecimalField(max_digits=18, decimal_places=6, default=0)
    planned_start = models.DateTimeField(null=True, blank=True)
    planned_end = models.DateTimeField(null=True, blank=True)
    actual_start = models.DateTimeField(null=True, blank=True)
    actual_end = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=30, default="draft")
    created_by = models.ForeignKey(User, null=True, blank=True, on_delete=models.SET_NULL, related_name="+")
    approved_by = models.ForeignKey(User, null=True, blank=True, on_delete=models.SET_NULL, related_name="+")
    notes = models.TextField(null=True, blank=True)


class ProductionMaterial(models.Model):
    order = models.ForeignKey(ProductionOrder, on_delete=models.CASCADE, related_name="materials")
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    planned_quantity = models.DecimalField(max_digits=18, decimal_places=6)
    actual_quantity = models.DecimalField(max_digits=18, decimal_places=6, default=0)
    lot_id = models.IntegerField(null=True, blank=True)
    warehouse = models.ForeignKey(Warehouse, on_delete=models.PROTECT)


class ProductionOutput(models.Model):
    order = models.ForeignKey(ProductionOrder, on_delete=models.CASCADE, related_name="outputs")
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    quantity = models.DecimalField(max_digits=18, decimal_places=6)
    lot_id = models.IntegerField(null=True, blank=True)
    warehouse = models.ForeignKey(Warehouse, on_delete=models.PROTECT)


class ProductionWaste(models.Model):
    order = models.ForeignKey(ProductionOrder, on_delete=models.CASCADE, related_name="wastes")
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    quantity = models.DecimalField(max_digits=18, decimal_places=6)
    reason = models.TextField(null=True, blank=True)


class OnlineOrder(TimestampModel):
    order_number = models.CharField(max_length=50, unique=True)
    customer = models.ForeignKey(Customer, on_delete=models.PROTECT)
    status = models.CharField(max_length=30, default="pending")
    payment_status = models.CharField(max_length=30, default="pending")
    subtotal = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    discount_amount = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    taxable_amount = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    tax_amount = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    shipping_amount = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    total_amount = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    shipping_name = models.CharField(max_length=200)
    shipping_mobile = models.CharField(max_length=30)
    shipping_province = models.CharField(max_length=100, null=True, blank=True)
    shipping_city = models.CharField(max_length=100, null=True, blank=True)
    shipping_postal_code = models.CharField(max_length=20, null=True, blank=True)
    shipping_address = models.TextField()
    notes = models.TextField(null=True, blank=True)


class OnlineOrderItem(models.Model):
    order = models.ForeignKey(OnlineOrder, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    quantity = models.DecimalField(max_digits=18, decimal_places=6)
    unit_price = models.DecimalField(max_digits=18, decimal_places=2)


class ChartOfAccount(TimestampModel):
    account_code = models.CharField(max_length=50, unique=True)
    account_name = models.CharField(max_length=200)
    parent = models.ForeignKey("self", null=True, blank=True, on_delete=models.SET_NULL)
    account_type = models.CharField(max_length=50)
    normal_balance = models.CharField(max_length=20)
    is_active = models.BooleanField(default=True)


class JournalEntry(TimestampModel):
    period_id = models.IntegerField(default=1)
    entry_date = models.DateField(default=timezone.localdate)
    source_type = models.CharField(max_length=50, null=True, blank=True)
    source_id = models.IntegerField(null=True, blank=True)
    description = models.TextField(null=True, blank=True)
    status = models.CharField(max_length=30, default="posted")


class JournalLine(models.Model):
    entry = models.ForeignKey(JournalEntry, on_delete=models.CASCADE, related_name="lines")
    account = models.ForeignKey(ChartOfAccount, on_delete=models.PROTECT)
    debit = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    credit = models.DecimalField(max_digits=18, decimal_places=2, default=0)
    description = models.TextField(null=True, blank=True)

