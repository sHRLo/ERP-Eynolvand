"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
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
  Chip,
  CircularProgress,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { getProducts } from "../../../../src/services/products";
import { getSuppliers } from "../../../../src/services/suppliers";
import { getWarehouses } from "../../../../src/services/warehouses";
import { createPurchase } from "../../../../src/services/purchases";
import { getPaymentAccounts } from "../../../../src/services/sales";
import PersianDatePicker from "../../../../src/components/PersianDatePicker";
import LtrTextField from "../../../../src/components/LtrTextField";
import type { Product } from "../../../../src/types/product";
import type { Supplier } from "../../../../src/types/supplier";
import type { Warehouse } from "../../../../src/types/warehouse";
import type { PurchaseCreatePayload } from "../../../../src/types/purchase";
import type { PaymentAccount } from "../../../../src/types/sale";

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
  { value: "bank_transfer", label: "حواله بانکی" },
];

export default function NewPurchasePage() {
  const router = useRouter();

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [paymentAccounts, setPaymentAccounts] = useState<
    PaymentAccount[]
  >([]);
  const [optionsLoading, setOptionsLoading] = useState(true);

  const [selectedSupplier, setSelectedSupplier] =
    useState<Supplier | null>(null);
  const [selectedWarehouse, setSelectedWarehouse] =
    useState<Warehouse | null>(null);
  const [supplierInvoiceNumber, setSupplierInvoiceNumber] =
    useState("");
  const [purchaseDate, setPurchaseDate] = useState<string>(todayISO());
  const [items, setItems] = useState<LineItem[]>([createEmptyLine()]);
  const [notes, setNotes] = useState("");

  const [saveAsDraft, setSaveAsDraft] = useState(false);

  const [recordPayment, setRecordPayment] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("0");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [paymentAccountId, setPaymentAccountId] = useState<
    number | ""
  >("");
  const [paymentReference, setPaymentReference] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadOptions() {
      try {
        const [
          suppliersRes,
          productsRes,
          warehousesRes,
          accounts,
        ] = await Promise.all([
          getSuppliers({ active_only: true, limit: 200 }),
          getProducts({ active_only: true, limit: 200 }),
          getWarehouses(true),
          getPaymentAccounts(),
        ]);

        if (cancelled) return;

        setSuppliers(suppliersRes.items);
        setProducts(productsRes.items);
        setWarehouses(warehousesRes);
        setPaymentAccounts(accounts);

        if (warehousesRes.length > 0) {
          setSelectedWarehouse(warehousesRes[0]);
        }

        if (accounts.length > 0) {
          setPaymentAccountId(accounts[0].payment_account_id);
        }
      } catch {
        // silent
      } finally {
        if (!cancelled) setOptionsLoading(false);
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

  useEffect(() => {
    if (recordPayment) {
      setPaymentAmount(String(totalAmount));
    }
  }, [totalAmount, recordPayment]);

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

    if (!saveAsDraft && !selectedWarehouse) {
      setError("برای ثبت و تأیید خرید، انتخاب انبار الزامی است.");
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

    const payload: PurchaseCreatePayload = {
      supplier_id: selectedSupplier.supplier_id,
      warehouse_id: selectedWarehouse
        ? selectedWarehouse.warehouse_id
        : null,
      supplier_invoice_number:
        supplierInvoiceNumber.trim() || null,
      purchase_date: purchaseDate || null,
      status: saveAsDraft ? "draft" : "confirmed",
      items: validLines.map((line) => ({
        product_id: line.product!.product_id,
        quantity: Number(line.quantity),
        unit_price: Number(line.unitPrice),
        discount: Number(line.discount) || 0,
        tax: 0,
      })),
      payment: recordPayment
        ? {
            amount: Number(paymentAmount) || 0,
            method: paymentMethod,
            payment_account_id:
              paymentAccountId === "" ? null : paymentAccountId,
            status: "completed",
            reference_no: paymentReference.trim() || null,
          }
        : null,
      notes: notes.trim() || null,
    };

    try {
      setSubmitting(true);
      const created = await createPurchase(payload);
      router.push(`/erp/purchasing/${created.purchase_id}`);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "ثبت خرید ناموفق بود.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box>
      <Button
        onClick={() => router.push("/erp/purchasing")}
        startIcon={<ArrowForwardRounded />}
        variant="text"
        sx={{ fontSize: 11, px: 0.5, color: "text.secondary" }}
      >
        بازگشت به فهرست خریدها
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
        نانوا ERP / PURCHASING / NEW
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
        خرید جدید
      </Typography>
      <Typography
        sx={{ mt: 0.4, mb: 3, fontSize: 12, color: "text.secondary" }}
      >
        تأمین‌کننده، انبار، تاریخ، اقلام و پرداخت را وارد کنید.
      </Typography>

      {error ? (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      ) : null}

      {/* Supplier + Warehouse + Date + Invoice Number */}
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
            loading={optionsLoading}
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
            loading={optionsLoading}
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

      {/* Items */}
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
                loading={optionsLoading}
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

      {/* Payment */}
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
            پرداخت به تأمین‌کننده
          </Typography>
          <Chip
            label={recordPayment ? "ثبت پرداخت" : "بدون پرداخت"}
            onClick={() => setRecordPayment((v) => !v)}
            variant={recordPayment ? "filled" : "outlined"}
            size="small"
            sx={{ fontSize: 11, cursor: "pointer" }}
          />
        </Box>

        {recordPayment ? (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "1fr 1fr 1fr 1fr",
              },
              gap: 1.5,
            }}
          >
            <LtrTextField
              label="مبلغ پرداختی"
              size="small"
              value={paymentAmount}
              onChange={(e) =>
                setPaymentAmount(e.target.value)
              }
            />
            <FormControl size="small" fullWidth>
              <InputLabel id="pm-label">روش پرداخت</InputLabel>
              <Select
                labelId="pm-label"
                label="روش پرداخت"
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(e.target.value)
                }
              >
                {PAYMENT_METHODS.map((m) => (
                  <MenuItem key={m.value} value={m.value}>
                    {m.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl size="small" fullWidth>
              <InputLabel id="pa-label">حساب پرداخت</InputLabel>
              <Select
                labelId="pa-label"
                label="حساب پرداخت"
                value={
                  paymentAccountId === ""
                    ? ""
                    : String(paymentAccountId)
                }
                onChange={(e) =>
                  setPaymentAccountId(
                    e.target.value === ""
                      ? ""
                      : Number(e.target.value),
                  )
                }
              >
                {paymentAccounts.map((account) => (
                  <MenuItem
                    key={account.payment_account_id}
                    value={String(account.payment_account_id)}
                  >
                    {account.account_name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <LtrTextField
              label="شماره پیگیری"
              size="small"
              value={paymentReference}
              onChange={(e) =>
                setPaymentReference(e.target.value)
              }
            />
          </Box>
        ) : null}
      </Paper>

      {/* Notes */}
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
        <Typography sx={{ fontSize: 12, fontWeight: 800, mb: 1.2 }}>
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
          justifyContent: "space-between",
          alignItems: "center",
          gap: 1.2,
          flexWrap: "wrap",
        }}
      >
        <Chip
          label={
            saveAsDraft
              ? "ذخیره به‌عنوان پیش‌نویس"
              : "تأیید و ورود به انبار"
          }
          onClick={() => setSaveAsDraft((v) => !v)}
          variant="outlined"
          size="small"
          sx={{ fontSize: 11, cursor: "pointer" }}
        />

        <Box sx={{ display: "flex", gap: 1.2 }}>
          <Button
            variant="text"
            onClick={() => router.push("/erp/purchasing")}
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
            {submitting
              ? "در حال ثبت..."
              : saveAsDraft
                ? "ذخیره پیش‌نویس"
                : "ثبت و تأیید خرید"}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}