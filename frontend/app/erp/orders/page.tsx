"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AddRounded, RefreshRounded } from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { getSalesOrders } from "../../../src/services/salesOrders";
import type { SalesOrderListItem } from "../../../src/types/salesOrder";

function formatCurrency(value: string | number): string {
  const numeric = Number(value);
  if (Number.isNaN(numeric)) return "—";
  return `${numeric.toLocaleString("fa-IR")} ریال`;
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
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

export default function OrdersPage() {
  const router = useRouter();

  const [orders, setOrders] = useState<SalesOrderListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getSalesOrders({ skip: 0, limit: 200 });
      setOrders(response.items);
      setTotal(response.total);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "دریافت فهرست سفارش‌ها ناموفق بود.";
      setError(message);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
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
            نانوا ERP / ORDERS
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
            سفارش‌ها
          </Typography>
          <Typography
            sx={{ mt: 0.6, fontSize: 12, color: "text.secondary" }}
          >
            سفارش‌های ثبت‌شده مشتریان پیش از فروش نهایی
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            onClick={() => void loadOrders()}
            variant="text"
            startIcon={<RefreshRounded />}
            sx={{ minHeight: 44 }}
          >
            بروزرسانی
          </Button>
          <Button
            variant="contained"
            startIcon={<AddRounded />}
            onClick={() => router.push("/erp/orders/new")}
            sx={{ minHeight: 44, px: 2.2 }}
          >
            سفارش جدید
          </Button>
        </Box>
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
        {loading ? (
          <Box sx={{ py: 6, display: "grid", placeItems: "center" }}>
            <CircularProgress size={26} color="secondary" />
          </Box>
        ) : error ? (
          <Alert severity="error" sx={{ m: 2, borderRadius: 2 }}>
            {error}
          </Alert>
        ) : orders.length === 0 ? (
          <Typography
            sx={{
              fontSize: 12,
              color: "text.secondary",
              textAlign: "center",
              py: 5,
            }}
          >
            سفارشی ثبت نشده است.
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    شماره سفارش
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    مشتری
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    کانال
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    تاریخ
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    مبلغ کل
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    وضعیت
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    فروش
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {orders.map((order) => (
                  <TableRow
                    key={order.sales_order_id}
                    hover
                    onClick={() =>
                      router.push(`/erp/orders/${order.sales_order_id}`)
                    }
                    sx={{
                      cursor: "pointer",
                      "&:last-child td": { borderBottom: 0 },
                    }}
                  >
                    <TableCell
                      sx={{
                        fontSize: 11,
                        direction: "ltr",
                        textAlign: "right",
                      }}
                    >
                      {order.order_number}
                    </TableCell>
                    <TableCell sx={{ fontSize: 12 }}>
                      {order.customer_name ?? "مشتری رهگذر"}
                    </TableCell>
                    <TableCell
                      sx={{ fontSize: 11, color: "text.secondary" }}
                    >
                      {CHANNEL_LABELS[order.channel] ?? order.channel}
                    </TableCell>
                    <TableCell
                      sx={{ fontSize: 11, color: "text.secondary" }}
                    >
                      {formatDate(order.order_date)}
                    </TableCell>
                    <TableCell sx={{ fontSize: 12, fontWeight: 700 }}>
                      {formatCurrency(order.total_amount)}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={
                          STATUS_LABELS[order.status] ?? order.status
                        }
                        size="small"
                        sx={{ fontSize: 9.5, height: 20 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={order.has_sale ? "دارد" : "ندارد"}
                        size="small"
                        sx={{
                          fontSize: 9.5,
                          height: 20,
                          bgcolor: order.has_sale
                            ? "rgba(46, 125, 50, 0.10)"
                            : "rgba(211, 47, 47, 0.10)",
                          color: order.has_sale
                            ? "success.main"
                            : "error.main",
                        }}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      <Typography sx={{ mt: 1.5, fontSize: 11, color: "text.secondary" }}>
        {total.toLocaleString("fa-IR")} سفارش
      </Typography>
    </Box>
  );
}
