"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AddRounded, DeleteOutlineRounded } from "@mui/icons-material";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { getCustomers } from "../../../../../src/services/customers";
import { getProducts } from "../../../../../src/services/products";
import {
  getSalesOrderDetail,
  updateSalesOrder,
} from "../../../../../src/services/salesOrders";
import type { Customer } from "../../../../../src/types/customer";
import type { Product } from "../../../../../src/types/product";
import type { SalesOrderUpdatePayload } from "../../../../../src/types/salesOrder";

interface LineItem {
  key: string;
  product: Product | null;
  quantity: string;
  unitPrice: string;
  discount: string;
}

function lineTotal(line: LineItem): number {
  const qty = Number(line.quantity) || 0;
  const price = Number(line.unitPrice) || 0;
  const discount = Number(line.discount) || 0;
  return qty * price - discount;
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

const CHANNELS = [
  { value: "phone", label: "تلفنی" },
  { value: "pos", label: "حضوری" },
  { value: "instagram", label: "اینستاگرام" },
  { value: "whatsapp", label: "واتساپ" },
  { value: "rubika", label: "روبیکا" },
];

export default function EditOrderPage() {
  const params = useParams<{ orderId: string }>();
  const router = useRouter();
  const orderId = Number(params.orderId);

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCustomer, setSelectedCustomer] =
    useState<Customer | null>(null);
  const [channel, setChannel] = useState("phone");
  const [items, setItems] = useState<LineItem[]>([]);
  const [hasSale, setHasSale] = useState(false);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError(null);

      const [order, customersRes, productsRes] = await Promise.all([
        getSalesOrderDetail(orderId),
        getCustomers({ active_only: false, limit: 200 }),
        getProducts({ active_only: true, limit: 200 }),
      ]);

      setCustomers(customersRes.items);
      setProducts(productsRes.items);
      setChannel(order.channel);
      setHasSale(order.has_sale);

      if (order.customer_id) {
        const customer =
          customersRes.items.find((c) => c.customer_id === order.customer_id) ??
          null;
        setSelectedCustomer(customer);
      }

      const productById = new Map(
        productsRes.items.map((p) => [p.product_id, p]),
      );

      setItems(
        order.items.length > 0
          ? order.items.map((item) => ({
              key: Math.random().toString(36).slice(2),
              product: productById.get(item.product_id) ?? null,
              quantity: item.quantity,
              unitPrice: item.unit_price,
              discount: item.discount,
            }))
          : [createEmptyLine()],
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "دریافت اطلاعات سفارش ناموفق بود.";
      setLoadError(message);
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    if (!Number.isNaN(orderId)) {
      const timeout = window.setTimeout(() => {
        void loadData();
      }, 0);
      return () => window.clearTimeout(timeout);
    }
  }, [orderId, loadData]);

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

    const payload: SalesOrderUpdatePayload = {
      customer_id: selectedCustomer ? selectedCustomer.customer_id : null,
      channel,
      items: validLines.map((line) => ({
        product_id: line.product!.product_id,
        quantity: Number(line.quantity),
        unit_price: Number(line.unitPrice),
        discount: Number(line.discount) || 0,
        tax: 0,
      })),
    };

    try {
      setSubmitting(true);
      await updateSalesOrder(orderId, payload);
      router.push(`/erp/orders/${orderId}`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "ذخیره تغییرات ناموفق بود.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (Number.isNaN(orderId)) {
    return (
      <Alert severity="error" sx={{ borderRadius: 2 }}>
        شناسه سفارش نامعتبر است.
      </Alert>
    );
  }

  if (loading) {
    return (
      <Box sx={{ minHeight: 300, display: "grid", placeItems: "center" }}>
        <CircularProgress size={28} color="secondary" />
      </Box>
    );
  }

  if (loadError) {
    return (
      <Alert
        severity="error"
        sx={{ borderRadius: 2 }}
        action={
          <Button color="inherit" size="small" onClick={() => void loadData()}>
            تلاش مجدد
          </Button>
        }
      >
        {loadError}
      </Alert>
    );
  }

  return (
    <Box>
      <Typography
        sx={{
          fontSize: 9,
          fontWeight: 800,
          letterSpacing: 1.5,
          color: "secondary.main",
        }}
      >
        نانوا ERP / ORDERS / #{orderId} / EDIT
      </Typography>
      <Typography
        component="h1"
        sx={{
          mt: 0.7,
          fontSize: { xs: 24, md: 30 },
          fontWeight: 800,
          color: "text.primary",
        }}
      >
        ویرایش سفارش
      </Typography>

      {hasSale ? (
        <Alert severity="warning" sx={{ mt: 1.5, mb: 1, borderRadius: 2 }}>
          این سفارش قبلاً به یک فروش تبدیل شده است. تغییر اقلام اینجا،
          فروش مرتبط را به‌روزرسانی نمی‌کند.
        </Alert>
      ) : (
        <Typography sx={{ mt: 0.4, mb: 3, fontSize: 12, color: "text.secondary" }}>
          تغییر مشتری، کانال و اقلام سفارش.
        </Typography>
      )}

      {error ? (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      ) : null}

      <Paper
        elevation={0}
        sx={{
          p: 2.2,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
          mb: 2,
        }}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "2fr 1fr" },
            gap: 1.5,
          }}
        >
          <Box>
            <Typography sx={{ fontSize: 12, fontWeight: 800, mb: 1.2 }}>
              مشتری
            </Typography>
            <Autocomplete
              options={customers}
              getOptionLabel={(c) => `${c.customer_name} (${c.mobile ?? ""})`}
              value={selectedCustomer}
              onChange={(_, value) => setSelectedCustomer(value)}
              renderInput={(params) => (
                <TextField {...params} label="جست‌وجوی مشتری (خالی = رهگذر)" size="small" />
              )}
            />
          </Box>

          <FormControl size="small" fullWidth>
            <InputLabel id="channel-label">کانال سفارش</InputLabel>
            <Select
              labelId="channel-label"
              label="کانال سفارش"
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
            >
              {CHANNELS.map((c) => (
                <MenuItem key={c.value} value={c.value}>
                  {c.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Paper>

      <Paper
        elevation={0}
        sx={{
          p: 2.2,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
          mb: 2,
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 1.5,
          }}
        >
          <Typography sx={{ fontSize: 12, fontWeight: 800 }}>
            اقلام سفارش
          </Typography>
          <Button size="small" startIcon={<AddRounded />} onClick={handleAddLine}>
            افزودن ردیف
          </Button>
        </Box>

        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
          {items.map((line) => (
            <Box
              key={line.key}
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  md: "2.2fr 1fr 1.2fr 1fr auto",
                },
                gap: 1,
                alignItems: "center",
                pb: 1.5,
                borderBottom: "1px solid",
                borderColor: "divider",
              }}
            >
              <Autocomplete
                options={products}
                getOptionLabel={(p) => p.product_name}
                value={line.product}
                onChange={(_, value) => handleProductChange(line.key, value)}
                renderInput={(params) => (
                  <TextField {...params} label="کالا" size="small" />
                )}
              />

              <TextField
                label="تعداد"
                size="small"
                value={line.quantity}
                onChange={(e) =>
                  handleFieldChange(line.key, "quantity", e.target.value)
                }
                slotProps={{ htmlInput: { inputMode: "decimal", dir: "ltr" } }}
              />

              <TextField
                label="قیمت واحد"
                size="small"
                value={line.unitPrice}
                onChange={(e) =>
                  handleFieldChange(line.key, "unitPrice", e.target.value)
                }
                slotProps={{ htmlInput: { inputMode: "decimal", dir: "ltr" } }}
              />

              <TextField
                label="تخفیف"
                size="small"
                value={line.discount}
                onChange={(e) =>
                  handleFieldChange(line.key, "discount", e.target.value)
                }
                slotProps={{ htmlInput: { inputMode: "decimal", dir: "ltr" } }}
              />

              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, justifyContent: "flex-end" }}>
                <Typography sx={{ fontSize: 11, fontWeight: 700, minWidth: 90 }}>
                  {lineTotal(line).toLocaleString("fa-IR")} ریال
                </Typography>
                <Button
                  size="small"
                  color="error"
                  onClick={() => handleRemoveLine(line.key)}
                  sx={{ minWidth: 0, p: 0.5 }}
                >
                  <DeleteOutlineRounded fontSize="small" />
                </Button>
              </Box>
            </Box>
          ))}
        </Box>

        <Box sx={{ mt: 2, display: "flex", justifyContent: "flex-end", gap: 3, flexWrap: "wrap" }}>
          <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
            جمع جزء: {subtotal.toLocaleString("fa-IR")} ریال
          </Typography>
          <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
            تخفیف: {discountTotal.toLocaleString("fa-IR")} ریال
          </Typography>
          <Typography sx={{ fontSize: 14, fontWeight: 800 }}>
            مبلغ کل: {totalAmount.toLocaleString("fa-IR")} ریال
          </Typography>
        </Box>
      </Paper>

      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.2 }}>
        <Button
          variant="text"
          onClick={() => router.push(`/erp/orders/${orderId}`)}
          disabled={submitting}
        >
          انصراف
        </Button>
        <Button
          variant="contained"
          onClick={() => void handleSubmit()}
          disabled={submitting}
          startIcon={
            submitting ? <CircularProgress size={16} color="inherit" /> : undefined
          }
        >
          {submitting ? "در حال ذخیره..." : "ذخیره تغییرات"}
        </Button>
      </Box>
    </Box>
  );
}
