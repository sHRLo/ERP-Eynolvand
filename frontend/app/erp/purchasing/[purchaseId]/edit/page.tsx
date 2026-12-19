"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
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
  CircularProgress,
  Divider,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import { getProducts } from "../../../../../src/services/products";
import { getSuppliers } from "../../../../../src/services/suppliers";
import { getWarehouses } from "../../../../../src/services/warehouses";
import {
  getPurchaseDetail,
  updatePurchase,
} from "../../../../../src/services/purchases";
import PersianDatePicker from "../../../../../src/components/PersianDatePicker";
import LtrTextField from "../../../../../src/components/LtrTextField";
import type { Product } from "../../../../../src/types/product";
import type { Supplier } from "../../../../../src/types/supplier";
import type { Warehouse } from "../../../../../src/types/warehouse";
import type { PurchaseUpdatePayload } from "../../../../../src/types/purchase";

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

function isoFromDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function EditPurchasePage() {
  const params = useParams<{ purchaseId: string }>();
  const router = useRouter();
  const purchaseId = Number(params.purchaseId);

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);

  const [selectedSupplier, setSelectedSupplier] =
    useState<Supplier | null>(null);
  const [selectedWarehouse, setSelectedWarehouse] =
    useState<Warehouse | null>(null);
  const [supplierInvoiceNumber, setSupplierInvoiceNumber] =
    useState("");
  const [purchaseDate, setPurchaseDate] = useState("");
  const [items, setItems] = useState<LineItem[]>([]);
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState("draft");

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError(null);

      const [purchase, suppliersRes, productsRes, warehousesRes] =
        await Promise.all([
          getPurchaseDetail(purchaseId),
          getSuppliers({ active_only: true, limit: 200 }),
          getProducts({ active_only: true, limit: 200 }),
          getWarehouses(true),
        ]);

      setSuppliers(suppliersRes.items);
      setProducts(productsRes.items);
      setWarehouses(warehousesRes);
      setStatus(purchase.status);

      setSupplierInvoiceNumber(
        purchase.supplier_invoice_number ?? "",
      );
      setNotes(purchase.notes ?? "");

      if (purchase.purchase_date) {
        const d = new Date(purchase.purchase_date);
        if (!Number.isNaN(d.getTime())) {
          setPurchaseDate(isoFromDate(d));
        }
      }

      const supplier =
        suppliersRes.items.find(
          (s) => s.supplier_id === purchase.supplier_id,
        ) ?? null;
      setSelectedSupplier(supplier);

      const warehouse =
        warehousesRes.find(
          (w) => w.warehouse_id === purchase.warehouse_id,
        ) ?? null;
      setSelectedWarehouse(warehouse);

      const productById = new Map(
        productsRes.items.map((p) => [p.product_id, p]),
      );

      setItems(
        purchase.items.length > 0
          ? purchase.items.map((item) => ({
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
          : "دریافت اطلاعات خرید ناموفق بود.";
      setLoadError(message);
    } finally {
      setLoading(false);
    }
  }, [purchaseId]);

  useEffect(() => {
    if (!Number.isNaN(purchaseId)) {
      void loadData();
    }
  }, [purchaseId, loadData]);

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, line) =>
          sum +
          (Number(line.quantity) || 0) *
            (Number(line.unitPrice) || 0),
        0,
      ),
    [items],
  );

  const discountTotal = useMemo(
    () =>
      items.reduce(
        (sum, line) => sum + (Number(line.discount) || 0),
        0,
      ),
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

  const handleProductChange = (
    key: string,
    product: Product | null,
  ) => {
    setItems((current) =>
      current.map((line) =>
        line.key === key
          ? {
              ...line,
              product,
              unitPrice: product
                ? product.sale_price
                : line.unitPrice,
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

    if (!selectedSupplier) {
      setError("تأمین‌کننده را انتخاب کنید.");
      return;
    }

    if (status === "confirmed" && !selectedWarehouse) {
      setError("برای خرید تأییدشده، انتخاب انبار الزامی است.");
      return;
    }

    const validLines = items.filter(
      (line) => line.product !== null,
    );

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

    const payload: PurchaseUpdatePayload = {
      supplier_id: selectedSupplier.supplier_id,
      warehouse_id: selectedWarehouse
        ? selectedWarehouse.warehouse_id
        : null,
      supplier_invoice_number:
        supplierInvoiceNumber.trim() || null,
      purchase_date: purchaseDate || null,
      items: validLines.map((line) => ({
        product_id: line.product!.product_id,
        quantity: Number(line.quantity),
        unit_price: Number(line.unitPrice),
        discount: Number(line.discount) || 0,
        tax: 0,
      })),
      notes: notes.trim() || null,
    };

    try {
      setSubmitting(true);
      await updatePurchase(purchaseId, payload);
      router.push(`/erp/purchasing/${purchaseId}`);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "ذخیره تغییرات ناموفق بود.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (Number.isNaN(purchaseId)) {
    return (
      <Alert severity="error" sx={{ borderRadius: 2 }}>
        شناسه خرید نامعتبر است.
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
          <Button
            color="inherit"
            size="small"
            onClick={() => void loadData()}
          >
            تلاش مجدد
          </Button>
        }
      >
        {loadError}
      </Alert>
    );
  }

  const isConfirmed = status === "confirmed";

  return (
    <Box>
      <Button
        onClick={() =>
          router.push(`/erp/purchasing/${purchaseId}`)
        }
        startIcon={<ArrowForwardRounded />}
        variant="text"
        sx={{ fontSize: 11, px: 0.5, color: "text.secondary" }}
      >
        بازگشت به جزئیات خرید
      </Button>

      <Typography
        sx={{
          mt: 1,
          fontSize: 9,
          fontWeight: 800,
          letterSpacing: 1.5,
          color: "secondary.main",
        }}
      >
        نانوا ERP / PURCHASING / #{purchaseId} / EDIT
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
        ویرایش خرید
      </Typography>

      {isConfirmed && (
        <Alert severity="warning" sx={{ mt: 1.5, mb: 1, borderRadius: 2 }}>
          این خرید تأیید شده است. با ذخیره تغییرات، موجودی انبار
          به‌طور خودکار تصحیح می‌شود.
        </Alert>
      )}

      {error ? (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      ) : null}

      <Paper
        elevation={0}
        sx={{
          mt: 2,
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
            gridTemplateColumns: {
              xs: "1fr",
              md: "1.3fr 1fr 1fr 1fr",
            },
            gap: 1.5,
          }}
        >
          <Autocomplete
            options={suppliers}
            getOptionLabel={(s) => s.supplier_name}
            value={selectedSupplier}
            onChange={(_, value) => setSelectedSupplier(value)}
            renderInput={(params) => (
              <TextField
                {...params}
                label="تأمین‌کننده *"
                size="small"
              />
            )}
          />
          <Autocomplete
            options={warehouses}
            getOptionLabel={(w) => w.warehouse_name}
            value={selectedWarehouse}
            onChange={(_, value) => setSelectedWarehouse(value)}
            renderInput={(params) => (
              <TextField
                {...params}
                label="انبار *"
                size="small"
              />
            )}
          />
          <PersianDatePicker
            label="تاریخ خرید"
            value={purchaseDate}
            onChange={setPurchaseDate}
            fullWidth
          />
          <LtrTextField
            label="شماره فاکتور تأمین‌کننده"
            size="small"
            value={supplierInvoiceNumber}
            onChange={(e) =>
              setSupplierInvoiceNumber(e.target.value)
            }
          />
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
            اقلام خرید
          </Typography>
          <Button
            size="small"
            startIcon={<AddRounded />}
            onClick={handleAddLine}
          >
            افزودن ردیف
          </Button>
        </Box>

        <Box
          sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}
        >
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
                onChange={(_, value) =>
                  handleProductChange(line.key, value)
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="کالا"
                    size="small"
                  />
                )}
              />

              <LtrTextField
                label="تعداد"
                size="small"
                value={line.quantity}
                onChange={(e) =>
                  handleFieldChange(
                    line.key,
                    "quantity",
                    e.target.value,
                  )
                }
              />

              <LtrTextField
                label="قیمت خرید"
                size="small"
                value={line.unitPrice}
                onChange={(e) =>
                  handleFieldChange(
                    line.key,
                    "unitPrice",
                    e.target.value,
                  )
                }
              />

              <LtrTextField
                label="تخفیف"
                size="small"
                value={line.discount}
                onChange={(e) =>
                  handleFieldChange(
                    line.key,
                    "discount",
                    e.target.value,
                  )
                }
              />

              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                  justifyContent: "flex-end",
                }}
              >
                <Typography
                  sx={{
                    fontSize: 11,
                    fontWeight: 700,
                    minWidth: 90,
                  }}
                >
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
          <Typography
            sx={{ fontSize: 12, color: "text.secondary" }}
          >
            جمع جزء: {subtotal.toLocaleString("fa-IR")} ریال
          </Typography>
          <Typography
            sx={{ fontSize: 12, color: "text.secondary" }}
          >
            تخفیف: {discountTotal.toLocaleString("fa-IR")} ریال
          </Typography>
          <Typography sx={{ fontSize: 14, fontWeight: 800 }}>
            مبلغ کل: {totalAmount.toLocaleString("fa-IR")} ریال
          </Typography>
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
        <Typography
          sx={{ fontSize: 12, fontWeight: 800, mb: 1.2 }}
        >
          یادداشت
        </Typography>
        <TextField
          size="small"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          fullWidth
          multiline
          minRows={2}
        />
      </Paper>

      <Divider sx={{ my: 2 }} />

      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          gap: 1.2,
        }}
      >
        <Button
          variant="text"
          onClick={() =>
            router.push(`/erp/purchasing/${purchaseId}`)
          }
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
          {submitting ? "در حال ذخیره..." : "ذخیره تغییرات"}
        </Button>
      </Box>
    </Box>
  );
}