"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AddRounded,
  ArrowForwardRounded,
  DeleteOutlineRounded,
} from "@mui/icons-material";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Divider,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import { getCustomers } from "../../../../src/services/customers";
import { getProducts } from "../../../../src/services/products";
import { getWarehouses } from "../../../../src/services/warehouses";
import {
  createSale,
  getPaymentAccounts,
} from "../../../../src/services/sales";
import { getSalesOrderDetail } from "../../../../src/services/salesOrders";
import PersianDatePicker from "../../../../src/components/PersianDatePicker";
import LtrTextField from "../../../../src/components/LtrTextField";
import type { Customer } from "../../../../src/types/customer";
import type { Product } from "../../../../src/types/product";
import type { Warehouse } from "../../../../src/types/warehouse";
import type {
  PaymentAccount,
  SaleCreatePayload,
} from "../../../../src/types/sale";

interface LineItem {
  key: string;
  product: Product | null;
  quantity: string;
  unitPrice: string;
  discount: string;
}

function createEmptyLine(): LineItem {
  return {
    key: Math.random().toString(36).slice(2),
    product: null,
    quantity: "1",
    unitPrice: "0",
    discount: "0",
  };
}

function lineTotal(line: LineItem): number {
  const qty = Number(line.quantity) || 0;
  const price = Number(line.unitPrice) || 0;
  const discount = Number(line.discount) || 0;
  return qty * price - discount;
}

function todayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const PAYMENT_METHODS = [
  { value: "cash", label: "نقدی" },
  { value: "card_to_card", label: "کارت به کارت" },
  { value: "pos", label: "دستگاه POS" },
];

export default function NewSalePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromOrderId = searchParams.get("from_order");

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [paymentAccounts, setPaymentAccounts] = useState<
    PaymentAccount[]
  >([]);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [sourceOrderId, setSourceOrderId] = useState<number | null>(
    null,
  );

  const [selectedCustomer, setSelectedCustomer] =
    useState<Customer | null>(null);
  const [selectedWarehouse, setSelectedWarehouse] =
    useState<Warehouse | null>(null);
  const [saleDate, setSaleDate] = useState<string>(todayISO());
  const [items, setItems] = useState<LineItem[]>([createEmptyLine()]);
  const [productTab, setProductTab] = useState(0); // 0: محصول نهایی، 1: مواد اولیه

  const [isCredit, setIsCredit] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [paymentAccountId, setPaymentAccountId] = useState<
    number | ""
  >("");
  const [paymentAmount, setPaymentAmount] = useState("0");
  const [recordPayment, setRecordPayment] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadOptions() {
      try {
        const [
          customersRes,
          productsRes,
          warehousesRes,
          accounts,
        ] = await Promise.all([
          getCustomers({ active_only: true, limit: 200 }),
          getProducts({ active_only: true, limit: 500 }), // همه محصولات برای فیلتر محلی
          getWarehouses(true),
          getPaymentAccounts(),
        ]);

        if (cancelled) return;

        setCustomers(customersRes.items);
        setProducts(productsRes.items);
        setWarehouses(warehousesRes);
        setPaymentAccounts(accounts);

        if (warehousesRes.length > 0) {
          setSelectedWarehouse(warehousesRes[0]);
        }

        if (accounts.length > 0) {
          setPaymentAccountId(accounts[0].payment_account_id);
        }

        if (fromOrderId) {
          const orderId = Number(fromOrderId);
          if (!Number.isNaN(orderId)) {
            const order = await getSalesOrderDetail(orderId);
            if (cancelled) return;
            setSourceOrderId(order.sales_order_id);

            if (order.customer_id) {
              const customer =
                customersRes.items.find(
                  (c) => c.customer_id === order.customer_id,
                ) ?? null;
              setSelectedCustomer(customer);
            }

            const productById = new Map(
              productsRes.items.map((p) => [p.product_id, p]),
            );

            if (order.items.length > 0) {
              setItems(
                order.items.map((item) => ({
                  key: Math.random().toString(36).slice(2),
                  product: productById.get(item.product_id) ?? null,
                  quantity: item.quantity,
                  unitPrice: item.unit_price,
                  discount: item.discount,
                })),
              );
            }
          }
        }
      } catch {
        // Silent
      } finally {
        if (!cancelled) setOptionsLoading(false);
      }
    }

    void loadOptions();

    return () => { cancelled = true; };
  }, [fromOrderId]);

  // فیلتر محصولات بر اساس تب
  const filteredProducts = useMemo(() => {
    if (productTab === 0) {
      // فقط محصولات نهایی
      return products.filter((p) => p.product_type === "finished_good");
    } else {
      // مواد اولیه و بسته‌بندی
      return products.filter(
        (p) => p.product_type === "raw_material" || p.product_type === "packaging"
      );
    }
  }, [products, productTab]);

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, line) =>
          sum + (Number(line.quantity) || 0) * (Number(line.unitPrice) || 0),
        0,
      ),
    [items],
  );

  const discountTotal = useMemo(
    () => items.reduce((sum, line) => sum + (Number(line.discount) || 0), 0),
    [items],
  );

  const totalAmount = subtotal - discountTotal;

  useEffect(() => {
    if (!isCredit && recordPayment) {
      setPaymentAmount(String(totalAmount));
    }
  }, [totalAmount, recordPayment, isCredit]);

  const handleAddLine = () => {
    setItems((current) => [...current, createEmptyLine()]);
  };

  const handleRemoveLine = (key: string) => {
    setItems((current) =>
      current.length > 1
        ? current.filter((line) => line.key !== key)
        : current,
    );
  };

  const handleProductChange = (key: string, product: Product | null) => {
    setItems((current) =>
      current.map((line) =>
        line.key === key
          ? {
              ...line,
              product,
              unitPrice: product ? product.sale_price : line.unitPrice,
            }
          : line,
      ),
    );
  };

  const handleFieldChange = (
    key: string,
    field: "quantity" | "unitPrice" | "discount",
    value: string,
  ) => {
    setItems((current) =>
      current.map((line) =>
        line.key === key ? { ...line, [field]: value } : line,
      ),
    );
  };

  const handleSubmit = async () => {
    setError(null);

    if (!selectedWarehouse) {
      setError("انتخاب انبار الزامی است.");
      return;
    }

    const validLines = items.filter((line) => line.product !== null);

    if (validLines.length === 0) {
      setError("حداقل یک کالا باید انتخاب شود.");
      return;
    }

    for (const line of validLines) {
      if (!Number(line.quantity) || Number(line.quantity) <= 0) {
        setError("تعداد همه اقلام باید بزرگ‌تر از صفر باشد.");
        return;
      }
    }

    if (!isCredit && recordPayment && Number(paymentAmount) <= 0) {
      setError("برای فروش نقدی باید مبلغ پرداختی وارد شود. اگر مشتری قرار است بعداً پرداخت کند، تیک «فروش نسیه» را بزنید.");
      return;
    }

    const payload: SaleCreatePayload = {
      customer_id: selectedCustomer ? selectedCustomer.customer_id : null,
      warehouse_id: selectedWarehouse.warehouse_id,
      sales_order_id: sourceOrderId,
      sale_date: saleDate || null,
      is_credit: isCredit,
      items: validLines.map((line) => ({
        product_id: line.product!.product_id,
        quantity: Number(line.quantity),
        unit_price: Number(line.unitPrice),
        discount: Number(line.discount) || 0,
        tax: 0,
      })),
      payment: (!isCredit && recordPayment)
        ? {
            amount: Number(paymentAmount) || 0,
            method: paymentMethod,
            payment_account_id:
              paymentAccountId === "" ? null : paymentAccountId,
            status: "completed",
          }
        : null,
    };

    try {
      setSubmitting(true);
      const created = await createSale(payload);
      router.push(`/erp/sales/${created.sale_id}`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "ثبت فروش ناموفق بود.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box>
      <Button
        onClick={() => router.push("/erp/sales")}
        startIcon={<ArrowForwardRounded />}
        variant="text"
        sx={{ fontSize: 11, px: 0.5, color: "text.secondary" }}
      >
        بازگشت به فهرست فروش‌ها
      </Button>

      <Typography sx={{ mt: 1, fontSize: 9, fontWeight: 800, letterSpacing: 1.5, color: "secondary.main" }}>
        نانوا ERP / SALES / NEW
      </Typography>
      <Typography component="h1" sx={{ mt: 0.7, fontSize: { xs: 24, md: 30 }, fontWeight: 800, color: "text.primary" }}>
        فروش جدید
      </Typography>
      <Typography sx={{ mt: 0.4, mb: 3, fontSize: 12, color: "text.secondary" }}>
        مشتری، انبار، تاریخ، اقلام و پرداخت را وارد کنید.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>
      )}

      {sourceOrderId && (
        <Alert severity="info" sx={{ mb: 2, borderRadius: 2 }}>
          این فروش از یک سفارش موجود ساخته می‌شود و پس از ثبت، به آن سفارش وصل خواهد شد.
        </Alert>
      )}

      <Paper elevation={0} sx={{ p: 2.2, border: "1px solid", borderColor: "divider", borderRadius: 2, mb: 2 }}>
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1.3fr 1fr 1fr" }, gap: 1.5 }}>
          <Autocomplete
            options={customers}
            getOptionLabel={(c) => `${c.customer_name} (${c.mobile ?? "—"})`}
            value={selectedCustomer}
            onChange={(_, value) => setSelectedCustomer(value)}
            loading={optionsLoading}
            renderInput={(params) => <TextField {...params} label="جست‌وجوی مشتری" size="small" />}
          />
          <Autocomplete
            options={warehouses}
            getOptionLabel={(w) => w.warehouse_name}
            value={selectedWarehouse}
            onChange={(_, value) => setSelectedWarehouse(value)}
            loading={optionsLoading}
            renderInput={(params) => <TextField {...params} label="انبار *" size="small" />}
          />
          <PersianDatePicker label="تاریخ فروش" value={saleDate} onChange={setSaleDate} fullWidth />
        </Box>
      </Paper>

      {/* بخش اقلام فروش با تب‌بندی */}
      <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2, mb: 2, overflow: "hidden" }}>
        <Box sx={{ borderBottom: "1px solid", borderColor: "divider" }}>
          <Tabs
            value={productTab}
            onChange={(_, v) => setProductTab(v)}
            sx={{ "& .MuiTab-root": { fontSize: 12, fontWeight: 700, minHeight: 46 } }}
          >
            <Tab label="محصولات نهایی" />
            <Tab label="مواد اولیه و بسته‌بندی" />
          </Tabs>
        </Box>

        <Box sx={{ p: 2.2 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
            <Typography sx={{ fontSize: 12, fontWeight: 800 }}>اقلام فروش</Typography>
            <Button size="small" startIcon={<AddRounded />} onClick={handleAddLine}>افزودن ردیف</Button>
          </Box>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
            {items.map((line) => (
              <Box
                key={line.key}
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "2.2fr 1fr 1.2fr 1fr auto" },
                  gap: 1,
                  alignItems: "center",
                  pb: 1.5,
                  borderBottom: "1px solid",
                  borderColor: "divider",
                }}
              >
                <Autocomplete
                  options={filteredProducts}
                  getOptionLabel={(p) => p.product_name}
                  value={line.product}
                  onChange={(_, value) => handleProductChange(line.key, value)}
                  loading={optionsLoading}
                  renderInput={(params) => <TextField {...params} label="کالا" size="small" />}
                />

                <LtrTextField
                  label="تعداد"
                  size="small"
                  value={line.quantity}
                  onChange={(e) => handleFieldChange(line.key, "quantity", e.target.value)}
                />

                <LtrTextField
                  label="قیمت واحد"
                  size="small"
                  value={line.unitPrice}
                  onChange={(e) => handleFieldChange(line.key, "unitPrice", e.target.value)}
                />

                <LtrTextField
                  label="تخفیف"
                  size="small"
                  value={line.discount}
                  onChange={(e) => handleFieldChange(line.key, "discount", e.target.value)}
                />

                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, justifyContent: "flex-end" }}>
                  <Typography sx={{ fontSize: 11, fontWeight: 700, minWidth: 90 }}>
                    {lineTotal(line).toLocaleString("fa-IR")} ریال
                  </Typography>
                  <Button size="small" color="error" onClick={() => handleRemoveLine(line.key)} sx={{ minWidth: 0, p: 0.5 }}>
                    <DeleteOutlineRounded fontSize="small" />
                  </Button>
                </Box>
              </Box>
            ))}
          </Box>

          <Box sx={{ mt: 2, display: "flex", justifyContent: "flex-end", gap: 3, flexWrap: "wrap" }}>
            <Typography sx={{ fontSize: 12, color: "text.secondary" }}>جمع جزء: {subtotal.toLocaleString("fa-IR")} ریال</Typography>
            <Typography sx={{ fontSize: 12, color: "text.secondary" }}>تخفیف: {discountTotal.toLocaleString("fa-IR")} ریال</Typography>
            <Typography sx={{ fontSize: 14, fontWeight: 800 }}>مبلغ کل: {totalAmount.toLocaleString("fa-IR")} ریال</Typography>
          </Box>
        </Box>
      </Paper>

      {/* بخش پرداخت (بدون تغییر) */}
      <Paper elevation={0} sx={{ p: 2.2, border: "1px solid", borderColor: "divider", borderRadius: 2, mb: 2 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
          <Typography sx={{ fontSize: 12, fontWeight: 800 }}>پرداخت</Typography>
          <FormControlLabel
            control={<Checkbox checked={isCredit} onChange={(e) => setIsCredit(e.target.checked)} />}
            label="فروش نسیه (اعتباری)"
          />
        </Box>

        {!isCredit ? (
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr 1fr" }, gap: 1.5 }}>
            <LtrTextField label="مبلغ دریافتی" size="small" value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)} />
            <FormControl size="small" fullWidth>
              <InputLabel id="payment-method-label">روش پرداخت</InputLabel>
              <Select labelId="payment-method-label" label="روش پرداخت" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                {PAYMENT_METHODS.map((m) => <MenuItem key={m.value} value={m.value}>{m.label}</MenuItem>)}
              </Select>
            </FormControl>
            <FormControl size="small" fullWidth>
              <InputLabel id="payment-account-label">حساب دریافت‌کننده</InputLabel>
              <Select labelId="payment-account-label" label="حساب دریافت‌کننده" value={paymentAccountId === "" ? "" : String(paymentAccountId)} onChange={(e) => setPaymentAccountId(e.target.value === "" ? "" : Number(e.target.value))}>
                {paymentAccounts.map((account) => <MenuItem key={account.payment_account_id} value={String(account.payment_account_id)}>{account.account_name}</MenuItem>)}
              </Select>
            </FormControl>
          </Box>
        ) : (
          <Alert severity="info" sx={{ borderRadius: 2 }}>
            این فروش به صورت نسیه (اعتباری) ثبت می‌شود و در حساب‌های دریافتنی مشتری ثبت خواهد شد.
          </Alert>
        )}
      </Paper>

      <Divider sx={{ my: 2 }} />

      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.2 }}>
        <Button variant="text" onClick={() => router.push("/erp/sales")} disabled={submitting}>انصراف</Button>
        <Button variant="contained" onClick={() => void handleSubmit()} disabled={submitting} startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : undefined}>
          {submitting ? "در حال ثبت..." : "ثبت فروش"}
        </Button>
      </Box>
    </Box>
  );
}