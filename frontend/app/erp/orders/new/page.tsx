"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AddRounded, DeleteOutlineRounded } from "@mui/icons-material";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { getCustomers } from "../../../../src/services/customers";
import { getProducts } from "../../../../src/services/products";
import { createSalesOrder } from "../../../../src/services/salesOrders";
import type { Customer } from "../../../../src/types/customer";
import type { Product } from "../../../../src/types/product";
import type { SalesOrderCreatePayload } from "../../../../src/types/salesOrder";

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

const CHANNELS = [
  { value: "phone", label: "تلفنی" },
  { value: "pos", label: "حضوری" },
  { value: "instagram", label: "اینستاگرام" },
  { value: "whatsapp", label: "واتساپ" },
  { value: "rubika", label: "روبیکا" },
];

export default function NewOrderPage() {
  const router = useRouter();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [optionsLoading, setOptionsLoading] = useState(true);

  const [selectedCustomer, setSelectedCustomer] =
    useState<Customer | null>(null);
  const [channel, setChannel] = useState("phone");
  const [items, setItems] = useState<LineItem[]>([createEmptyLine()]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadOptions() {
      try {
        const [customersRes, productsRes] = await Promise.all([
          getCustomers({ active_only: true, limit: 200 }),
          getProducts({ active_only: true, limit: 200 }),
        ]);

        if (!cancelled) {
          setCustomers(customersRes.items);
          setProducts(productsRes.items);
        }
      } catch {
        // فهرست‌ها خالی می‌مانند
      } finally {
        if (!cancelled) {
          setOptionsLoading(false);
        }
      }
    }

    void loadOptions();

    return () => {
      cancelled = true;
    };
  }, []);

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

    const payload: SalesOrderCreatePayload = {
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
      const created = await createSalesOrder(payload);
      router.push(`/erp/orders/${created.sales_order_id}`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "ثبت سفارش ناموفق بود.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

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
        نانوا ERP / ORDERS / NEW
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
        سفارش جدید
      </Typography>
      <Typography sx={{ mt: 0.4, mb: 3, fontSize: 12, color: "text.secondary" }}>
        مشتری، کانال و اقلام سفارش را وارد کنید.
      </Typography>

      {error ? (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      ) : null}

      {/* مشتری و کانال */}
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
            <Box sx={{ display: "flex", gap: 1.2, flexWrap: "wrap" }}>
              <Autocomplete
                options={customers}
                getOptionLabel={(c) => `${c.customer_name} (${c.mobile ?? "—"})`}
                value={selectedCustomer}
                onChange={(_, value) => setSelectedCustomer(value)}
                loading={optionsLoading}
                sx={{ minWidth: 260, flex: "1 1 260px" }}
                renderInput={(params) => (
                  <TextField {...params} label="جست‌وجوی مشتری" size="small" />
                )}
              />
              <Chip
                label="مشتری رهگذر"
                variant={selectedCustomer === null ? "filled" : "outlined"}
                onClick={() => setSelectedCustomer(null)}
                sx={{ fontSize: 11, cursor: "pointer" }}
              />
            </Box>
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

      {/* اقلام */}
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
                loading={optionsLoading}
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

        <Box
          sx={{
            mt: 2,
            display: "flex",
            justifyContent: "flex-end",
            gap: 3,
            flexWrap: "wrap",
          }}
        >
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
          onClick={() => router.push("/erp/orders")}
          disabled={submitting}
        >
          انصراف
        </Button>
        <Button
          variant="contained"
          onClick={() => void handleSubmit()}
          disabled={submitting}
          startIcon={
            submitting ? (
              <CircularProgress size={16} color="inherit" />
            ) : undefined
          }
        >
          {submitting ? "در حال ثبت..." : "ثبت سفارش"}
        </Button>
      </Box>
    </Box>
  );
}