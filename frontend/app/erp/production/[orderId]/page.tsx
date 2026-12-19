"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowForwardRounded,
  CheckCircleRounded,
  CancelRounded,
  PlayArrowRounded,
  ThumbUpRounded,
  RefreshRounded,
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
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import {
  approveProductionOrder,
  cancelProductionOrder,
  completeProductionOrder,
  getProductionOrder,
  startProductionOrder,
} from "../../../../src/services/production";
import LtrTextField from "../../../../src/components/LtrTextField";
import type {
  ProductionOrder,
  ProductionStatus,
} from "../../../../src/types/production";

const STATUS_LABELS: Record<
  ProductionStatus,
  { label: string; bg: string; color: string }
> = {
  draft: {
    label: "پیش‌نویس",
    bg: "rgba(100, 100, 100, 0.10)",
    color: "text.secondary",
  },
  approved: {
    label: "تأییدشده",
    bg: "rgba(25, 118, 210, 0.10)",
    color: "info.main",
  },
  in_progress: {
    label: "در حال تولید",
    bg: "rgba(237, 108, 2, 0.10)",
    color: "warning.main",
  },
  completed: {
    label: "تکمیل‌شده",
    bg: "rgba(46, 125, 50, 0.10)",
    color: "success.main",
  },
  cancelled: {
    label: "لغوشده",
    bg: "rgba(211, 47, 47, 0.10)",
    color: "error.main",
  },
};

function formatNumber(value: string | number): string {
  const n = Number(value);
  if (Number.isNaN(n)) return "—";
  return n.toLocaleString("fa-IR", {
    maximumFractionDigits: 3,
  });
}

function formatDateTime(value: string | null): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ProductionOrderPage() {
  const params = useParams<{ orderId: string }>();
  const router = useRouter();
  const orderId = Number(params.orderId);

  const [order, setOrder] = useState<ProductionOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const [completeDialogOpen, setCompleteDialogOpen] = useState(false);
  const [actualQty, setActualQty] = useState("");
  const [completeError, setCompleteError] = useState<string | null>(null);

  const loadOrder = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getProductionOrder(orderId);
      setOrder(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "دریافت اطلاعات سفارش ناموفق بود.",
      );
      setOrder(null);
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    if (!Number.isNaN(orderId)) {
      void loadOrder();
    }
  }, [orderId, loadOrder]);

  const handleApprove = async () => {
    try {
      setActionLoading(true);
      await approveProductionOrder(orderId);
      await loadOrder();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "تأیید ناموفق بود.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleStart = async () => {
    try {
      setActionLoading(true);
      await startProductionOrder(orderId);
      await loadOrder();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "شروع ناموفق بود.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm("آیا از لغو این سفارش مطمئن هستید؟")) return;
    try {
      setActionLoading(true);
      await cancelProductionOrder(orderId);
      await loadOrder();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "لغو ناموفق بود.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const openCompleteDialog = () => {
    if (!order) return;
    setActualQty(order.planned_quantity);
    setCompleteError(null);
    setCompleteDialogOpen(true);
  };

  const handleComplete = async () => {
    if (!order) return;
    const qty = Number(actualQty);
    if (Number.isNaN(qty) || qty <= 0) {
      setCompleteError("مقدار باید بزرگ‌تر از صفر باشد.");
      return;
    }
    try {
      setActionLoading(true);
      setCompleteError(null);
      await completeProductionOrder(orderId, {
        actual_quantity: qty,
      });
      setCompleteDialogOpen(false);
      await loadOrder();
    } catch (err) {
      setCompleteError(
        err instanceof Error ? err.message : "تکمیل ناموفق بود.",
      );
    } finally {
      setActionLoading(false);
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

  if (error || !order) {
    return (
      <Alert
        severity="error"
        sx={{ borderRadius: 2 }}
        action={
          <Button color="inherit" size="small" onClick={() => void loadOrder()}>
            تلاش مجدد
          </Button>
        }
      >
        {error ?? "سفارش یافت نشد."}
      </Alert>
    );
  }

  const statusStyle = STATUS_LABELS[order.status] ?? STATUS_LABELS.draft;

  return (
    <Box>
      <Button
        onClick={() => router.push("/erp/production")}
        startIcon={<ArrowForwardRounded />}
        variant="text"
        sx={{ fontSize: 11, px: 0.5, color: "text.secondary" }}
      >
        بازگشت به فهرست تولید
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
            نانوا ERP / PRODUCTION / #{order.production_order_id}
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
            {order.production_number ?? "—"}
          </Typography>
          <Typography
            sx={{ mt: 0.4, fontSize: 12, color: "text.secondary" }}
          >
            {order.product_name} · {order.warehouse_name}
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
            label={statusStyle.label}
            sx={{
              fontSize: 11,
              fontWeight: 700,
              bgcolor: statusStyle.bg,
              color: statusStyle.color,
            }}
          />

          <Button
            onClick={() => void loadOrder()}
            variant="outlined"
            startIcon={<RefreshRounded />}
            sx={{ minHeight: 38, px: 1.5 }}
          >
            بروزرسانی
          </Button>

          {order.status === "draft" && (
            <Button
              onClick={() => void handleApprove()}
              disabled={actionLoading}
              variant="contained"
              color="info"
              startIcon={<ThumbUpRounded />}
              sx={{ minHeight: 38, px: 1.5 }}
            >
              تأیید
            </Button>
          )}

          {order.status === "approved" && (
            <Button
              onClick={() => void handleStart()}
              disabled={actionLoading}
              variant="contained"
              color="warning"
              startIcon={<PlayArrowRounded />}
              sx={{ minHeight: 38, px: 1.5 }}
            >
              شروع تولید
            </Button>
          )}

          {order.status === "in_progress" && (
            <Button
              onClick={openCompleteDialog}
              disabled={actionLoading}
              variant="contained"
              color="success"
              startIcon={<CheckCircleRounded />}
              sx={{ minHeight: 38, px: 1.5 }}
            >
              تکمیل
            </Button>
          )}

          {(order.status === "draft" ||
            order.status === "approved" ||
            order.status === "in_progress") && (
            <Button
              onClick={() => void handleCancel()}
              disabled={actionLoading}
              variant="outlined"
              color="error"
              startIcon={<CancelRounded />}
              sx={{ minHeight: 38, px: 1.5 }}
            >
              لغو
            </Button>
          )}
        </Box>
      </Box>

      <Box sx={{ mt: 2.5, display: "flex", gap: 1.5, flexWrap: "wrap" }}>
        {[
          {
            label: "مقدار برنامه‌ریزی",
            value: `${formatNumber(order.planned_quantity)} ${order.production_unit_name ?? ""}`,
          },
          {
            label: "مقدار واقعی",
            value: `${formatNumber(order.actual_quantity)} ${order.production_unit_name ?? ""}`,
          },
          { label: "تاریخ برنامه شروع", value: formatDateTime(order.planned_start) },
          { label: "تاریخ برنامه پایان", value: formatDateTime(order.planned_end) },
          { label: "شروع واقعی", value: formatDateTime(order.actual_start) },
          { label: "پایان واقعی", value: formatDateTime(order.actual_end) },
        ].map((kpi) => (
          <Paper
            key={kpi.label}
            elevation={0}
            sx={{
              p: 1.8,
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2,
              minWidth: 160,
              flex: "1 1 160px",
            }}
          >
            <Typography
              sx={{ fontSize: 10, color: "text.secondary", fontWeight: 700 }}
            >
              {kpi.label}
            </Typography>
            <Typography sx={{ mt: 0.6, fontSize: 13, fontWeight: 800 }}>
              {kpi.value}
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
          مواد اولیه
        </Typography>
        <Divider />
        {order.materials.length === 0 ? (
          <Typography
            sx={{
              fontSize: 12,
              color: "text.secondary",
              textAlign: "center",
              py: 4,
            }}
          >
            ماده اولیه‌ای ثبت نشده است.
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    ماده اولیه
                  </TableCell>
                  <TableCell
                    sx={{ fontSize: 10, fontWeight: 700, textAlign: "right" }}
                  >
                    برنامه‌ریزی
                  </TableCell>
                  <TableCell
                    sx={{ fontSize: 10, fontWeight: 700, textAlign: "right" }}
                  >
                    واقعی
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {order.materials.map((m) => (
                  <TableRow key={m.production_material_id}>
                    <TableCell sx={{ fontSize: 11, fontWeight: 700 }}>
                      {m.product_name ?? "—"}
                    </TableCell>
                    <TableCell
                      sx={{ fontSize: 11, textAlign: "right" }}
                    >
                      {formatNumber(m.planned_quantity)}{" "}
                      {m.unit_name ?? ""}
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 11,
                        textAlign: "right",
                        color: "text.secondary",
                      }}
                    >
                      {formatNumber(m.actual_quantity)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {order.outputs.length > 0 && (
        <Paper
          elevation={0}
          sx={{
            mt: 2,
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
            overflow: "hidden",
          }}
        >
          <Typography sx={{ p: 1.5, fontSize: 12, fontWeight: 800 }}>
            محصولات تولیدشده
          </Typography>
          <Divider />
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    محصول
                  </TableCell>
                  <TableCell
                    sx={{ fontSize: 10, fontWeight: 700, textAlign: "right" }}
                  >
                    مقدار
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {order.outputs.map((o) => (
                  <TableRow key={o.production_output_id}>
                    <TableCell sx={{ fontSize: 11, fontWeight: 700 }}>
                      {o.product_name ?? "—"}
                    </TableCell>
                    <TableCell
                      sx={{ fontSize: 11, textAlign: "right" }}
                    >
                      {formatNumber(o.quantity)} {o.unit_name ?? ""}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {order.wastes.length > 0 && (
        <Paper
          elevation={0}
          sx={{
            mt: 2,
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
            overflow: "hidden",
          }}
        >
          <Typography sx={{ p: 1.5, fontSize: 12, fontWeight: 800 }}>
            ضایعات
          </Typography>
          <Divider />
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    محصول
                  </TableCell>
                  <TableCell
                    sx={{ fontSize: 10, fontWeight: 700, textAlign: "right" }}
                  >
                    مقدار
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    دلیل
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {order.wastes.map((w) => (
                  <TableRow key={w.production_waste_id}>
                    <TableCell sx={{ fontSize: 11, fontWeight: 700 }}>
                      {w.product_name ?? "—"}
                    </TableCell>
                    <TableCell
                      sx={{ fontSize: 11, textAlign: "right" }}
                    >
                      {formatNumber(w.quantity)} {w.unit_name ?? ""}
                    </TableCell>
                    <TableCell sx={{ fontSize: 11, color: "text.secondary" }}>
                      {w.reason ?? "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      <Dialog
        open={completeDialogOpen}
        onClose={() => !actionLoading && setCompleteDialogOpen(false)}
        fullWidth
        maxWidth="xs"
        dir="rtl"
      >
        <DialogTitle sx={{ fontSize: 14, fontWeight: 800, textAlign: "right" }}>
          تکمیل تولید
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 1 }}>
            <LtrTextField
              label="مقدار واقعی تولید *"
              size="small"
              value={actualQty}
              onChange={(e) => setActualQty(e.target.value)}
              fullWidth
            />
            <Typography
              sx={{ mt: 1, fontSize: 10.5, color: "text.secondary" }}
            >
              مقدار برنامه‌ریزی:{" "}
              {formatNumber(order.planned_quantity)}{" "}
              {order.production_unit_name ?? ""}
            </Typography>
            {completeError && (
              <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>
                {completeError}
              </Alert>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() => setCompleteDialogOpen(false)}
            disabled={actionLoading}
          >
            انصراف
          </Button>
          <Button
            variant="contained"
            color="success"
            onClick={() => void handleComplete()}
            disabled={actionLoading}
            startIcon={
              actionLoading ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <CheckCircleRounded />
              )
            }
          >
            تکمیل و ثبت
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}