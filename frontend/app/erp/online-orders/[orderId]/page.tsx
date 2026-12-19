"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowForwardRounded,
  CancelRounded,
  CheckCircleRounded,
  LocalShippingRounded,
  RefreshRounded,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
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
  getOnlineOrder,
  updateOnlineOrderStatus,
} from "../../../../src/services/orders";
import type { Order, OrderStatus } from "../../../../src/types/order";

function formatCurrency(value: string | number): string {
  const n = Number(value);
  if (Number.isNaN(n)) return "—";
  return `${n.toLocaleString("fa-IR")} ریال`;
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

const STATUS_LABELS: Record<
  OrderStatus,
  { label: string; bg: string; color: string }
> = {
  pending: {
    label: "در انتظار بررسی",
    bg: "rgba(237, 108, 2, 0.10)",
    color: "warning.main",
  },
  confirmed: {
    label: "تأییدشده",
    bg: "rgba(25, 118, 210, 0.10)",
    color: "info.main",
  },
  shipped: {
    label: "ارسال‌شده",
    bg: "rgba(106, 27, 154, 0.10)",
    color: "secondary.main",
  },
  delivered: {
    label: "تحویل‌شده",
    bg: "rgba(46, 125, 50, 0.10)",
    color: "success.main",
  },
  cancelled: {
    label: "لغوشده",
    bg: "rgba(211, 47, 47, 0.10)",
    color: "error.main",
  },
};

export default function OnlineOrderDetailPage() {
  const params = useParams<{ orderId: string }>();
  const router = useRouter();
  const orderId = Number(params.orderId);

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const loadOrder = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getOnlineOrder(orderId);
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

  const handleChangeStatus = async (newStatus: OrderStatus) => {
    if (newStatus === "confirmed") {
      const confirmed = window.confirm(
        "با تأیید این سفارش، فاکتور فروش ساخته می‌شود و موجودی انبار کم می‌شود. ادامه می‌دهید؟",
      );
      if (!confirmed) return;
    }

    if (newStatus === "cancelled") {
      const confirmed = window.confirm(
        "آیا از لغو این سفارش مطمئن هستید؟",
      );
      if (!confirmed) return;
    }

    try {
      setActionLoading(true);
      setError(null);
      const updated = await updateOnlineOrderStatus(orderId, {
        status: newStatus,
      });
      setOrder(updated);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تغییر وضعیت ناموفق بود.",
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

  const statusStyle = STATUS_LABELS[order.status] ?? STATUS_LABELS.pending;

  return (
    <Box>
      <Button
        onClick={() => router.push("/erp/online-orders")}
        startIcon={<ArrowForwardRounded />}
        variant="text"
        sx={{ fontSize: 11, px: 0.5, color: "text.secondary" }}
      >
        بازگشت به سفارش‌های آنلاین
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
            نانوا ERP / ONLINE ORDERS / #{order.order_id}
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
            {order.order_number}
          </Typography>
          <Typography sx={{ mt: 0.4, fontSize: 12, color: "text.secondary" }}>
            {order.customer_name ?? "—"} · {order.customer_mobile ?? "—"}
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

          {order.status === "pending" && (
            <Button
              onClick={() => void handleChangeStatus("confirmed")}
              disabled={actionLoading}
              variant="contained"
              color="info"
              startIcon={<CheckCircleRounded />}
              sx={{ minHeight: 38, px: 1.5 }}
            >
              تأیید سفارش
            </Button>
          )}

          {order.status === "confirmed" && (
            <Button
              onClick={() => void handleChangeStatus("shipped")}
              disabled={actionLoading}
              variant="contained"
              color="secondary"
              startIcon={<LocalShippingRounded />}
              sx={{ minHeight: 38, px: 1.5 }}
            >
              ارسال شد
            </Button>
          )}

          {order.status === "shipped" && (
            <Button
              onClick={() => void handleChangeStatus("delivered")}
              disabled={actionLoading}
              variant="contained"
              color="success"
              startIcon={<CheckCircleRounded />}
              sx={{ minHeight: 38, px: 1.5 }}
            >
              تحویل داده شد
            </Button>
          )}

          {(order.status === "pending" || order.status === "confirmed") && (
            <Button
              onClick={() => void handleChangeStatus("cancelled")}
              disabled={actionLoading}
              variant="outlined"
              color="error"
              startIcon={<CancelRounded />}
              sx={{ minHeight: 38, px: 1.5 }}
            >
              لغو سفارش
            </Button>
          )}
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      <Box
        sx={{
          mt: 2.5,
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
          gap: 2,
        }}
      >
        <Paper
          elevation={0}
          sx={{
            p: 2,
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
          }}
        >
          <Typography sx={{ fontSize: 12, fontWeight: 800, mb: 1.5 }}>
            اطلاعات مشتری
          </Typography>
          <Typography sx={{ fontSize: 12, mb: 0.5 }}>
            نام: {order.customer_name ?? "—"}
          </Typography>
          <Typography sx={{ fontSize: 12, mb: 0.5, direction: "ltr" }}>
            موبایل: {order.customer_mobile ?? "—"}
          </Typography>
          <Typography sx={{ fontSize: 12, color: "text.secondary", mt: 1 }}>
            تاریخ ثبت: {formatDateTime(order.created_at)}
          </Typography>
        </Paper>

        <Paper
          elevation={0}
          sx={{
            p: 2,
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
          }}
        >
          <Typography sx={{ fontSize: 12, fontWeight: 800, mb: 1.5 }}>
            آدرس ارسال
          </Typography>
          <Typography sx={{ fontSize: 12, mb: 0.5 }}>
            {order.shipping_name}
          </Typography>
          <Typography sx={{ fontSize: 12, mb: 0.5, direction: "ltr" }}>
            {order.shipping_mobile}
          </Typography>
          <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
            {[order.shipping_province, order.shipping_city]
              .filter(Boolean)
              .join(" · ")}
          </Typography>
          <Typography sx={{ fontSize: 12, mt: 1 }}>
            {order.shipping_address}
          </Typography>
          {order.shipping_postal_code && (
            <Typography sx={{ fontSize: 11, color: "text.secondary", mt: 0.5 }}>
              کد پستی: {order.shipping_postal_code}
            </Typography>
          )}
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
          اقلام سفارش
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
                  sx={{ fontSize: 10, fontWeight: 700, textAlign: "center" }}
                >
                  تعداد
                </TableCell>
                <TableCell
                  sx={{ fontSize: 10, fontWeight: 700, textAlign: "left" }}
                >
                  قیمت واحد
                </TableCell>
                <TableCell
                  sx={{ fontSize: 10, fontWeight: 700, textAlign: "left" }}
                >
                  جمع
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {order.items.map((item) => (
                <TableRow key={item.order_item_id}>
                  <TableCell sx={{ fontSize: 12, fontWeight: 700 }}>
                    {item.product_name}
                  </TableCell>
                  <TableCell sx={{ fontSize: 11, textAlign: "center" }}>
                    {Number(item.quantity).toLocaleString("fa-IR")}{" "}
                    {item.unit_name}
                  </TableCell>
                  <TableCell sx={{ fontSize: 11, textAlign: "left" }}>
                    {formatCurrency(item.unit_price)}
                  </TableCell>
                  <TableCell
                    sx={{ fontSize: 11.5, textAlign: "left", fontWeight: 700 }}
                  >
                    {formatCurrency(item.line_total)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Box
        sx={{
          mt: 2,
          display: "flex",
          gap: 1.5,
          flexWrap: "wrap",
          justifyContent: "flex-end",
        }}
      >
        <Paper
          elevation={0}
          sx={{
            p: 1.5,
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
            minWidth: 160,
          }}
        >
          <Typography sx={{ fontSize: 10, color: "text.secondary", fontWeight: 700 }}>
            جمع جزء
          </Typography>
          <Typography sx={{ mt: 0.5, fontSize: 13, fontWeight: 800 }}>
            {formatCurrency(order.subtotal)}
          </Typography>
        </Paper>
        <Paper
          elevation={0}
          sx={{
            p: 1.5,
            border: "1px solid",
            borderColor: "success.main",
            borderRadius: 2,
            minWidth: 160,
            bgcolor: "rgba(46, 125, 50, 0.04)",
          }}
        >
          <Typography sx={{ fontSize: 10, color: "text.secondary", fontWeight: 700 }}>
            مبلغ کل
          </Typography>
          <Typography sx={{ mt: 0.5, fontSize: 15, fontWeight: 900, color: "success.main" }}>
            {formatCurrency(order.total_amount)}
          </Typography>
        </Paper>
      </Box>

      {order.notes && (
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
          <Typography sx={{ fontSize: 12, whiteSpace: "pre-line" }}>
            {order.notes}
          </Typography>
        </Paper>
      )}
    </Box>
  );
}