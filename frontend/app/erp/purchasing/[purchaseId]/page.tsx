"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowForwardRounded,
  CheckCircleOutlineRounded,
  CancelOutlined,
  DeleteOutlineRounded,
  EditRounded,
  PaymentsRounded,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import {
  addPurchasePayment,
  cancelPurchase,
  confirmPurchase,
  deletePurchase,
  deletePurchasePayment,
  getPurchaseDetail,
} from "../../../../src/services/purchases";
import LtrTextField from "../../../../src/components/LtrTextField";
import type { Purchase } from "../../../../src/types/purchase";

function formatCurrency(
  value: string | number | null | undefined,
): string {
  if (value === null || value === undefined) return "—";
  const numeric = Number(value);
  if (Number.isNaN(numeric)) return "—";
  return `${numeric.toLocaleString("fa-IR")} ریال`;
}

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const STATUS_LABELS: Record<
  string,
  { label: string; bg: string; color: string }
> = {
  draft: {
    label: "پیش‌نویس",
    bg: "rgba(237, 108, 2, 0.10)",
    color: "warning.main",
  },
  confirmed: {
    label: "تأیید‌شده",
    bg: "rgba(46, 125, 50, 0.10)",
    color: "success.main",
  },
  cancelled: {
    label: "لغو‌شده",
    bg: "rgba(211, 47, 47, 0.10)",
    color: "error.main",
  },
};

const PAYMENT_STATUS_LABELS: Record<
  string,
  { label: string; bg: string; color: string }
> = {
  paid: {
    label: "پرداخت‌شده",
    bg: "rgba(46, 125, 50, 0.10)",
    color: "success.main",
  },
  partial: {
    label: "پرداخت جزئی",
    bg: "rgba(237, 108, 2, 0.10)",
    color: "warning.main",
  },
  unpaid: {
    label: "پرداخت‌نشده",
    bg: "rgba(211, 47, 47, 0.10)",
    color: "error.main",
  },
};

const PAYMENT_METHODS = [
  { value: "cash", label: "نقدی" },
  { value: "card_to_card", label: "کارت به کارت" },
  { value: "pos", label: "دستگاه POS" },
  { value: "bank_transfer", label: "حواله بانکی" },
];

export default function PurchaseDetailPage() {
  const params = useParams<{ purchaseId: string }>();
  const router = useRouter();
  const purchaseId = Number(params.purchaseId);

  const [purchase, setPurchase] = useState<Purchase | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [paymentReference, setPaymentReference] = useState("");
  const [paymentSubmitting, setPaymentSubmitting] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const loadPurchase = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const detail = await getPurchaseDetail(purchaseId);
      setPurchase(detail);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "دریافت اطلاعات خرید ناموفق بود.";
      setError(message);
      setPurchase(null);
    } finally {
      setLoading(false);
    }
  }, [purchaseId]);

  useEffect(() => {
    if (!Number.isNaN(purchaseId)) {
      void loadPurchase();
    }
  }, [purchaseId, loadPurchase]);

  const handleConfirm = async () => {
    if (!purchase) return;
    if (!purchase.warehouse_id) {
      setError("برای تأیید، ابتدا باید انبار تنظیم شود.");
      return;
    }

    const confirmed = window.confirm(
      "با تأیید این خرید، موجودی انبار افزایش می‌یابد. ادامه می‌دهید؟",
    );
    if (!confirmed) return;

    try {
      setActionLoading(true);
      const updated = await confirmPurchase(purchaseId);
      setPurchase(updated);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تأیید خرید ناموفق بود.";
      setError(message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!purchase) return;

    const confirmed = window.confirm(
      "آیا از لغو این خرید مطمئن هستید؟ اگر تأیید شده باشد، موجودی انبار برمی‌گردد.",
    );
    if (!confirmed) return;

    try {
      setActionLoading(true);
      const updated = await cancelPurchase(purchaseId);
      setPurchase(updated);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "لغو خرید ناموفق بود.";
      setError(message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!purchase) return;

    const confirmed = window.confirm(
      "آیا از حذف این پیش‌نویس مطمئن هستید؟",
    );
    if (!confirmed) return;

    try {
      setActionLoading(true);
      await deletePurchase(purchaseId);
      router.push("/erp/purchasing");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "حذف خرید ناموفق بود.";
      setError(message);
      setActionLoading(false);
    }
  };

  const openPaymentDialog = () => {
    if (!purchase) return;
    setPaymentAmount(purchase.remaining_amount);
    setPaymentMethod("cash");
    setPaymentReference("");
    setPaymentError(null);
    setPaymentDialogOpen(true);
  };

  const closePaymentDialog = () => {
    if (paymentSubmitting) return;
    setPaymentDialogOpen(false);
  };

  const handleSubmitPayment = async () => {
    if (!purchase) return;

    const amount = Number(paymentAmount);
    if (Number.isNaN(amount) || amount <= 0) {
      setPaymentError("مبلغ پرداخت باید بزرگ‌تر از صفر باشد.");
      return;
    }

    try {
      setPaymentSubmitting(true);
      setPaymentError(null);
      const updated = await addPurchasePayment(purchaseId, {
        amount,
        method: paymentMethod,
        reference_no: paymentReference.trim() || null,
      });
      setPurchase(updated);
      setPaymentDialogOpen(false);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "ثبت پرداخت ناموفق بود.";
      setPaymentError(message);
    } finally {
      setPaymentSubmitting(false);
    }
  };

  const handleDeletePayment = async (paymentId: number) => {
    const confirmed = window.confirm(
      "آیا از حذف این پرداخت مطمئن هستید؟",
    );
    if (!confirmed) return;

    try {
      const updated = await deletePurchasePayment(
        purchaseId,
        paymentId,
      );
      setPurchase(updated);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "حذف پرداخت ناموفق بود.";
      setError(message);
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

  if (error || !purchase) {
    return (
      <Alert
        severity="error"
        sx={{ borderRadius: 2 }}
        action={
          <Button
            color="inherit"
            size="small"
            onClick={() => void loadPurchase()}
          >
            تلاش مجدد
          </Button>
        }
      >
        {error ?? "دریافت اطلاعات خرید ناموفق بود."}
      </Alert>
    );
  }

  const canAddPayment =
    purchase.status !== "cancelled" &&
    Number(purchase.remaining_amount) > 0;

  const isDraft = purchase.status === "draft";
  const isConfirmed = purchase.status === "confirmed";
  const isCancelled = purchase.status === "cancelled";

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

      <Box
        sx={{
          mt: 1,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Box>
          <Typography
            sx={{
              fontSize: 9,
              fontWeight: 800,
              letterSpacing: 1.5,
              color: "secondary.main",
            }}
          >
            نانوا ERP / PURCHASING / #{purchase.purchase_id}
          </Typography>
          <Typography
            component="h1"
            sx={{
              mt: 0.7,
              fontSize: { xs: 22, md: 28 },
              fontWeight: 800,
              color: "text.primary",
              direction: "ltr",
              display: "inline-block",
            }}
          >
            {purchase.purchase_number}
          </Typography>
          <Typography
            sx={{ mt: 0.4, fontSize: 12, color: "text.secondary" }}
          >
            {purchase.supplier_name ?? "—"} ·{" "}
            {formatDateTime(purchase.purchase_date)}
          </Typography>
        </Box>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            flexWrap: "wrap",
          }}
        >
          <Chip
            label={
              STATUS_LABELS[purchase.status]?.label ??
              purchase.status
            }
            sx={{
              fontSize: 11,
              fontWeight: 700,
              bgcolor:
                STATUS_LABELS[purchase.status]?.bg ??
                "rgba(100,100,100,0.10)",
              color:
                STATUS_LABELS[purchase.status]?.color ??
                "text.secondary",
            }}
          />

          <Chip
            label={
              PAYMENT_STATUS_LABELS[purchase.payment_status]
                ?.label ?? purchase.payment_status
            }
            sx={{
              fontSize: 11,
              fontWeight: 700,
              bgcolor:
                PAYMENT_STATUS_LABELS[purchase.payment_status]
                  ?.bg ?? "rgba(100,100,100,0.10)",
              color:
                PAYMENT_STATUS_LABELS[purchase.payment_status]
                  ?.color ?? "text.secondary",
            }}
          />

          {isDraft && (
            <Button
              onClick={() => void handleConfirm()}
              disabled={actionLoading}
              variant="contained"
              color="success"
              startIcon={
                actionLoading ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <CheckCircleOutlineRounded />
                )
              }
              sx={{ minHeight: 38, px: 1.5 }}
            >
              تأیید و ورود به انبار
            </Button>
          )}

          {!isCancelled && (
            <Button
              onClick={() =>
                router.push(`/erp/purchasing/${purchaseId}/edit`)
              }
              variant="outlined"
              startIcon={<EditRounded />}
              sx={{ minHeight: 38, px: 1.5 }}
            >
              ویرایش
            </Button>
          )}

          {canAddPayment && (
            <Button
              onClick={openPaymentDialog}
              variant="contained"
              startIcon={<PaymentsRounded />}
              sx={{ minHeight: 38, px: 1.5 }}
            >
              ثبت پرداخت
            </Button>
          )}

          {isConfirmed && (
            <Button
              onClick={() => void handleCancel()}
              disabled={actionLoading}
              variant="outlined"
              color="error"
              startIcon={<CancelOutlined />}
              sx={{ minHeight: 38, px: 1.5 }}
            >
              لغو خرید
            </Button>
          )}

          {isDraft && (
            <Button
              onClick={() => void handleDelete()}
              disabled={actionLoading}
              variant="outlined"
              color="error"
              startIcon={<DeleteOutlineRounded />}
              sx={{ minHeight: 38, px: 1.5 }}
            >
              حذف
            </Button>
          )}
        </Box>
      </Box>

      {purchase.status === "draft" && (
        <Alert severity="info" sx={{ mt: 2, borderRadius: 2 }}>
          این خرید پیش‌نویس است. تا زمانی که تأیید نشود،
          موجودی انبار تغییر نمی‌کند.
        </Alert>
      )}

      {isCancelled && (
        <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>
          این خرید لغو شده است.
        </Alert>
      )}

      <Box
        sx={{
          mt: 2.5,
          display: "flex",
          gap: 1.5,
          flexWrap: "wrap",
        }}
      >
        {[
          { label: "جمع جزء", value: purchase.subtotal },
          { label: "تخفیف", value: purchase.discount },
          { label: "مبلغ کل", value: purchase.total_amount },
          { label: "پرداخت‌شده", value: purchase.paid_amount },
          { label: "مانده", value: purchase.remaining_amount },
        ].map((kpi) => (
          <Paper
            key={kpi.label}
            elevation={0}
            sx={{
              p: 1.8,
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2,
              minWidth: 150,
              flex: "1 1 150px",
            }}
          >
            <Typography
              sx={{
                fontSize: 10,
                color: "text.secondary",
                fontWeight: 700,
              }}
            >
              {kpi.label}
            </Typography>
            <Typography
              sx={{ mt: 0.6, fontSize: 15, fontWeight: 800 }}
            >
              {formatCurrency(kpi.value)}
            </Typography>
          </Paper>
        ))}
      </Box>

      <Paper
        elevation={0}
        sx={{
          mt: 2.5,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
          overflow: "hidden",
        }}
      >
        <Typography sx={{ p: 1.5, fontSize: 12, fontWeight: 800 }}>
          اقلام خرید
        </Typography>
        <Divider />
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                  کالا
                </TableCell>
                <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                  تعداد
                </TableCell>
                <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                  قیمت خرید
                </TableCell>
                <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                  تخفیف
                </TableCell>
                <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                  جمع
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {purchase.items.map((item) => (
                <TableRow key={item.purchase_item_id}>
                  <TableCell sx={{ fontSize: 11 }}>
                    {item.product_name}
                  </TableCell>
                  <TableCell sx={{ fontSize: 11 }}>
                    {item.quantity} {item.unit_name}
                  </TableCell>
                  <TableCell sx={{ fontSize: 11 }}>
                    {formatCurrency(item.unit_price)}
                  </TableCell>
                  <TableCell sx={{ fontSize: 11 }}>
                    {formatCurrency(item.discount)}
                  </TableCell>
                  <TableCell
                    sx={{ fontSize: 11, fontWeight: 700 }}
                  >
                    {formatCurrency(item.line_total)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Paper
        elevation={0}
        sx={{
          mt: 2,
          p: 1.5,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 1,
          }}
        >
          <Typography sx={{ fontSize: 12, fontWeight: 800 }}>
            پرداخت‌ها
          </Typography>
          {canAddPayment && (
            <Button
              size="small"
              onClick={openPaymentDialog}
              startIcon={<PaymentsRounded />}
              sx={{ fontSize: 11 }}
            >
              ثبت پرداخت
            </Button>
          )}
        </Box>

        {purchase.payments.length === 0 ? (
          <Typography
            sx={{ fontSize: 11, color: "text.secondary" }}
          >
            پرداختی ثبت نشده است.
          </Typography>
        ) : (
          purchase.payments.map((payment) => (
            <Box
              key={payment.payment_id}
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontSize: 11,
                py: 0.6,
                borderBottom: "1px solid",
                borderColor: "divider",
              }}
            >
              <Box
                sx={{ display: "flex", gap: 1, alignItems: "center" }}
              >
                <Typography sx={{ fontSize: 11 }}>
                  {PAYMENT_METHODS.find(
                    (m) => m.value === payment.method,
                  )?.label ?? payment.method}
                </Typography>
                {payment.reference_no && (
                  <Typography
                    sx={{ fontSize: 10, color: "text.secondary" }}
                  >
                    · {payment.reference_no}
                  </Typography>
                )}
              </Box>

              <Box
                sx={{ display: "flex", gap: 1, alignItems: "center" }}
              >
                <Typography
                  sx={{ fontSize: 12, fontWeight: 700 }}
                >
                  {formatCurrency(payment.amount)}
                </Typography>
                <IconButton
                  size="small"
                  color="error"
                  onClick={() =>
                    void handleDeletePayment(payment.payment_id)
                  }
                >
                  <DeleteOutlineRounded fontSize="small" />
                </IconButton>
              </Box>
            </Box>
          ))
        )}
      </Paper>

      {purchase.notes && (
        <Paper
          elevation={0}
          sx={{
            mt: 2,
            p: 1.5,
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
          }}
        >
          <Typography sx={{ fontSize: 12, fontWeight: 800, mb: 1 }}>
            یادداشت
          </Typography>
          <Typography sx={{ fontSize: 12 }}>
            {purchase.notes}
          </Typography>
        </Paper>
      )}

      <Dialog
        open={paymentDialogOpen}
        onClose={closePaymentDialog}
        fullWidth
        maxWidth="xs"
        dir="rtl"
      >
        <DialogTitle
          sx={{ fontSize: 14, fontWeight: 800, textAlign: "right" }}
        >
          ثبت پرداخت
        </DialogTitle>
        <DialogContent>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
              mt: 1,
              width: "100%",
            }}
          >
            <LtrTextField
              label="مبلغ"
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(e.target.value)}
              type="number"
              fullWidth
              size="small"
              helperText={`مانده: ${formatCurrency(
                purchase.remaining_amount,
              )}`}
            />
            <FormControl size="small" fullWidth>
              <InputLabel id="pm-label">روش پرداخت</InputLabel>
              <Select
                labelId="pm-label"
                label="روش پرداخت"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                {PAYMENT_METHODS.map((m) => (
                  <MenuItem key={m.value} value={m.value}>
                    {m.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <LtrTextField
              label="شماره پیگیری (اختیاری)"
              value={paymentReference}
              onChange={(e) => setPaymentReference(e.target.value)}
              fullWidth
              size="small"
            />
            {paymentError && (
              <Alert severity="error" sx={{ borderRadius: 2 }}>
                {paymentError}
              </Alert>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={closePaymentDialog}
            disabled={paymentSubmitting}
          >
            انصراف
          </Button>
          <Button
            onClick={() => void handleSubmitPayment()}
            variant="contained"
            disabled={paymentSubmitting}
            startIcon={
              paymentSubmitting ? (
                <CircularProgress size={16} color="inherit" />
              ) : null
            }
          >
            ثبت
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}