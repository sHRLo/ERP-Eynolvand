"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowForwardRounded,
  AssignmentReturnRounded,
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
  Tooltip,
  Typography,
} from "@mui/material";
import {
  addSalePayment,
  deleteSale,
  deleteSalePayment,
  getPaymentAccounts,
  getSaleDetail,
  returnSale,
} from "../../../../src/services/sales";
import LtrTextField from "../../../../src/components/LtrTextField";
import type { PaymentAccount, Sale } from "../../../../src/types/sale";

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
    label: "نسیه",
    bg: "rgba(211, 47, 47, 0.10)",
    color: "error.main",
  },
};

const STATUS_LABELS: Record<
  string,
  { label: string; bg: string; color: string }
> = {
  completed: {
    label: "تکمیل‌شده",
    bg: "rgba(46, 125, 50, 0.10)",
    color: "success.main",
  },
  returned: {
    label: "برگشت‌خورده",
    bg: "rgba(211, 47, 47, 0.10)",
    color: "error.main",
  },
  registered: {
    label: "ثبت‌شده",
    bg: "rgba(100,100,100,0.10)",
    color: "text.secondary",
  },
};

const PAYMENT_METHODS = [
  { value: "cash", label: "نقدی" },
  { value: "card", label: "کارتخوان" },
  { value: "card_to_card", label: "کارت به کارت" },
  { value: "bank_transfer", label: "حواله بانکی" },
  { value: "pos", label: "دستگاه POS" },
  { value: "online", label: "درگاه اینترنتی" },
  { value: "credit", label: "اعتباری" },
];

export default function SaleDetailPage() {
  const params = useParams<{ saleId: string }>();
  const router = useRouter();
  const saleId = Number(params.saleId);

  const [sale, setSale] = useState<Sale | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [returning, setReturning] = useState(false);

  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [paymentAccountId, setPaymentAccountId] = useState<number | "">("");
  const [paymentReference, setPaymentReference] = useState("");
  const [paymentSubmitting, setPaymentSubmitting] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const [paymentAccounts, setPaymentAccounts] = useState<PaymentAccount[]>([]);

  const loadSale = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const detail = await getSaleDetail(saleId);
      setSale(detail);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "دریافت اطلاعات فروش ناموفق بود.";
      setError(message);
      setSale(null);
    } finally {
      setLoading(false);
    }
  }, [saleId]);

  useEffect(() => {
    if (!Number.isNaN(saleId)) {
      void loadSale();
    }
  }, [saleId, loadSale]);

  useEffect(() => {
    void (async () => {
      try {
        const accounts = await getPaymentAccounts();
        setPaymentAccounts(accounts);
      } catch {
        setPaymentAccounts([]);
      }
    })();
  }, []);

  const handleReturn = async () => {
    if (!sale) return;

    const confirmed = window.confirm(
      "آیا از برگشت این فروش مطمئن هستید؟ موجودی انبار به‌طور خودکار برمی‌گردد و این فروش قابل ویرایش نخواهد بود.",
    );
    if (!confirmed) return;

    try {
      setReturning(true);
      const updated = await returnSale(saleId);
      setSale(updated);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "برگشت فروش ناموفق بود.";
      setError(message);
    } finally {
      setReturning(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "آیا از حذف این فروش مطمئن هستید؟ این عمل قابل بازگشت نیست و موجودی انبار برمی‌گردد.",
    );
    if (!confirmed) return;

    try {
      setDeleting(true);
      await deleteSale(saleId);
      router.push("/erp/sales");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "حذف فروش ناموفق بود.";
      setError(message);
      setDeleting(false);
    }
  };

  const openPaymentDialog = () => {
    if (!sale) return;
    setPaymentAmount(sale.remaining_amount);
    setPaymentMethod("cash");
    setPaymentAccountId(
      paymentAccounts.length > 0 ? paymentAccounts[0].payment_account_id : "",
    );
    setPaymentReference("");
    setPaymentError(null);
    setPaymentDialogOpen(true);
  };

  const closePaymentDialog = () => {
    if (paymentSubmitting) return;
    setPaymentDialogOpen(false);
  };

  const handleSubmitPayment = async () => {
    if (!sale) return;

    const amount = Number(paymentAmount);
    if (Number.isNaN(amount) || amount <= 0) {
      setPaymentError("مبلغ پرداخت باید بزرگ‌تر از صفر باشد.");
      return;
    }

    if (paymentAccountId === "") {
      setPaymentError("لطفاً حساب پرداخت را انتخاب کنید.");
      return;
    }

    try {
      setPaymentSubmitting(true);
      setPaymentError(null);

      const updated = await addSalePayment(saleId, {
        amount,
        method: paymentMethod,
        payment_account_id: Number(paymentAccountId),
        reference_no: paymentReference || null,
      });

      setSale(updated);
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
      const updated = await deleteSalePayment(saleId, paymentId);
      setSale(updated);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "حذف پرداخت ناموفق بود.";
      setError(message);
    }
  };

  if (Number.isNaN(saleId)) {
    return (
      <Alert severity="error" sx={{ borderRadius: 2 }}>
        شناسه فروش نامعتبر است.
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

  if (error || !sale) {
    return (
      <Alert
        severity="error"
        sx={{ borderRadius: 2 }}
        action={
          <Button color="inherit" size="small" onClick={() => void loadSale()}>
            تلاش مجدد
          </Button>
        }
      >
        {error ?? "دریافت اطلاعات فروش ناموفق بود."}
      </Alert>
    );
  }

  const isReturned = sale.status === "returned";
  const canAddPayment =
    !isReturned && Number(sale.remaining_amount) > 0;

  const totalCost = sale.items.reduce(
    (sum, item) => sum + Number(item.cost_amount || 0),
    0,
  );
  const totalProfit = sale.items.reduce(
    (sum, item) => sum + Number(item.profit_amount || 0),
    0,
  );

  return (
    <Box>
      <Button
        onClick={() => router.push("/erp/sales")}
        startIcon={<ArrowForwardRounded />}
        variant="text"
        sx={{ fontSize: 11, px: 0.5, color: "text.secondary" }}
      >
        بازگشت به فهرست فروش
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
            نانوا ERP / SALES / #{sale.sale_id}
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
            {sale.sale_number}
          </Typography>
          <Typography sx={{ mt: 0.4, fontSize: 12, color: "text.secondary" }}>
            {sale.customer_name ?? "مشتری رهگذر"} ·{" "}
            {formatDateTime(sale.sale_date)}
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
          <Chip
            label={
              STATUS_LABELS[sale.status]?.label ?? sale.status
            }
            sx={{
              fontSize: 11,
              fontWeight: 700,
              bgcolor:
                STATUS_LABELS[sale.status]?.bg ??
                "rgba(100,100,100,0.10)",
              color:
                STATUS_LABELS[sale.status]?.color ??
                "text.secondary",
            }}
          />

          <Chip
            label={
              PAYMENT_STATUS_LABELS[sale.payment_status]?.label ??
              sale.payment_status
            }
            sx={{
              fontSize: 11,
              fontWeight: 700,
              bgcolor:
                PAYMENT_STATUS_LABELS[sale.payment_status]?.bg ??
                "rgba(100,100,100,0.10)",
              color:
                PAYMENT_STATUS_LABELS[sale.payment_status]?.color ??
                "text.secondary",
            }}
          />

          {sale.is_credit && (
            <Chip
              label="فروش اعتباری"
              sx={{
                fontSize: 11,
                fontWeight: 700,
                bgcolor: "rgba(237, 108, 2, 0.10)",
                color: "warning.main",
              }}
            />
          )}

          {!isReturned && (
            <Button
              onClick={() => void handleReturn()}
              disabled={returning}
              variant="outlined"
              color="warning"
              startIcon={
                returning ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <AssignmentReturnRounded />
                )
              }
              sx={{ minHeight: 38, px: 1.5 }}
            >
              برگشت فروش
            </Button>
          )}

          {canAddPayment && (
            <Button
              onClick={openPaymentDialog}
              variant="contained"
              startIcon={<PaymentsRounded />}
              sx={{ minHeight: 38, px: 1.8 }}
            >
              ثبت پرداخت
            </Button>
          )}

          {!isReturned && (
            <Button
              onClick={() => router.push(`/erp/sales/${saleId}/edit`)}
              variant="outlined"
              startIcon={<EditRounded />}
              sx={{ minHeight: 38, px: 1.5 }}
            >
              ویرایش
            </Button>
          )}

          {!isReturned && (
            <Button
              onClick={() => void handleDelete()}
              disabled={deleting}
              variant="outlined"
              color="error"
              startIcon={
                deleting ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <DeleteOutlineRounded />
                )
              }
              sx={{ minHeight: 38, px: 1.5 }}
            >
              حذف
            </Button>
          )}
        </Box>
      </Box>

      {isReturned && (
        <Alert severity="warning" sx={{ mt: 2, borderRadius: 2 }}>
          این فروش برگشت داده شده است. موجودی انبار بازگشته و این
          فروش قابل ویرایش نیست.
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
          { label: "جمع جزء", value: sale.subtotal },
          { label: "تخفیف", value: sale.discount },
          { label: "مبلغ کل", value: sale.total_amount },
          { label: "پرداخت‌شده", value: sale.paid_amount },
          { label: "مانده", value: sale.remaining_amount },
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
              sx={{ fontSize: 10, color: "text.secondary", fontWeight: 700 }}
            >
              {kpi.label}
            </Typography>
            <Typography sx={{ mt: 0.6, fontSize: 15, fontWeight: 800 }}>
              {formatCurrency(kpi.value)}
            </Typography>
          </Paper>
        ))}
      </Box>

      <Box
        sx={{
          mt: 1.5,
          display: "flex",
          gap: 1.5,
          flexWrap: "wrap",
        }}
      >
        <Paper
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
            sx={{ fontSize: 10, color: "text.secondary", fontWeight: 700 }}
          >
            بهای تمام‌شده
          </Typography>
          <Typography sx={{ mt: 0.6, fontSize: 15, fontWeight: 800 }}>
            {formatCurrency(totalCost)}
          </Typography>
        </Paper>

        <Paper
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
            sx={{ fontSize: 10, color: "text.secondary", fontWeight: 700 }}
          >
            سود
          </Typography>
          <Typography
            sx={{
              mt: 0.6,
              fontSize: 15,
              fontWeight: 800,
              color:
                totalProfit >= 0 ? "success.main" : "error.main",
            }}
          >
            {formatCurrency(totalProfit)}
          </Typography>
        </Paper>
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
          اقلام فروش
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
                  قیمت واحد
                </TableCell>
                <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                  تخفیف
                </TableCell>
                <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                  جمع
                </TableCell>
                <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                  بهای تمام‌شده
                </TableCell>
                <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                  سود
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sale.items.map((item) => {
                const profit = Number(item.profit_amount || 0);

                return (
                  <TableRow key={item.sale_item_id}>
                    <TableCell sx={{ fontSize: 11 }}>
                      {item.product_name ?? "—"}
                    </TableCell>
                    <TableCell sx={{ fontSize: 11 }}>
                      {item.quantity} {item.unit_name ?? ""}
                    </TableCell>
                    <TableCell sx={{ fontSize: 11 }}>
                      {formatCurrency(item.unit_price)}
                    </TableCell>
                    <TableCell sx={{ fontSize: 11 }}>
                      {formatCurrency(item.discount)}
                    </TableCell>
                    <TableCell sx={{ fontSize: 11, fontWeight: 700 }}>
                      {formatCurrency(item.line_total)}
                    </TableCell>
                    <TableCell sx={{ fontSize: 11, color: "text.secondary" }}>
                      {formatCurrency(item.cost_amount)}
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 11,
                        fontWeight: 700,
                        color:
                          profit >= 0
                            ? "success.main"
                            : "error.main",
                      }}
                    >
                      {formatCurrency(item.profit_amount)}
                    </TableCell>
                  </TableRow>
                );
              })}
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

        {sale.payments.length === 0 ? (
          <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
            پرداختی ثبت نشده است.
          </Typography>
        ) : (
          sale.payments.map((payment) => (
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
              <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                <Typography sx={{ fontSize: 11 }}>
                  {PAYMENT_METHODS.find((m) => m.value === payment.method)
                    ?.label ?? payment.method}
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
                <Typography sx={{ fontSize: 12, fontWeight: 700 }}>
                  {formatCurrency(payment.amount)}
                </Typography>
                {!isReturned && (
                  <Tooltip title="حذف پرداخت">
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() =>
                        void handleDeletePayment(payment.payment_id)
                      }
                    >
                      <DeleteOutlineRounded fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
            </Box>
          ))
        )}
      </Paper>

      {sale.notes && (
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
          <Typography sx={{ fontSize: 12 }}>{sale.notes}</Typography>
        </Paper>
      )}

      <Dialog
        open={paymentDialogOpen}
        onClose={closePaymentDialog}
        fullWidth
        maxWidth="xs"
        dir="rtl"
      >
        <DialogTitle sx={{ fontSize: 14, fontWeight: 800, textAlign: "right" }}>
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
              helperText={`مانده: ${formatCurrency(sale.remaining_amount)}`}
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
            <FormControl size="small" fullWidth>
              <InputLabel id="pa-label">حساب پرداخت</InputLabel>
              <Select
                labelId="pa-label"
                label="حساب پرداخت"
                value={paymentAccountId === "" ? "" : String(paymentAccountId)}
                onChange={(e) =>
                  setPaymentAccountId(
                    e.target.value === "" ? "" : Number(e.target.value),
                  )
                }
              >
                {paymentAccounts.length === 0 && (
                  <MenuItem value="" disabled>
                    حسابی ثبت نشده است
                  </MenuItem>
                )}
                {paymentAccounts.map((pa) => (
                  <MenuItem
                    key={pa.payment_account_id}
                    value={String(pa.payment_account_id)}
                  >
                    {pa.account_name}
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