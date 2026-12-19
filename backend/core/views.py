from datetime import timedelta
from decimal import Decimal

from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.db import transaction
from django.db.models import F, Q, Sum
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from .models import (
    ChartOfAccount, Customer, CustomerAccount, CustomerAddress, CustomerContact,
    CustomerType, InventoryBalance,
    InventoryTransaction, JournalEntry, JournalLine, OnlineOrder,
    OnlineOrderItem, PaymentAccount, Permission, Product, ProductGroup,
    ProductionMaterial, ProductionOrder, ProductionOutput, ProductionWaste,
    Purchase, PurchaseItem, PurchasePayment, Recipe, RecipeItem,
    RecipeVersion, Role, Sale, SaleItem, SalePayment, SalesOrder,
    SalesOrderItem, StaffProfile, Supplier, Unit, Warehouse,
)


def D(value):
    return Decimal(str(value or 0))


def iso(value):
    return value.isoformat() if value else None


def page(queryset, request, serializer):
    try:
        skip = max(int(request.query_params.get("skip", 0)), 0)
        limit = min(max(int(request.query_params.get("limit", 20)), 1), 100)
    except (TypeError, ValueError):
        skip, limit = 0, 20
    total = queryset.count()
    items = serializer(queryset[skip:skip + limit])
    return {"items": items, "total": total, "skip": skip, "limit": limit,
            "has_more": skip + limit < total}


def serial_product(p):
    return {
        "product_id": p.pk, "barcode": p.barcode, "product_name": p.product_name,
        "product_group_id": p.product_group_id,
        "product_group_name": p.product_group.group_name,
        "unit_id": p.unit_id, "unit_name": p.unit.unit_name,
        "unit_symbol": p.unit.unit_symbol, "product_type": p.product_type,
        "weight": str(p.weight) if p.weight is not None else None,
        "status": p.status, "sale_price": str(p.sale_price),
        "profit_margin": str(p.profit_margin),
        "description": p.description,
        "highest_cost": str(p.highest_cost) if p.highest_cost is not None else None,
        "computed_sale_price": str(p.sale_price),
        "has_recipe": p.recipe_set.exists(),
    }


def serial_customer(c):
    return {
        "customer_id": c.pk, "customer_name": c.customer_name, "mobile": c.mobile,
        "phone": c.phone, "email": c.email, "national_id": c.national_id,
        "address": c.address, "customer_type_id": c.customer_type_id,
        "customer_type_name": c.customer_type.type_name if c.customer_type else None,
        "referrer_customer_id": c.referrer_id,
        "referrer_customer_name": c.referrer.customer_name if c.referrer else None,
        "referral_source": c.referral_source, "is_active": c.is_active,
        "description": c.description, "created_at": iso(c.created_at),
        "updated_at": iso(c.updated_at),
    }


def serial_supplier(s):
    return {
        "supplier_id": s.pk, "supplier_name": s.supplier_name, "mobile": s.mobile,
        "phone": s.phone, "email": s.email, "national_id": s.national_id,
        "economic_code": s.economic_code, "address": s.address,
        "postal_code": s.postal_code, "contact_person": s.contact_person,
        "notes": s.notes, "is_active": s.is_active,
        "created_at": iso(s.created_at), "updated_at": iso(s.updated_at),
        "purchase_count": s.purchase_set.count(),
    }


def serial_warehouse(w):
    return {"warehouse_id": w.pk, "branch_id": w.branch_id,
            "warehouse_name": w.warehouse_name, "warehouse_type": w.warehouse_type,
            "is_active": w.is_active}


def serial_balance(b):
    available = b.quantity - b.reserved_quantity
    return {
        "inventory_balance_id": b.pk, "product_id": b.product_id,
        "product_name": b.product.product_name,
        "product_barcode": b.product.barcode, "unit_id": b.product.unit_id,
        "unit_name": b.product.unit.unit_name, "unit_group": b.product.unit.unit_group,
        "warehouse_id": b.warehouse_id, "warehouse_name": b.warehouse.warehouse_name,
        "warehouse_type": b.warehouse.warehouse_type,
        "quantity": str(b.quantity), "reserved_quantity": str(b.reserved_quantity),
        "available_quantity": str(available), "average_cost": str(b.average_cost),
        "highest_cost": str(b.highest_cost),
        "total_value": str(b.quantity * b.average_cost),
        "min_stock": str(b.min_stock), "reorder_point": str(b.reorder_point),
        "max_stock": str(b.max_stock), "location_code": b.location_code,
        "notes": b.notes,
        "stock_status": "out" if b.quantity <= 0 else "low" if b.quantity <= b.reorder_point else "ok",
        "below_min": b.quantity < b.min_stock,
        "below_reorder": b.quantity < b.reorder_point,
        "above_max": b.max_stock > 0 and b.quantity > b.max_stock,
    }


def serial_sale(s):
    items = [{
        "sale_item_id": i.pk, "product_id": i.product_id,
        "product_name": i.product.product_name, "unit_id": i.product.unit_id,
        "unit_name": i.product.unit.unit_name, "quantity": str(i.quantity),
        "unit_price": str(i.unit_price), "discount": str(i.discount),
        "tax": str(i.tax), "line_total": str(i.quantity * i.unit_price - i.discount + i.tax),
        "cost_amount": "0", "profit_amount": "0",
    } for i in s.items.select_related("product", "product__unit")]
    payments = [{
        "payment_id": p.pk, "amount": str(p.amount), "method": p.method,
        "status": p.status, "payment_account_id": p.payment_account_id,
        "reference_no": p.reference_no, "payment_date": iso(p.payment_date),
    } for p in s.payments.all()]
    return {
        "sale_id": s.pk, "sale_number": s.sale_number, "invoice_number": s.invoice_number,
        "customer_id": s.customer_id,
        "customer_name": s.customer.customer_name if s.customer else None,
        "warehouse_id": s.warehouse_id, "sale_date": str(s.sale_date),
        "status": s.status, "payment_status": s.payment_status,
        "paid_amount": str(s.paid_amount),
        "remaining_amount": str(s.total_amount - s.paid_amount),
        "is_credit": s.is_credit, "subtotal": str(s.subtotal),
        "discount": str(s.discount), "tax": str(s.tax),
        "total_amount": str(s.total_amount), "items": items,
        "payments": payments, "notes": s.notes,
    }


def serial_purchase(p):
    items = [{
        "purchase_item_id": i.pk, "product_id": i.product_id,
        "product_name": i.product.product_name, "unit_id": i.product.unit_id,
        "unit_name": i.product.unit.unit_name, "lot_id": i.lot_id,
        "quantity": str(i.quantity), "unit_price": str(i.unit_price),
        "discount": str(i.discount), "tax": str(i.tax),
        "line_total": str(i.quantity * i.unit_price - i.discount + i.tax),
    } for i in p.items.select_related("product", "product__unit")]
    payments = [{
        "payment_id": x.pk, "amount": str(x.amount), "method": x.method,
        "status": x.status, "payment_account_id": x.payment_account_id,
        "reference_no": x.reference_no, "payment_date": iso(x.payment_date),
    } for x in p.payments.all()]
    return {
        "purchase_id": p.pk, "purchase_number": p.purchase_number,
        "supplier_id": p.supplier_id,
        "supplier_name": p.supplier.supplier_name,
        "warehouse_id": p.warehouse_id,
        "supplier_invoice_number": p.supplier_invoice_number,
        "purchase_date": str(p.purchase_date), "status": p.status,
        "subtotal": str(p.subtotal), "discount": str(p.discount),
        "tax": str(p.tax), "total_amount": str(p.total_amount),
        "paid_amount": str(p.paid_amount),
        "remaining_amount": str(p.total_amount - p.paid_amount),
        "payment_status": p.payment_status, "items": items,
        "payments": payments, "notes": p.notes,
        "created_at": iso(p.created_at), "updated_at": iso(p.updated_at),
    }


def serial_recipe(r):
    version = r.versions.order_by("-version_no").first()
    items = []
    if version:
        items = [{
            "recipe_item_id": i.pk, "component_product_id": i.component_product_id,
            "component_product_name": i.component_product.product_name,
            "component_barcode": i.component_product.barcode,
            "quantity": str(i.quantity), "unit_id": i.unit_id,
            "unit_name": i.unit.unit_name, "waste_percent": str(i.waste_percent),
            "sequence_no": i.sequence_no, "notes": i.notes,
        } for i in version.items.select_related("component_product", "unit")]
    current = None
    if version:
        current = {
            "recipe_version_id": version.pk, "recipe_id": r.pk,
            "version_no": version.version_no, "effective_from": str(version.effective_from),
            "effective_to": str(version.effective_to) if version.effective_to else None,
            "yield_quantity": str(version.yield_quantity),
            "yield_unit_id": version.yield_unit_id,
            "yield_unit_name": version.yield_unit.unit_name,
            "status": version.status, "notes": version.notes,
            "created_at": iso(version.created_at),
        }
    return {
        "recipe_id": r.pk, "product_id": r.product_id,
        "product_name": r.product.product_name,
        "product_barcode": r.product.barcode, "recipe_name": r.recipe_name,
        "status": r.status, "current_version_id": version.pk if version else None,
        "current_version": current, "items": items,
        "labor_cost_type": r.labor_cost_type,
        "labor_cost_value": str(r.labor_cost_value),
        "energy_cost_type": r.energy_cost_type,
        "energy_cost_value": str(r.energy_cost_value),
        "overhead_cost_type": r.overhead_cost_type,
        "overhead_cost_value": str(r.overhead_cost_value),
        "tax_percent": str(r.tax_percent),
        "profit_margin_percent": str(r.profit_margin_percent),
        "notes": r.notes, "created_at": iso(r.created_at),
        "updated_at": iso(r.updated_at),
    }


def serial_production(o):
    return {
        "production_order_id": o.pk, "production_number": o.production_number,
        "sales_order_id": o.sales_order_id, "product_id": o.product_id,
        "product_name": o.product.product_name, "product_barcode": o.product.barcode,
        "recipe_version_id": o.recipe_version_id, "warehouse_id": o.warehouse_id,
        "warehouse_name": o.warehouse.warehouse_name,
        "planned_quantity": str(o.planned_quantity),
        "actual_quantity": str(o.actual_quantity),
        "production_unit_id": o.product.unit_id,
        "production_unit_name": o.product.unit.unit_name,
        "planned_start": iso(o.planned_start), "planned_end": iso(o.planned_end),
        "actual_start": iso(o.actual_start), "actual_end": iso(o.actual_end),
        "status": o.status, "created_by": o.created_by_id,
        "created_by_name": o.created_by.get_full_name() if o.created_by else None,
        "approved_by": o.approved_by_id,
        "approved_by_name": o.approved_by.get_full_name() if o.approved_by else None,
        "created_at": iso(o.created_at), "updated_at": iso(o.updated_at),
        "materials": [{
            "production_material_id": m.pk, "product_id": m.product_id,
            "product_name": m.product.product_name, "unit_id": m.product.unit_id,
            "unit_name": m.product.unit.unit_name,
            "planned_quantity": str(m.planned_quantity),
            "actual_quantity": str(m.actual_quantity), "lot_id": m.lot_id,
            "warehouse_id": m.warehouse_id,
            "warehouse_name": m.warehouse.warehouse_name,
        } for m in o.materials.select_related("product", "product__unit", "warehouse")],
        "outputs": [{
            "production_output_id": x.pk, "product_id": x.product_id,
            "product_name": x.product.product_name, "quantity": str(x.quantity),
            "unit_id": x.product.unit_id, "unit_name": x.product.unit.unit_name,
            "lot_id": x.lot_id, "warehouse_id": x.warehouse_id,
            "warehouse_name": x.warehouse.warehouse_name,
        } for x in o.outputs.select_related("product", "product__unit", "warehouse")],
        "wastes": [{
            "production_waste_id": x.pk, "product_id": x.product_id,
            "product_name": x.product.product_name, "quantity": str(x.quantity),
            "unit_id": x.product.unit_id, "unit_name": x.product.unit.unit_name,
            "reason": x.reason,
        } for x in o.wastes.select_related("product", "product__unit")],
    }


def serial_sales_order(o):
    items = [{
        "sales_order_item_id": i.pk, "product_id": i.product_id,
        "product_name": i.product.product_name, "unit_id": i.product.unit_id,
        "unit_name": i.product.unit.unit_name, "quantity": str(i.quantity),
        "unit_price": str(i.unit_price), "discount": str(i.discount),
        "tax": str(i.tax),
        "line_total": str(i.quantity * i.unit_price - i.discount + i.tax),
    } for i in o.items.select_related("product", "product__unit")]
    return {
        "sales_order_id": o.pk, "order_number": o.order_number,
        "customer_id": o.customer_id,
        "customer_name": o.customer.customer_name if o.customer else None,
        "order_date": str(o.order_date), "channel": o.channel, "status": o.status,
        "subtotal": str(o.subtotal), "discount": str(o.discount),
        "tax": str(o.tax), "total_amount": str(o.total_amount),
        "items": items, "has_sale": o.sale_set.exists(),
    }


def serial_online_order(o):
    return {
        "order_id": o.pk, "order_number": o.order_number,
        "customer_id": o.customer_id,
        "customer_name": o.customer.customer_name,
        "customer_mobile": o.customer.mobile, "status": o.status,
        "payment_status": o.payment_status, "subtotal": str(o.subtotal),
        "discount_amount": str(o.discount_amount),
        "taxable_amount": str(o.taxable_amount), "tax_amount": str(o.tax_amount),
        "shipping_amount": str(o.shipping_amount),
        "total_amount": str(o.total_amount), "shipping_name": o.shipping_name,
        "shipping_mobile": o.shipping_mobile,
        "shipping_province": o.shipping_province, "shipping_city": o.shipping_city,
        "shipping_postal_code": o.shipping_postal_code,
        "shipping_address": o.shipping_address, "notes": o.notes,
        "created_at": iso(o.created_at), "updated_at": iso(o.updated_at),
        "items": [{
            "order_item_id": i.pk, "product_id": i.product_id,
            "product_name": i.product.product_name, "unit_id": i.product.unit_id,
            "unit_name": i.product.unit.unit_name, "quantity": str(i.quantity),
            "unit_price": str(i.unit_price),
            "line_total": str(i.quantity * i.unit_price),
        } for i in o.items.select_related("product", "product__unit")],
    }


def serial_staff(u):
    profile = getattr(u, "staff_profile", None)
    role = profile.role if profile else None
    return {
        "user_id": u.pk, "username": u.username, "first_name": u.first_name,
        "last_name": u.last_name, "email": u.email,
        "mobile": profile.mobile if profile else None,
        "branch_id": profile.branch_id if profile else None,
        "role_id": role.pk if role else None, "role_code": role.role_code if role else None,
        "role_name": role.role_name if role else None,
        "is_active": u.is_active, "is_staff": u.is_staff,
        "last_login_at": iso(u.last_login), "created_at": iso(u.date_joined),
        "updated_at": iso(u.date_joined),
    }


def serial_permission(p):
    return {"permission_id": p.pk, "permission_code": p.permission_code,
            "permission_name": p.permission_name, "module": p.module,
            "description": p.description, "created_at": iso(p.created_at)}


def serial_role(r):
    return {"role_id": r.pk, "role_code": r.role_code, "role_name": r.role_name,
            "description": r.description, "is_superadmin": r.is_superadmin,
            "is_system": r.is_system, "is_active": r.is_active,
            "created_at": iso(r.created_at),
            "permissions": [p.permission_code for p in r.permissions.all()]}


class StaffLogin(APIView):
    permission_classes = (AllowAny,)

    def post(self, request):
        user = authenticate(username=request.data.get("username"),
                            password=request.data.get("password"))
        if not user or not user.is_active:
            return Response({"detail": "Invalid username or password"},
                            status=status.HTTP_401_UNAUTHORIZED)
        refresh = RefreshToken.for_user(user)
        access = refresh.access_token
        return Response({
            "access_token": str(access), "refresh_token": str(refresh),
            "token_type": "bearer",
            "expires_in": int(access.lifetime.total_seconds()),
        })


class StaffRefresh(APIView):
    permission_classes = (AllowAny,)

    def post(self, request):
        try:
            old = RefreshToken(request.data.get("refresh_token"))
            old.blacklist()
            refresh = RefreshToken.for_user(User.objects.get(pk=old["user_id"]))
            access = refresh.access_token
            return Response({"access_token": str(access), "refresh_token": str(refresh),
                             "token_type": "bearer",
                             "expires_in": int(access.lifetime.total_seconds())})
        except (TokenError, User.DoesNotExist, KeyError):
            return Response({"detail": "Invalid refresh token"},
                            status=status.HTTP_401_UNAUTHORIZED)


class StaffLogout(APIView):
    permission_classes = (AllowAny,)

    def post(self, request):
        try:
            RefreshToken(request.data.get("refresh_token")).blacklist()
        except (TokenError, KeyError):
            pass
        return Response(status=status.HTTP_204_NO_CONTENT)


class StaffMe(APIView):
    permission_classes = (IsAuthenticated,)

    def get(self, request):
        u = request.user
        profile = getattr(u, "staff_profile", None)
        role = profile.role if profile else None
        return Response({
            "user_id": u.pk, "username": u.username,
            "first_name": u.first_name or None, "last_name": u.last_name or None,
            "email": u.email or None, "mobile": profile.mobile if profile else None,
            "branch_id": profile.branch_id if profile else None,
            "role_id": role.pk if role else None,
            "role_code": role.role_code if role else None,
            "role_name": role.role_name if role else None,
            "is_superadmin": bool(role and role.is_superadmin),
            "permissions": [p.permission_code for p in role.permissions.all()] if role else [],
        })


class Products(APIView):
    def get(self, request):
        qs = Product.objects.select_related("product_group", "unit").all()
        q = request.query_params.get("search")
        if q:
            qs = qs.filter(Q(product_name__icontains=q) | Q(barcode__icontains=q))
        if request.query_params.get("product_group_id"):
            qs = qs.filter(product_group_id=request.query_params["product_group_id"])
        if request.query_params.get("product_type"):
            qs = qs.filter(product_type=request.query_params["product_type"])
        if request.query_params.get("active_only") == "true":
            qs = qs.filter(status=True)
        return Response(page(qs, request, lambda x: [serial_product(p) for p in x]))

    def post(self, request):
        data = request.data
        p = Product.objects.create(
            product_name=data["product_name"], product_group_id=data["product_group_id"],
            unit_id=data["unit_id"], product_type=data["product_type"],
            weight=data.get("weight"), status=data.get("status", True),
            sale_price=data.get("sale_price", 0), profit_margin=data.get("profit_margin", 0),
            description=data.get("description"), barcode=data.get("barcode"))
        return Response(serial_product(p), status=status.HTTP_201_CREATED)


class ProductDetail(APIView):
    def get(self, request, pk):
        return Response(serial_product(get_object_or_404(Product, pk=pk)))

    def patch(self, request, pk):
        p = get_object_or_404(Product, pk=pk)
        for field in ("product_name", "product_group_id", "unit_id", "product_type",
                      "weight", "status", "sale_price", "profit_margin",
                      "description", "barcode"):
            if field in request.data:
                setattr(p, field, request.data[field])
        p.save()
        return Response(serial_product(p))

    def delete(self, request, pk):
        get_object_or_404(Product, pk=pk).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ProductStatus(APIView):
    def patch(self, request, pk, active):
        p = get_object_or_404(Product, pk=pk)
        p.status = active
        p.save(update_fields=["status", "updated_at"])
        return Response(serial_product(p))


class ProductGroups(APIView):
    def get(self, request):
        return Response([{"product_group_id": x.pk, "group_name": x.group_name}
                         for x in ProductGroup.objects.all()])


class Units(APIView):
    def get(self, request):
        return Response([{"unit_id": x.pk, "unit_name": x.unit_name,
                          "unit_symbol": x.unit_symbol, "unit_group": x.unit_group,
                          "conversion_factor": str(x.conversion_factor) if x.conversion_factor else None}
                         for x in Unit.objects.all()])


class Customers(APIView):
    def get(self, request):
        qs = Customer.objects.select_related("customer_type", "referrer").all()
        if request.query_params.get("search"):
            q = request.query_params["search"]
            qs = qs.filter(Q(customer_name__icontains=q) | Q(mobile__icontains=q))
        if request.query_params.get("customer_type_id"):
            qs = qs.filter(customer_type_id=request.query_params["customer_type_id"])
        if request.query_params.get("active_only") == "true":
            qs = qs.filter(is_active=True)
        return Response(page(qs, request, lambda x: [serial_customer(c) for c in x]))

    def post(self, request):
        data = request.data
        c = Customer.objects.create(
            customer_name=data["customer_name"], mobile=data.get("mobile"),
            phone=data.get("phone"), email=data.get("email"),
            national_id=data.get("national_id"), address=data.get("address"),
            customer_type_id=data.get("customer_type_id"),
            referrer_id=data.get("referrer_customer_id"),
            referral_source=data.get("referral_source"),
            is_active=data.get("is_active", True),
            description=data.get("description"))
        CustomerAccount.objects.create(customer=c)
        return Response(serial_customer(c), status=status.HTTP_201_CREATED)


class CustomerDetail(APIView):
    def get(self, request, pk):
        return Response(serial_customer(get_object_or_404(Customer, pk=pk)))

    def patch(self, request, pk):
        c = get_object_or_404(Customer, pk=pk)
        mapping = {"referrer_customer_id": "referrer_id",
                   "customer_type_id": "customer_type_id"}
        for field in ("customer_name", "mobile", "phone", "email", "national_id",
                      "address", "referral_source", "is_active", "description"):
            if field in request.data:
                setattr(c, field, request.data[field])
        for source, target in mapping.items():
            if source in request.data:
                setattr(c, target, request.data[source])
        c.save()
        return Response(serial_customer(c))


class CustomerStatus(APIView):
    def patch(self, request, pk, active):
        c = get_object_or_404(Customer, pk=pk)
        c.is_active = active
        c.save(update_fields=["is_active", "updated_at"])
        return Response(serial_customer(c))


class CustomerTypes(APIView):
    def get(self, request):
        return Response([{"customer_type_id": x.pk, "type_name": x.type_name,
                          "is_active": x.is_active, "created_at": iso(x.created_at)}
                         for x in CustomerType.objects.all()])


class CustomerAccountView(APIView):
    def get(self, request, pk):
        a = get_object_or_404(CustomerAccount, customer_id=pk)
        return Response(self.serial(a))

    def patch(self, request, pk):
        a = get_object_or_404(CustomerAccount, customer_id=pk)
        for f in ("is_credit_enabled", "credit_limit", "payment_term_days"):
            if f in request.data:
                setattr(a, f, request.data[f])
        a.save()
        return Response(self.serial(a))

    @staticmethod
    def serial(a):
        return {"customer_account_id": a.pk, "customer_id": a.customer_id,
                "credit_limit": str(a.credit_limit),
                "current_balance": str(a.current_balance),
                "payment_term_days": a.payment_term_days,
                "is_credit_enabled": a.is_credit_enabled,
                "created_at": iso(a.created_at), "updated_at": iso(a.updated_at)}


class CustomerAddresses(APIView):
    def get(self, request, pk):
        c = get_object_or_404(Customer, pk=pk)
        return Response([{
            "address_id": a.pk, "address_title": a.address_title,
            "province": a.province, "city": a.city,
            "postal_code": a.postal_code, "address": a.address,
            "latitude": float(a.latitude) if a.latitude is not None else None,
            "longitude": float(a.longitude) if a.longitude is not None else None,
            "is_default": a.is_default, "is_active": a.is_active,
        } for a in c.addresses.all()])

    def post(self, request, pk):
        c = get_object_or_404(Customer, pk=pk)
        data = request.data
        if data.get("is_default"):
            c.addresses.update(is_default=False)
        a = CustomerAddress.objects.create(
            customer=c, address_title=data.get("address_title"),
            province=data.get("province"), city=data.get("city"),
            postal_code=data.get("postal_code"), address=data["address"],
            latitude=data.get("latitude"), longitude=data.get("longitude"),
            is_default=data.get("is_default", False),
            is_active=data.get("is_active", True))
        return Response({"address_id": a.pk}, status=status.HTTP_201_CREATED)


class CustomerAddressDetail(APIView):
    def delete(self, request, pk, address_pk):
        get_object_or_404(CustomerAddress, pk=address_pk, customer_id=pk).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class CustomerContacts(APIView):
    def get(self, request, pk):
        c = get_object_or_404(Customer, pk=pk)
        return Response([{
            "contact_id": x.pk, "contact_name": x.contact_name,
            "position": x.position, "mobile": x.mobile, "phone": x.phone,
            "email": x.email, "is_primary": x.is_primary,
        } for x in c.contacts.all()])

    def post(self, request, pk):
        c = get_object_or_404(Customer, pk=pk)
        data = request.data
        if data.get("is_primary"):
            c.contacts.update(is_primary=False)
        x = CustomerContact.objects.create(
            customer=c, contact_name=data["contact_name"],
            position=data.get("position"), mobile=data.get("mobile"),
            phone=data.get("phone"), email=data.get("email"),
            is_primary=data.get("is_primary", False))
        return Response({"contact_id": x.pk}, status=status.HTTP_201_CREATED)


class CustomerContactDetail(APIView):
    def delete(self, request, pk, contact_pk):
        get_object_or_404(CustomerContact, pk=contact_pk, customer_id=pk).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class CustomerLoyalty(APIView):
    def get(self, request, pk):
        c = get_object_or_404(Customer, pk=pk)
        total = Sale.objects.filter(customer=c).aggregate(Sum("total_amount"))["total_amount__sum"] or 0
        return Response({"customer_id": pk, "points": int(D(total) // 100),
                         "tier": "gold" if D(total) > 100000 else "silver",
                         "total_spent": str(total)})


class Customer360View(APIView):
    def get(self, request, pk):
        c = get_object_or_404(Customer, pk=pk)
        orders = OnlineOrder.objects.filter(customer=c).prefetch_related("items", "items__product")
        total = sum((o.total_amount for o in orders), Decimal(0))
        order_data = []
        for o in orders:
            order_data.append({
                "order_id": o.pk, "order_number": o.order_number,
                "status": o.status, "payment_status": o.payment_status,
                "subtotal": str(o.subtotal),
                "discount_amount": str(o.discount_amount),
                "taxable_amount": str(o.taxable_amount),
                "tax_amount": str(o.tax_amount),
                "shipping_amount": str(o.shipping_amount),
                "total_amount": str(o.total_amount),
                "created_at": iso(o.created_at), "updated_at": iso(o.updated_at),
                "items": [{
                    "order_item_id": i.pk, "product_id": i.product_id,
                    "product_name": i.product.product_name,
                    "unit_id": i.product.unit_id,
                    "unit_name": i.product.unit.unit_name,
                    "quantity": str(i.quantity), "unit_price": str(i.unit_price),
                    "discount_amount": "0", "taxable_amount": str(i.quantity * i.unit_price),
                    "tax_rate": "0", "tax_amount": "0",
                    "line_total": str(i.quantity * i.unit_price),
                } for i in o.items.all()],
                "payments": [],
            })
        return Response({
            "customer": serial_customer(c),
            "addresses": [{
                "address_id": a.pk, "address_title": a.address_title,
                "province": a.province, "city": a.city,
                "postal_code": a.postal_code, "address": a.address,
                "latitude": float(a.latitude) if a.latitude is not None else None,
                "longitude": float(a.longitude) if a.longitude is not None else None,
                "is_default": a.is_default, "is_active": a.is_active,
            } for a in c.addresses.all()],
            "contacts": [{
                "contact_id": x.pk, "contact_name": x.contact_name,
                "position": x.position, "mobile": x.mobile, "phone": x.phone,
                "email": x.email, "is_primary": x.is_primary,
            } for x in c.contacts.all()],
            "summary": {
                "total_orders": orders.count(),
                "total_purchase_amount": str(total),
                "total_paid_amount": str(total),
                "average_order_value": str(total / orders.count()) if orders.count() else "0",
                "last_order_at": iso(orders.order_by("-created_at").first().created_at)
                if orders.exists() else None,
                "current_points": int(total // 100),
            },
            "orders": order_data, "loyalty": None,
            "loyalty_transactions": [],
            "referrals": [{
                "referral_id": x.pk, "referrer_customer_id": x.referrer_id,
                "referral_source": x.referral_source,
                "created_at": iso(x.created_at),
            } for x in Customer.objects.filter(referrer=c)],
        })


class CustomerReferrals(APIView):
    def get(self, request, pk):
        return Response([serial_customer(c) for c in Customer.objects.filter(referrer_id=pk)])


class Suppliers(APIView):
    def get(self, request):
        qs = Supplier.objects.all()
        if request.query_params.get("search"):
            qs = qs.filter(supplier_name__icontains=request.query_params["search"])
        if request.query_params.get("active_only") == "true":
            qs = qs.filter(is_active=True)
        return Response(page(qs, request, lambda x: [serial_supplier(s) for s in x]))

    def post(self, request):
        s = Supplier.objects.create(**{k: request.data.get(k) for k in (
            "supplier_name", "mobile", "phone", "email", "national_id",
            "economic_code", "address", "postal_code", "contact_person",
            "notes", "is_active") if k in request.data})
        return Response(serial_supplier(s), status=status.HTTP_201_CREATED)


class SupplierDetail(APIView):
    def get(self, request, pk):
        return Response(serial_supplier(get_object_or_404(Supplier, pk=pk)))

    def patch(self, request, pk):
        s = get_object_or_404(Supplier, pk=pk)
        fields = ("supplier_name", "mobile", "phone", "email", "national_id",
                  "economic_code", "address", "postal_code", "contact_person",
                  "notes", "is_active")
        for f in fields:
            if f in request.data:
                setattr(s, f, request.data[f])
        s.save()
        return Response(serial_supplier(s))


class Warehouses(APIView):
    def get(self, request):
        qs = Warehouse.objects.all()
        if request.query_params.get("active_only") == "true":
            qs = qs.filter(is_active=True)
        return Response([serial_warehouse(w) for w in qs])

    def post(self, request):
        w = Warehouse.objects.create(
            warehouse_name=request.data["warehouse_name"],
            warehouse_type=request.data["warehouse_type"],
            branch_id=request.data.get("branch_id"),
            is_active=request.data.get("is_active", True))
        return Response(serial_warehouse(w), status=status.HTTP_201_CREATED)


class WarehouseDetail(APIView):
    def get(self, request, pk):
        return Response(serial_warehouse(get_object_or_404(Warehouse, pk=pk)))

    def patch(self, request, pk):
        w = get_object_or_404(Warehouse, pk=pk)
        for f in ("warehouse_name", "warehouse_type", "branch_id", "is_active"):
            if f in request.data:
                setattr(w, f, request.data[f])
        w.save()
        return Response(serial_warehouse(w))


class WarehouseStatus(APIView):
    def patch(self, request, pk, active):
        w = get_object_or_404(Warehouse, pk=pk)
        w.is_active = active
        w.save(update_fields=["is_active"])
        return Response(serial_warehouse(w))


class Inventory(APIView):
    def get(self, request):
        qs = InventoryBalance.objects.select_related("product", "product__unit",
                                                     "warehouse").all()
        if request.query_params.get("search"):
            qs = qs.filter(product__product_name__icontains=request.query_params["search"])
        if request.query_params.get("warehouse_id"):
            qs = qs.filter(warehouse_id=request.query_params["warehouse_id"])
        if request.query_params.get("product_id"):
            qs = qs.filter(product_id=request.query_params["product_id"])
        if request.query_params.get("only_in_stock") == "true":
            qs = qs.filter(quantity__gt=0)
        if request.query_params.get("only_below_min") == "true":
            qs = qs.filter(quantity__lt=F("min_stock"))
        if request.query_params.get("only_below_reorder") == "true":
            qs = qs.filter(quantity__lt=F("reorder_point"))
        return Response(page(qs, request, lambda x: [serial_balance(b) for b in x]))


class ProductInventory(APIView):
    def get(self, request, pk):
        p = get_object_or_404(Product, pk=pk)
        balances = InventoryBalance.objects.filter(product=p).select_related("warehouse")
        total = sum((b.quantity for b in balances), Decimal(0))
        reserved = sum((b.reserved_quantity for b in balances), Decimal(0))
        value = sum((b.quantity * b.average_cost for b in balances), Decimal(0))
        return Response({"product_id": p.pk, "product_name": p.product_name,
                         "product_barcode": p.barcode, "unit_id": p.unit_id,
                         "unit_name": p.unit.unit_name, "total_quantity": str(total),
                         "total_reserved": str(reserved),
                         "total_available": str(total - reserved),
                         "total_value": str(value),
                         "balances": [serial_balance(b) for b in balances]})


class InventoryMovements(APIView):
    def get(self, request):
        qs = InventoryTransaction.objects.select_related(
            "product", "product__unit", "warehouse", "counterpart_warehouse").all()
        for f in ("product_id", "warehouse_id", "transaction_type"):
            if request.query_params.get(f):
                qs = qs.filter(**{f: request.query_params[f]})
        if request.query_params.get("date_from"):
            qs = qs.filter(transaction_date__date__gte=request.query_params["date_from"])
        if request.query_params.get("date_to"):
            qs = qs.filter(transaction_date__date__lte=request.query_params["date_to"])
        def serialize(qs):
            return [{
                "inventory_transaction_id": x.pk, "product_id": x.product_id,
                "product_name": x.product.product_name, "warehouse_id": x.warehouse_id,
                "warehouse_name": x.warehouse.warehouse_name,
                "transaction_type": x.transaction_type,
                "reference_type": x.reference_type, "reference_id": x.reference_id,
                "counterpart_warehouse_id": x.counterpart_warehouse_id,
                "counterpart_warehouse_name": x.counterpart_warehouse.warehouse_name if x.counterpart_warehouse else None,
                "transfer_group_id": x.transfer_group_id, "quantity": str(x.quantity),
                "unit_id": x.product.unit_id, "unit_name": x.product.unit.unit_name,
                "unit_cost": str(x.unit_cost), "total_cost": str(x.quantity * x.unit_cost),
                "quantity_before": str(x.quantity_before) if x.quantity_before is not None else None,
                "quantity_after": str(x.quantity_after) if x.quantity_after is not None else None,
                "notes": x.notes, "transaction_date": iso(x.transaction_date),
                "created_at": iso(x.created_at),
            } for x in qs]
        return Response(page(qs, request, serialize))


class InventoryWarehouses(APIView):
    def get(self, request):
        return Response([{"warehouse_id": w.pk, "warehouse_name": w.warehouse_name,
                          "warehouse_type": w.warehouse_type}
                         for w in Warehouse.objects.filter(is_active=True)])


class InventoryAlerts(APIView):
    def get(self, request):
        qs = InventoryBalance.objects.select_related("product", "product__unit", "warehouse")
        if request.query_params.get("warehouse_id"):
            qs = qs.filter(warehouse_id=request.query_params["warehouse_id"])
        qs = qs.filter(Q(quantity__lt=F("min_stock")) |
                       Q(quantity__lt=F("reorder_point")))
        items = []
        for b in qs:
            items.append({
                "product_id": b.product_id, "product_name": b.product.product_name,
                "product_barcode": b.product.barcode, "unit_name": b.product.unit.unit_name,
                "warehouse_id": b.warehouse_id, "warehouse_name": b.warehouse.warehouse_name,
                "quantity": str(b.quantity), "min_stock": str(b.min_stock),
                "reorder_point": str(b.reorder_point),
                "alert_type": "below_min" if b.quantity < b.min_stock else "below_reorder",
            })
        return Response({"items": items, "total": len(items)})


def adjust_balance(product_id, warehouse_id, delta, unit_cost=0, notes=None,
                   transaction_type="adjustment", reference_type=None, reference_id=None,
                   counterpart_id=None, transfer_group=None):
    b, _ = InventoryBalance.objects.get_or_create(
        product_id=product_id, warehouse_id=warehouse_id,
        defaults={"average_cost": unit_cost})
    before = b.quantity
    b.quantity += D(delta)
    if unit_cost and delta > 0:
        total = before * b.average_cost + D(delta) * D(unit_cost)
        b.average_cost = total / b.quantity if b.quantity else 0
    b.save()
    InventoryTransaction.objects.create(
        product_id=product_id, warehouse_id=warehouse_id,
        transaction_type=transaction_type, reference_type=reference_type,
        reference_id=reference_id, counterpart_warehouse_id=counterpart_id,
        transfer_group_id=transfer_group, quantity=D(delta),
        unit_cost=D(unit_cost), quantity_before=before,
        quantity_after=b.quantity, notes=notes)
    return b


class InventoryAdjustment(APIView):
    @transaction.atomic
    def post(self, request):
        data = request.data
        b, _ = InventoryBalance.objects.get_or_create(
            product_id=data["product_id"], warehouse_id=data["warehouse_id"],
            defaults={"average_cost": data.get("unit_cost", 0)})
        delta = D(data["new_quantity"]) - b.quantity
        return Response(serial_balance(adjust_balance(
            data["product_id"], data["warehouse_id"], delta,
            data.get("unit_cost", b.average_cost), data.get("notes"),
            "adjustment")))


class InventoryTransfer(APIView):
    @transaction.atomic
    def post(self, request):
        data = request.data
        quantity = D(data["quantity"])
        source = get_object_or_404(InventoryBalance, product_id=data["product_id"],
                                   warehouse_id=data["from_warehouse_id"])
        if source.quantity < quantity:
            return Response({"detail": "Insufficient stock"},
                            status=status.HTTP_400_BAD_REQUEST)
        group = f"TR-{timezone.now().timestamp()}"
        source = adjust_balance(data["product_id"], data["from_warehouse_id"], -quantity,
                                source.average_cost, data.get("notes"), "transfer",
                                counterpart_id=data["to_warehouse_id"], transfer_group=group)
        target = adjust_balance(data["product_id"], data["to_warehouse_id"], quantity,
                                source.average_cost, data.get("notes"), "transfer",
                                counterpart_id=data["from_warehouse_id"], transfer_group=group)
        return Response([serial_balance(source), serial_balance(target)])


class InventoryWaste(APIView):
    @transaction.atomic
    def post(self, request):
        data = request.data
        b = get_object_or_404(InventoryBalance, product_id=data["product_id"],
                              warehouse_id=data["warehouse_id"])
        if b.quantity < D(data["quantity"]):
            return Response({"detail": "Insufficient stock"},
                            status=status.HTTP_400_BAD_REQUEST)
        b = adjust_balance(data["product_id"], data["warehouse_id"],
                           -D(data["quantity"]), b.average_cost,
                           data.get("notes") or data.get("reason"), "waste")
        return Response(serial_balance(b))


class InventoryThreshold(APIView):
    def patch(self, request, pk):
        b = get_object_or_404(InventoryBalance, pk=pk)
        for f in ("min_stock", "reorder_point", "max_stock", "location_code", "notes"):
            if f in request.data:
                setattr(b, f, request.data[f])
        b.save()
        return Response(serial_balance(b))


class InitialStock(APIView):
    @transaction.atomic
    def post(self, request):
        result = []
        for item in request.data.get("items", []):
            b = adjust_balance(item["product_id"], item["warehouse_id"],
                               item["quantity"], item.get("unit_cost", 0),
                               request.data.get("notes"), "initial_stock")
            result.append(serial_balance(b))
        return Response(result, status=status.HTTP_201_CREATED)


def calculate_totals(items):
    subtotal = sum((D(i["quantity"]) * D(i["unit_price"]) for i in items), Decimal(0))
    discount = sum((D(i.get("discount", 0)) for i in items), Decimal(0))
    tax = sum((D(i.get("tax", 0)) for i in items), Decimal(0))
    return subtotal, discount, tax, subtotal - discount + tax


def update_payment_status(obj):
    obj.payment_status = "paid" if obj.paid_amount >= obj.total_amount else "partial" if obj.paid_amount > 0 else "unpaid"
    obj.save(update_fields=["paid_amount", "payment_status"])


class Sales(APIView):
    def get(self, request):
        qs = Sale.objects.select_related("customer", "warehouse").all()
        if request.query_params.get("search"):
            qs = qs.filter(sale_number__icontains=request.query_params["search"])
        if request.query_params.get("customer_id"):
            qs = qs.filter(customer_id=request.query_params["customer_id"])
        if request.query_params.get("status"):
            qs = qs.filter(status=request.query_params["status"])
        if request.query_params.get("payment_status"):
            qs = qs.filter(payment_status=request.query_params["payment_status"])
        def serialize(qs):
            return [{
                "sale_id": s.pk, "sale_number": s.sale_number,
                "invoice_number": s.invoice_number,
                "customer_id": s.customer_id,
                "customer_name": s.customer.customer_name if s.customer else None,
                "sale_date": str(s.sale_date), "status": s.status,
                "payment_status": s.payment_status,
                "paid_amount": str(s.paid_amount),
                "total_amount": str(s.total_amount),
                "remaining_amount": str(s.total_amount - s.paid_amount),
            } for s in qs]
        return Response(page(qs, request, serialize))

    @transaction.atomic
    def post(self, request):
        data = request.data
        subtotal, discount, tax, total = calculate_totals(data["items"])
        s = Sale.objects.create(
            sale_number=f"SALE-{timezone.now().strftime('%Y%m%d%H%M%S')}",
            customer_id=data.get("customer_id"), warehouse_id=data["warehouse_id"],
            sales_order_id=data.get("sales_order_id"),
            sale_date=data.get("sale_date") or timezone.localdate(),
            is_credit=data.get("is_credit", False), subtotal=subtotal,
            discount=discount, tax=tax, total_amount=total,
            notes=data.get("notes"))
        for item in data["items"]:
            SaleItem.objects.create(sale=s, product_id=item["product_id"],
                                    quantity=item["quantity"],
                                    unit_price=item["unit_price"],
                                    discount=item.get("discount", 0),
                                    tax=item.get("tax", 0))
            adjust_balance(item["product_id"], data["warehouse_id"],
                           -D(item["quantity"]), transaction_type="sale",
                           reference_type="sale", reference_id=s.pk)
        if data.get("payment"):
            p = data["payment"]
            SalePayment.objects.create(sale=s, amount=p["amount"], method=p["method"],
                                       payment_account_id=p.get("payment_account_id"),
                                       status=p.get("status", "completed"),
                                       reference_no=p.get("reference_no"),
                                       notes=p.get("notes"))
            s.paid_amount = D(p["amount"])
            update_payment_status(s)
        return Response(serial_sale(s), status=status.HTTP_201_CREATED)


class SaleDetail(APIView):
    def get(self, request, pk):
        return Response(serial_sale(get_object_or_404(Sale, pk=pk)))

    @transaction.atomic
    def patch(self, request, pk):
        s = get_object_or_404(Sale, pk=pk)
        for f in ("customer_id", "warehouse_id", "sale_date", "notes"):
            if f in request.data:
                setattr(s, f, request.data[f])
        if "items" in request.data:
            s.items.all().delete()
            subtotal, discount, tax, total = calculate_totals(request.data["items"])
            s.subtotal, s.discount, s.tax, s.total_amount = subtotal, discount, tax, total
            for i in request.data["items"]:
                SaleItem.objects.create(sale=s, product_id=i["product_id"],
                                        quantity=i["quantity"], unit_price=i["unit_price"],
                                        discount=i.get("discount", 0), tax=i.get("tax", 0))
        s.save()
        return Response(serial_sale(s))

    def delete(self, request, pk):
        get_object_or_404(Sale, pk=pk).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class SaleReturn(APIView):
    @transaction.atomic
    def post(self, request, pk):
        s = get_object_or_404(Sale, pk=pk)
        for i in s.items.all():
            adjust_balance(i.product_id, s.warehouse_id, i.quantity,
                           transaction_type="sale_return",
                           reference_type="sale", reference_id=s.pk)
        s.status = "returned"
        s.save(update_fields=["status"])
        return Response(serial_sale(s))


class SalePayments(APIView):
    def get(self, request, pk):
        s = get_object_or_404(Sale, pk=pk)
        return Response([{
            "payment_id": p.pk, "amount": str(p.amount), "method": p.method,
            "status": p.status, "payment_account_id": p.payment_account_id,
            "reference_no": p.reference_no, "payment_date": iso(p.payment_date),
        } for p in s.payments.all()])

    @transaction.atomic
    def post(self, request, pk):
        s = get_object_or_404(Sale, pk=pk)
        data = request.data
        SalePayment.objects.create(sale=s, amount=data["amount"], method=data["method"],
                                   payment_account_id=data.get("payment_account_id"),
                                   status=data.get("status", "completed"),
                                   reference_no=data.get("reference_no"),
                                   notes=data.get("notes"))
        s.paid_amount += D(data["amount"])
        update_payment_status(s)
        return Response(serial_sale(s), status=status.HTTP_201_CREATED)


class SalePaymentDetail(APIView):
    @transaction.atomic
    def delete(self, request, pk, payment_pk):
        s = get_object_or_404(Sale, pk=pk)
        p = get_object_or_404(SalePayment, pk=payment_pk, sale=s)
        s.paid_amount -= p.amount
        p.delete()
        update_payment_status(s)
        return Response(serial_sale(s))


class PaymentAccounts(APIView):
    def get(self, request):
        return Response([{
            "payment_account_id": x.pk, "account_name": x.account_name,
            "account_type": x.account_type, "bank_name": x.bank_name,
            "account_number": x.account_number, "card_number": x.card_number,
            "is_active": x.is_active,
        } for x in PaymentAccount.objects.all()])


class Purchases(APIView):
    def get(self, request):
        qs = Purchase.objects.select_related("supplier", "warehouse").all()
        if request.query_params.get("search"):
            qs = qs.filter(purchase_number__icontains=request.query_params["search"])
        if request.query_params.get("supplier_id"):
            qs = qs.filter(supplier_id=request.query_params["supplier_id"])
        if request.query_params.get("status"):
            qs = qs.filter(status=request.query_params["status"])
        def serialize(qs):
            return [{
                "purchase_id": p.pk, "purchase_number": p.purchase_number,
                "supplier_id": p.supplier_id,
                "supplier_name": p.supplier.supplier_name,
                "purchase_date": str(p.purchase_date), "status": p.status,
                "payment_status": p.payment_status,
                "total_amount": str(p.total_amount),
                "paid_amount": str(p.paid_amount),
                "remaining_amount": str(p.total_amount - p.paid_amount),
            } for p in qs]
        return Response(page(qs, request, serialize))

    @transaction.atomic
    def post(self, request):
        data = request.data
        subtotal, discount, tax, total = calculate_totals(data["items"])
        p = Purchase.objects.create(
            purchase_number=f"PUR-{timezone.now().strftime('%Y%m%d%H%M%S')}",
            supplier_id=data["supplier_id"], warehouse_id=data.get("warehouse_id"),
            supplier_invoice_number=data.get("supplier_invoice_number"),
            purchase_date=data.get("purchase_date") or timezone.localdate(),
            status=data.get("status", "draft"), subtotal=subtotal,
            discount=discount, tax=tax, total_amount=total,
            notes=data.get("notes"))
        for item in data["items"]:
            PurchaseItem.objects.create(purchase=p, product_id=item["product_id"],
                                        quantity=item["quantity"],
                                        unit_price=item["unit_price"],
                                        discount=item.get("discount", 0),
                                        tax=item.get("tax", 0),
                                        lot_id=item.get("lot_id"))
        if data.get("payment"):
            pay = data["payment"]
            PurchasePayment.objects.create(purchase=p, amount=pay["amount"],
                                           method=pay["method"],
                                           payment_account_id=pay.get("payment_account_id"),
                                           status=pay.get("status", "completed"),
                                           reference_no=pay.get("reference_no"),
                                           notes=pay.get("notes"))
            p.paid_amount = D(pay["amount"])
            update_payment_status(p)
        return Response(serial_purchase(p), status=status.HTTP_201_CREATED)


class PurchaseDetail(APIView):
    def get(self, request, pk):
        return Response(serial_purchase(get_object_or_404(Purchase, pk=pk)))

    def patch(self, request, pk):
        p = get_object_or_404(Purchase, pk=pk)
        for f in ("supplier_id", "warehouse_id", "supplier_invoice_number",
                  "purchase_date", "notes"):
            if f in request.data:
                setattr(p, f, request.data[f])
        if "items" in request.data:
            p.items.all().delete()
            subtotal, discount, tax, total = calculate_totals(request.data["items"])
            p.subtotal, p.discount, p.tax, p.total_amount = subtotal, discount, tax, total
            for i in request.data["items"]:
                PurchaseItem.objects.create(purchase=p, product_id=i["product_id"],
                                            quantity=i["quantity"], unit_price=i["unit_price"],
                                            discount=i.get("discount", 0), tax=i.get("tax", 0),
                                            lot_id=i.get("lot_id"))
        p.save()
        return Response(serial_purchase(p))

    def delete(self, request, pk):
        get_object_or_404(Purchase, pk=pk).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class PurchaseStatus(APIView):
    @transaction.atomic
    def patch(self, request, pk, action):
        p = get_object_or_404(Purchase, pk=pk)
        if action == "confirm":
            p.status = "confirmed"
            for i in p.items.all():
                adjust_balance(i.product_id, p.warehouse_id, i.quantity,
                               i.unit_price, transaction_type="purchase",
                               reference_type="purchase", reference_id=p.pk)
        else:
            p.status = "cancelled"
        p.save(update_fields=["status"])
        return Response(serial_purchase(p))


class PurchasePayments(APIView):
    def get(self, request, pk):
        p = get_object_or_404(Purchase, pk=pk)
        return Response([{
            "payment_id": x.pk, "amount": str(x.amount), "method": x.method,
            "status": x.status, "payment_account_id": x.payment_account_id,
            "reference_no": x.reference_no, "payment_date": iso(x.payment_date),
        } for x in p.payments.all()])

    @transaction.atomic
    def post(self, request, pk):
        p = get_object_or_404(Purchase, pk=pk)
        data = request.data
        PurchasePayment.objects.create(purchase=p, amount=data["amount"], method=data["method"],
                                       payment_account_id=data.get("payment_account_id"),
                                       status=data.get("status", "completed"),
                                       reference_no=data.get("reference_no"),
                                       notes=data.get("notes"))
        p.paid_amount += D(data["amount"])
        update_payment_status(p)
        return Response(serial_purchase(p), status=status.HTTP_201_CREATED)


class PurchasePaymentDetail(APIView):
    @transaction.atomic
    def delete(self, request, pk, payment_pk):
        p = get_object_or_404(Purchase, pk=pk)
        pay = get_object_or_404(PurchasePayment, pk=payment_pk, purchase=p)
        p.paid_amount -= pay.amount
        pay.delete()
        update_payment_status(p)
        return Response(serial_purchase(p))


class Recipes(APIView):
    def get(self, request):
        qs = Recipe.objects.select_related("product").all()
        if request.query_params.get("search"):
            qs = qs.filter(recipe_name__icontains=request.query_params["search"])
        if request.query_params.get("status"):
            qs = qs.filter(status=request.query_params["status"])
        def serialize(qs):
            result = []
            for r in qs:
                v = r.versions.order_by("-version_no").first()
                result.append({
                    "recipe_id": r.pk, "product_id": r.product_id,
                    "product_name": r.product.product_name,
                    "recipe_name": r.recipe_name, "status": r.status,
                    "item_count": v.items.count() if v else 0,
                    "total_cost": "0", "suggested_price": str(r.product.sale_price),
                    "updated_at": iso(r.updated_at),
                })
            return result
        return Response(page(qs, request, serialize))

    @transaction.atomic
    def post(self, request):
        data = request.data
        r = Recipe.objects.create(
            product_id=data["product_id"], recipe_name=data["recipe_name"],
            status=data.get("status", "active"),
            labor_cost_type=data.get("labor_cost_type", "fixed"),
            labor_cost_value=data.get("labor_cost_value", 0),
            energy_cost_type=data.get("energy_cost_type", "fixed"),
            energy_cost_value=data.get("energy_cost_value", 0),
            overhead_cost_type=data.get("overhead_cost_type", "fixed"),
            overhead_cost_value=data.get("overhead_cost_value", 0),
            tax_percent=data.get("tax_percent", 0),
            profit_margin_percent=data.get("profit_margin_percent", 0),
            notes=data.get("notes"))
        v = RecipeVersion.objects.create(recipe=r, yield_quantity=data["yield_quantity"],
                                         yield_unit_id=data["yield_unit_id"])
        for i in data["items"]:
            RecipeItem.objects.create(version=v, component_product_id=i["component_product_id"],
                                      quantity=i["quantity"], unit_id=i["unit_id"],
                                      waste_percent=i.get("waste_percent", 0),
                                      sequence_no=i.get("sequence_no"),
                                      notes=i.get("notes"))
        return Response(serial_recipe(r), status=status.HTTP_201_CREATED)


class RecipeDetail(APIView):
    def get(self, request, pk):
        return Response(serial_recipe(get_object_or_404(Recipe, pk=pk)))

    @transaction.atomic
    def patch(self, request, pk):
        r = get_object_or_404(Recipe, pk=pk)
        for f in ("recipe_name", "status", "labor_cost_type", "labor_cost_value",
                  "energy_cost_type", "energy_cost_value", "overhead_cost_type",
                  "overhead_cost_value", "tax_percent", "profit_margin_percent", "notes"):
            if f in request.data:
                setattr(r, f, request.data[f])
        r.save()
        if "items" in request.data:
            v = r.versions.order_by("-version_no").first()
            if not v:
                v = RecipeVersion.objects.create(recipe=r, yield_quantity=1,
                                                 yield_unit_id=r.product.unit_id)
            v.items.all().delete()
            for i in request.data["items"]:
                RecipeItem.objects.create(version=v,
                                          component_product_id=i["component_product_id"],
                                          quantity=i["quantity"], unit_id=i["unit_id"],
                                          waste_percent=i.get("waste_percent", 0),
                                          sequence_no=i.get("sequence_no"),
                                          notes=i.get("notes"))
        if "yield_quantity" in request.data:
            v = r.versions.order_by("-version_no").first()
            v.yield_quantity = request.data["yield_quantity"]
            v.yield_unit_id = request.data.get("yield_unit_id", v.yield_unit_id)
            v.save()
        return Response(serial_recipe(r))

    def delete(self, request, pk):
        get_object_or_404(Recipe, pk=pk).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


def recipe_cost(r):
    version = r.versions.order_by("-version_no").first()
    items = []
    material = Decimal(0)
    for i in version.items.select_related("component_product", "unit") if version else []:
        effective = i.quantity * (1 + i.waste_percent / 100)
        avg = InventoryBalance.objects.filter(product=i.component_product).aggregate(
            avg=Sum("average_cost"))["avg"] or 0
        cost = effective * D(avg)
        material += cost
        items.append({
            "recipe_item_id": i.pk, "component_product_id": i.component_product_id,
            "component_product_name": i.component_product.product_name,
            "quantity": str(i.quantity), "unit_name": i.unit.unit_name,
            "waste_percent": str(i.waste_percent), "effective_quantity": str(effective),
            "average_cost": str(avg), "item_cost": str(cost),
            "has_inventory": bool(avg), "warning": None if avg else "No inventory cost",
        })
    labor = r.labor_cost_value
    energy = r.energy_cost_value
    overhead = r.overhead_cost_value
    total = material + labor + energy + overhead
    tax = total * r.tax_percent / 100
    suggested = (total + tax) * (1 + r.profit_margin_percent / 100)
    return {
        "recipe_id": r.pk, "product_id": r.product_id,
        "product_name": r.product.product_name,
        "yield_quantity": str(version.yield_quantity) if version else "0",
        "yield_unit_name": version.yield_unit.unit_name if version else None,
        "material_cost": str(material), "labor_cost": str(labor),
        "energy_cost": str(energy), "overhead_cost": str(overhead),
        "total_cost": str(total), "tax_percent": str(r.tax_percent),
        "tax_amount": str(tax), "profit_margin_percent": str(r.profit_margin_percent),
        "suggested_price": str(suggested),
        "suggested_price_rounded": str(suggested.quantize(Decimal("1"))),
        "final_profit": str(suggested - total),
        "items": items,
        "warnings": [x["warning"] for x in items if x["warning"]],
    }


class RecipeCost(APIView):
    def get(self, request, pk):
        return Response(recipe_cost(get_object_or_404(Recipe, pk=pk)))


class RecipeCostByProduct(APIView):
    def get(self, request, pk):
        r = get_object_or_404(Recipe, product_id=pk)
        return Response(recipe_cost(r))


class Production(APIView):
    def get(self, request):
        qs = ProductionOrder.objects.select_related("product", "warehouse").all()
        if request.query_params.get("status"):
            qs = qs.filter(status=request.query_params["status"])
        if request.query_params.get("product_id"):
            qs = qs.filter(product_id=request.query_params["product_id"])
        if request.query_params.get("search"):
            qs = qs.filter(production_number__icontains=request.query_params["search"])
        def serialize(qs):
            return [{
                "production_order_id": o.pk, "production_number": o.production_number,
                "sales_order_id": o.sales_order_id, "product_id": o.product_id,
                "product_name": o.product.product_name,
                "warehouse_id": o.warehouse_id,
                "warehouse_name": o.warehouse.warehouse_name,
                "planned_quantity": str(o.planned_quantity),
                "actual_quantity": str(o.actual_quantity),
                "production_unit_name": o.product.unit.unit_name,
                "status": o.status, "planned_start": iso(o.planned_start),
                "planned_end": iso(o.planned_end), "created_at": iso(o.created_at),
            } for o in qs]
        return Response(page(qs, request, serialize))

    @transaction.atomic
    def post(self, request):
        data = request.data
        o = ProductionOrder.objects.create(
            production_number=f"PRO-{timezone.now().strftime('%Y%m%d%H%M%S')}",
            product_id=data["product_id"], recipe_version_id=data.get("recipe_version_id"),
            warehouse_id=data["warehouse_id"], planned_quantity=data["planned_quantity"],
            planned_start=data.get("planned_start"), planned_end=data.get("planned_end"),
            sales_order_id=data.get("sales_order_id"), created_by=request.user)
        if o.recipe_version:
            for i in o.recipe_version.items.all():
                ProductionMaterial.objects.create(
                    order=o, product=i.component_product,
                    planned_quantity=i.quantity * o.planned_quantity,
                    warehouse=o.warehouse)
        return Response(serial_production(o), status=status.HTTP_201_CREATED)


class ProductionDetail(APIView):
    def get(self, request, pk):
        return Response(serial_production(get_object_or_404(ProductionOrder, pk=pk)))

    def patch(self, request, pk):
        o = get_object_or_404(ProductionOrder, pk=pk)
        for f in ("planned_quantity", "planned_start", "planned_end", "warehouse_id"):
            if f in request.data:
                setattr(o, f, request.data[f])
        o.save()
        return Response(serial_production(o))


class ProductionStatus(APIView):
    @transaction.atomic
    def patch(self, request, pk, action):
        o = get_object_or_404(ProductionOrder, pk=pk)
        now = timezone.now()
        if action == "approve":
            o.status = "approved"
            o.approved_by = request.user
        elif action == "start":
            o.status = "in_progress"
            o.actual_start = now
        elif action == "cancel":
            o.status = "cancelled"
        elif action == "complete":
            o.status = "completed"
            o.actual_end = now
            o.actual_quantity = request.data["actual_quantity"]
            for x in request.data.get("outputs", []):
                ProductionOutput.objects.create(
                    order=o, product_id=x["product_id"], quantity=x["quantity"],
                    lot_id=x.get("lot_id"), warehouse_id=x["warehouse_id"])
                adjust_balance(x["product_id"], x["warehouse_id"], x["quantity"],
                               transaction_type="production", reference_type="production",
                               reference_id=o.pk)
            for x in request.data.get("wastes", []):
                ProductionWaste.objects.create(
                    order=o, product_id=x["product_id"], quantity=x["quantity"],
                    reason=x.get("reason"))
        o.save()
        return Response(serial_production(o))


class SalesOrders(APIView):
    def get(self, request):
        qs = SalesOrder.objects.select_related("customer").all()
        if request.query_params.get("search"):
            qs = qs.filter(order_number__icontains=request.query_params["search"])
        def serialize(qs):
            return [{
                "sales_order_id": o.pk, "order_number": o.order_number,
                "customer_id": o.customer_id,
                "customer_name": o.customer.customer_name if o.customer else None,
                "order_date": str(o.order_date), "channel": o.channel,
                "status": o.status, "total_amount": str(o.total_amount),
                "has_sale": o.sale_set.exists(),
            } for o in qs]
        return Response(page(qs, request, serialize))

    @transaction.atomic
    def post(self, request):
        data = request.data
        subtotal, discount, tax, total = calculate_totals(data["items"])
        o = SalesOrder.objects.create(
            order_number=f"SO-{timezone.now().strftime('%Y%m%d%H%M%S')}",
            customer_id=data.get("customer_id"), channel=data["channel"],
            subtotal=subtotal, discount=discount, tax=tax, total_amount=total)
        for i in data["items"]:
            SalesOrderItem.objects.create(order=o, product_id=i["product_id"],
                                          quantity=i["quantity"], unit_price=i["unit_price"],
                                          discount=i.get("discount", 0), tax=i.get("tax", 0))
        return Response(serial_sales_order(o), status=status.HTTP_201_CREATED)


class SalesOrderDetail(APIView):
    def get(self, request, pk):
        return Response(serial_sales_order(get_object_or_404(SalesOrder, pk=pk)))

    def patch(self, request, pk):
        o = get_object_or_404(SalesOrder, pk=pk)
        for f in ("customer_id", "channel", "status"):
            if f in request.data:
                setattr(o, f, request.data[f])
        if "items" in request.data:
            o.items.all().delete()
            subtotal, discount, tax, total = calculate_totals(request.data["items"])
            o.subtotal, o.discount, o.tax, o.total_amount = subtotal, discount, tax, total
            for i in request.data["items"]:
                SalesOrderItem.objects.create(order=o, product_id=i["product_id"],
                                              quantity=i["quantity"], unit_price=i["unit_price"],
                                              discount=i.get("discount", 0), tax=i.get("tax", 0))
        o.save()
        return Response(serial_sales_order(o))

    def delete(self, request, pk):
        get_object_or_404(SalesOrder, pk=pk).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class OnlineOrders(APIView):
    def get(self, request):
        qs = OnlineOrder.objects.select_related("customer").all()
        if request.query_params.get("status"):
            qs = qs.filter(status=request.query_params["status"])
        if request.query_params.get("search"):
            qs = qs.filter(order_number__icontains=request.query_params["search"])
        def serialize(qs):
            return [{
                "order_id": o.pk, "order_number": o.order_number,
                "customer_id": o.customer_id,
                "customer_name": o.customer.customer_name,
                "customer_mobile": o.customer.mobile, "status": o.status,
                "total_amount": str(o.total_amount),
                "shipping_city": o.shipping_city, "created_at": iso(o.created_at),
            } for o in qs]
        return Response(page(qs, request, serialize))


class OnlineOrderDetail(APIView):
    def get(self, request, pk):
        return Response(serial_online_order(get_object_or_404(OnlineOrder, pk=pk)))


class OnlineOrderStatus(APIView):
    def patch(self, request, pk):
        o = get_object_or_404(OnlineOrder, pk=pk)
        o.status = request.data["status"]
        o.save(update_fields=["status", "updated_at"])
        return Response(serial_online_order(o))


class Checkout(APIView):
    permission_classes = (AllowAny,)

    @transaction.atomic
    def post(self, request):
        data = request.data
        customer = Customer.objects.filter(mobile=data["mobile"]).first()
        if not customer:
            customer = Customer.objects.create(
                customer_name=data["customer_name"], mobile=data["mobile"],
                email=data.get("email"), address=data["shipping_address"],
                referrer_id=data.get("referrer_customer_id"),
                referral_source=data.get("referral_source"))
            CustomerAccount.objects.create(customer=customer)
        items = []
        for item in data["items"]:
            product = get_object_or_404(Product, pk=item["product_id"])
            items.append({
                "product_id": product.pk, "quantity": item["quantity"],
                "unit_price": product.sale_price,
                "discount": 0, "tax": 0,
            })
        subtotal, discount, tax, total = calculate_totals(items)
        o = OnlineOrder.objects.create(
            order_number=f"ON-{timezone.now().strftime('%Y%m%d%H%M%S')}",
            customer=customer, subtotal=subtotal, discount_amount=discount,
            taxable_amount=subtotal - discount, tax_amount=tax,
            shipping_amount=D(data.get("shipping_amount", 0)),
            total_amount=total + D(data.get("shipping_amount", 0)),
            shipping_name=data["customer_name"], shipping_mobile=data["mobile"],
            shipping_province=data.get("shipping_province"),
            shipping_city=data.get("shipping_city"),
            shipping_postal_code=data.get("shipping_postal_code"),
            shipping_address=data["shipping_address"], notes=data.get("notes"))
        for i in items:
            OnlineOrderItem.objects.create(order=o, product_id=i["product_id"],
                                           quantity=i["quantity"],
                                           unit_price=i["unit_price"])
        return Response({"order_id": o.pk, "order_number": o.order_number,
                         "status": o.status}, status=status.HTTP_201_CREATED)


class CheckoutTrack(APIView):
    permission_classes = (AllowAny,)

    def post(self, request):
        mobile = request.data.get("mobile")
        if not mobile:
            return Response({"detail": "Mobile number is required"},
                            status=status.HTTP_400_BAD_REQUEST)
        qs = OnlineOrder.objects.filter(customer__mobile=mobile)
        if request.data.get("order_number"):
            qs = qs.filter(order_number=request.data["order_number"])
        return Response([serial_online_order(o) for o in qs.order_by("-created_at")])


class StaffUsers(APIView):
    def get(self, request):
        qs = User.objects.select_related("staff_profile", "staff_profile__role").all()
        if request.query_params.get("search"):
            qs = qs.filter(username__icontains=request.query_params["search"])
        if request.query_params.get("role_id"):
            qs = qs.filter(staff_profile__role_id=request.query_params["role_id"])
        if request.query_params.get("active_only") == "true":
            qs = qs.filter(is_active=True)
        return Response(page(qs, request, lambda x: [serial_staff(u) for u in x]))

    def post(self, request):
        data = request.data
        u = User.objects.create_user(
            username=data["username"], password=data["password"],
            first_name=data.get("first_name") or "",
            last_name=data.get("last_name") or "",
            email=data.get("email") or "",
            is_active=data.get("is_active", True))
        StaffProfile.objects.create(user=u, mobile=data.get("mobile"),
                                    branch_id=data.get("branch_id"),
                                    role_id=data["role_id"])
        return Response(serial_staff(u), status=status.HTTP_201_CREATED)


class StaffUserDetail(APIView):
    def get(self, request, pk):
        return Response(serial_staff(get_object_or_404(User, pk=pk)))

    def patch(self, request, pk):
        u = get_object_or_404(User, pk=pk)
        for f in ("first_name", "last_name", "email", "is_active"):
            if f in request.data:
                setattr(u, f, request.data[f])
        u.save()
        profile, _ = StaffProfile.objects.get_or_create(user=u)
        for f in ("mobile", "branch_id", "role_id"):
            if f in request.data:
                setattr(profile, f, request.data[f])
        profile.save()
        return Response(serial_staff(u))


class StaffUserStatus(APIView):
    def patch(self, request, pk, active):
        u = get_object_or_404(User, pk=pk)
        u.is_active = active
        u.save(update_fields=["is_active"])
        return Response(serial_staff(u))


class StaffUserPassword(APIView):
    def patch(self, request, pk):
        u = get_object_or_404(User, pk=pk)
        u.set_password(request.data["new_password"])
        u.save(update_fields=["password"])
        return Response(status=status.HTTP_204_NO_CONTENT)


class Roles(APIView):
    def get(self, request):
        return Response([serial_role(r) for r in Role.objects.all()])


class RoleDetail(APIView):
    def get(self, request, pk):
        return Response(serial_role(get_object_or_404(Role, pk=pk)))


class Permissions(APIView):
    def get(self, request):
        qs = Permission.objects.all()
        return Response({"items": [serial_permission(p) for p in qs],
                         "total": qs.count()})


class AccountingAccounts(APIView):
    def get(self, request):
        return Response([{
            "account_id": a.pk, "account_code": a.account_code,
            "account_name": a.account_name, "parent_account_id": a.parent_id,
            "account_type": a.account_type, "normal_balance": a.normal_balance,
            "is_active": a.is_active,
        } for a in ChartOfAccount.objects.all()])


class JournalEntries(APIView):
    def get(self, request):
        qs = JournalEntry.objects.prefetch_related("lines", "lines__account").all()
        if request.query_params.get("date_from"):
            qs = qs.filter(entry_date__gte=request.query_params["date_from"])
        if request.query_params.get("date_to"):
            qs = qs.filter(entry_date__lte=request.query_params["date_to"])
        if request.query_params.get("source_type"):
            qs = qs.filter(source_type=request.query_params["source_type"])
        def serialize(qs):
            return [{
                "journal_entry_id": e.pk, "period_id": e.period_id,
                "entry_date": str(e.entry_date), "source_type": e.source_type,
                "source_id": e.source_id, "description": e.description,
                "status": e.status, "created_at": iso(e.created_at),
                "lines": [{
                    "journal_entry_item_id": l.pk, "account_id": l.account_id,
                    "account_code": l.account.account_code,
                    "account_name": l.account.account_name,
                    "debit": str(l.debit), "credit": str(l.credit),
                    "description": l.description,
                } for l in e.lines.all()],
            } for e in qs]
        return Response(page(qs, request, serialize))


class AccountLedger(APIView):
    def get(self, request, pk):
        account = get_object_or_404(ChartOfAccount, pk=pk)
        lines = JournalLine.objects.filter(account=account).select_related("entry")
        if request.query_params.get("date_from"):
            lines = lines.filter(entry__entry_date__gte=request.query_params["date_from"])
        if request.query_params.get("date_to"):
            lines = lines.filter(entry__entry_date__lte=request.query_params["date_to"])
        result = []
        balance = Decimal(0)
        for line in lines:
            balance += line.debit - line.credit
            result.append({
                "journal_entry_id": line.entry_id, "entry_date": str(line.entry.entry_date),
                "description": line.entry.description,
                "debit": str(line.debit), "credit": str(line.credit),
                "balance": str(balance),
            })
        return Response({
            "account_id": account.pk, "account_code": account.account_code,
            "account_name": account.account_name,
            "normal_balance": account.normal_balance,
            "start_date": request.query_params.get("start_date"),
            "end_date": request.query_params.get("end_date"),
            "opening_balance": "0", "total_debit": str(sum((x.debit for x in lines), Decimal(0))),
            "total_credit": str(sum((x.credit for x in lines), Decimal(0))),
            "closing_balance": str(balance), "lines": result,
        })


class Reports(APIView):
    def get(self, request, kind):
        if kind == "income":
            sales = Sale.objects.all()
            purchases = Purchase.objects.all()
            if request.query_params.get("date_from"):
                sales = sales.filter(sale_date__gte=request.query_params["date_from"])
                purchases = purchases.filter(purchase_date__gte=request.query_params["date_from"])
            if request.query_params.get("date_to"):
                sales = sales.filter(sale_date__lte=request.query_params["date_to"])
                purchases = purchases.filter(purchase_date__lte=request.query_params["date_to"])
            revenue = sales.aggregate(Sum("total_amount"))["total_amount__sum"] or 0
            expense = purchases.aggregate(Sum("total_amount"))["total_amount__sum"] or 0
            return Response({
                "start_date": request.query_params.get("date_from"),
                "end_date": request.query_params.get("date_to"),
                "total_revenue": str(revenue), "total_expense": str(expense),
                "net_profit": str(D(revenue) - D(expense)),
                "revenues": [], "expenses": [],
            })
        return Response({
            "as_of_date": request.query_params.get("as_of_date"),
            "total_assets": str(InventoryBalance.objects.aggregate(
                total=Sum("quantity"))["total"] or 0),
            "total_liabilities": "0", "total_equity": "0",
            "assets": [], "liabilities": [], "equity": [],
        })


class Dashboard(APIView):
    def get(self, request, kind):
        today = timezone.localdate()
        days = max(int(request.query_params.get("days", 30)), 1)
        since = today - timedelta(days=days)
        if kind == "kpi":
            sales = Sale.objects.all()
            purchases = Purchase.objects.all()
            inv = sum((b.quantity * b.average_cost for b in InventoryBalance.objects.all()),
                      Decimal(0))
            return Response({
                "sales_today": str(sales.filter(sale_date=today).aggregate(
                    Sum("total_amount"))["total_amount__sum"] or 0),
                "sales_today_count": sales.filter(sale_date=today).count(),
                "sales_this_month": str(sales.filter(
                    sale_date__year=today.year, sale_date__month=today.month).aggregate(
                    Sum("total_amount"))["total_amount__sum"] or 0),
                "sales_this_month_count": sales.filter(
                    sale_date__year=today.year, sale_date__month=today.month).count(),
                "purchases_this_month": str(purchases.filter(
                    purchase_date__year=today.year,
                    purchase_date__month=today.month).aggregate(
                    Sum("total_amount"))["total_amount__sum"] or 0),
                "purchases_this_month_count": purchases.filter(
                    purchase_date__year=today.year,
                    purchase_date__month=today.month).count(),
                "profit_this_month": "0", "inventory_value": str(inv),
                "receivable_amount": str(CustomerAccount.objects.aggregate(
                    Sum("current_balance"))["current_balance__sum"] or 0),
                "payable_amount": "0", "active_customers": Customer.objects.filter(is_active=True).count(),
                "total_products": Product.objects.count(),
            })
        if kind == "alerts":
            items = []
            for b in InventoryBalance.objects.filter(quantity__lt=F("reorder_point")):
                items.append({"alert_type": "inventory", "title": "Low stock",
                              "message": b.product.product_name,
                              "link": f"/erp/inventory/{b.product_id}"})
            return Response({"items": items, "total": len(items)})
        if kind == "sales-trend":
            points = [{"date": str(s.sale_date),
                       "total_amount": str(s.total_amount), "total_count": 1}
                      for s in Sale.objects.filter(sale_date__gte=since).order_by("sale_date")]
            return Response({"points": points})
        if kind == "top-products":
            items = []
            limit = int(request.query_params.get("limit", 5))
            for row in (SaleItem.objects.filter(sale__sale_date__gte=since)
                        .values("product_id")
                        .annotate(total_quantity=Sum("quantity"),
                                  total_amount=Sum(F("quantity") * F("unit_price")))
                        .order_by("-total_quantity")[:limit]):
                product = Product.objects.get(pk=row["product_id"])
                items.append({
                    "product_id": product.pk, "product_name": product.product_name,
                    "total_quantity": str(row["total_quantity"]),
                    "total_amount": str(row["total_amount"]),
                    "unit_name": product.unit.unit_name,
                })
            return Response({"items": items})
        if kind == "top-customers":
            items = []
            limit = int(request.query_params.get("limit", 5))
            for row in (Sale.objects.filter(sale_date__gte=since).exclude(customer=None)
                        .values("customer_id")
                        .annotate(total_amount=Sum("total_amount"))
                        .order_by("-total_amount")[:limit]):
                customer = Customer.objects.get(pk=row["customer_id"])
                items.append({
                    "customer_id": customer.pk, "customer_name": customer.customer_name,
                    "total_amount": str(row["total_amount"]),
                    "sales_count": Sale.objects.filter(
                        customer=customer, sale_date__gte=since
                    ).count(),
                })
            return Response({"items": items})
        if kind == "recent":
            items = []
            for s in Sale.objects.order_by("-created_at")[:int(request.query_params.get("limit", 10))]:
                items.append({
                    "activity_type": "sale", "reference_id": s.pk,
                    "reference_number": s.sale_number, "title": "Sale",
                    "subtitle": s.customer.customer_name if s.customer else None,
                    "amount": str(s.total_amount), "date": iso(s.created_at),
                })
            return Response({"items": items})
        return Response({"items": []})

