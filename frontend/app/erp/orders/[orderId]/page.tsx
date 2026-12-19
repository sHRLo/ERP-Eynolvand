"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowForwardRounded,
  DeleteOutlineRounded,
  EditRounded,
  SwapHorizRounded,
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
  deleteSalesOrder,
  getSalesOrderDetail,
} from "../../../../src/services/salesOrders";
import type { SalesOrder } from "../../../../src/types/salesOrder";

function formatCurrency(value: string | number): string {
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

const CHANNEL_LABELS: Record<string, string> = {
  phone: "تلفنی",
  pos: "حضوری",
  instagram: "اینستاگرام",
  whatsapp: "واتساپ",
  rubika: "روبیکا",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "در انتظار",
  completed: "تکمیل‌شده",
};

export default function OrderDetailPage() {
  const params = useParams<{ orderId: string }>();
  const router = useRouter();
  const orderId = Number(params.orderId);

  const [order, setOrder] = useState<SalesOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadOrder = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const detail = await getSalesOrderDetail(orderId);
      setOrder(detail);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "دریافت اطلاعات سفارش ناموفق بود.";
      setError(message);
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

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "آیا از حذف این سفارش مطمئن هستید؟",
    );
    if (!confirmed) return;

    try {
      setDeleting(true);
      await deleteSalesOrder(orderId);
      router.push("/erp/orders");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "حذف سفارش ناموفق بود.";
      setError(message);
      setDeleting(false);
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
        {error ?? "دریافت اطلاعات سفارش ناموفق بود."}
      </Alert>
    );
  }

  return (
    <Box>
      <Button
        onClick={() => router.push("/erp/orders")}
        startIcon={<ArrowForwardRounded />}
        variant="text"
        sx={{ fontSize: 11, px: 0.5, color: "text.secondary" }}
      >
        بازگشت به فهرست سفارش‌ها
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
            نانوا ERP / ORDERS / #{order.sales_order_id}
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
            {order.customer_name ?? "مشتری رهگذر"} ·{" "}
            {CHANNEL_LABELS[order.channel] ?? order.channel} ·{" "}
            {formatDateTime(order.order_date)}
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
          <Chip
            label={STATUS_LABELS[order.status] ?? order.status}
            sx={{ fontSize: 11, fontWeight: 700 }}
          />

          {!order.has_sale ? (
            <Button
              onClick={() =>
                router.push(
                  `/erp/sales/new?from_order=${order.sales_order_id}`,
                )
              }
              variant="contained"
              startIcon={<SwapHorizRounded />}
              sx={{ minHeight: 38, px: 1.5 }}
            >
              تبدیل به فروش
            </Button>
          ) : (
            <Chip
              label="فروش دارد"
              sx={{
                fontSize: 11,
                fontWeight: 700,
                bgcolor: "rgba(46, 125, 50, 0.10)",
                color: "success.main",
              }}
            />
          )}

          <Button
            onClick={() => router.push(`/erp/orders/${orderId}/edit`)}
            variant="outlined"
            startIcon={<EditRounded />}
            sx={{ minHeight: 38, px: 1.5 }}
          >
            ویرایش
          </Button>

          <Button
            onClick={() => void handleDelete()}
            disabled={deleting || order.has_sale}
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
        </Box>
      </Box>

      <Box sx={{ mt: 2.5, display: "flex", gap: 1.5, flexWrap: "wrap" }}>
        {[
          { label: "جمع جزء", value: order.subtotal },
          { label: "تخفیف", value: order.discount },
          { label: "مبلغ کل", value: order.total_amount },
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
            <Typography sx={{ fontSize: 10, color: "text.secondary", fontWeight: 700 }}>
              {kpi.label}
            </Typography>
            <Typography sx={{ mt: 0.6, fontSize: 15, fontWeight: 800 }}>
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
          اقلام سفارش
        </Typography>
        <Divider />
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>کالا</TableCell>
                <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>تعداد</TableCell>
                <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>قیمت واحد</TableCell>
                <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>جمع</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {order.items.map((item) => (
                <TableRow key={item.sales_order_item_id}>
                  <TableCell sx={{ fontSize: 11 }}>{item.product_name}</TableCell>
                  <TableCell sx={{ fontSize: 11 }}>
                    {item.quantity} {item.unit_name}
                  </TableCell>
                  <TableCell sx={{ fontSize: 11 }}>
                    {formatCurrency(item.unit_price)}
                  </TableCell>
                  <TableCell sx={{ fontSize: 11, fontWeight: 700 }}>
                    {formatCurrency(item.line_total)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}
