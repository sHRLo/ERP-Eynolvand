"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  RefreshRounded,
  SearchRounded,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  InputAdornment,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { getOnlineOrders } from "../../../src/services/orders";
import type {
  OrderListItem,
  OrderStatus,
} from "../../../src/types/order";

function formatCurrency(value: string | number): string {
  const n = Number(value);
  if (Number.isNaN(n)) return "—";
  return `${n.toLocaleString("fa-IR")} ریال`;
}

function formatDateTime(value: string): string {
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

export default function OnlineOrdersPage() {
  const router = useRouter();

  const [orders, setOrders] = useState<OrderListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getOnlineOrders({
        search: search.trim() || undefined,
        status: statusFilter || undefined,
        skip: 0,
        limit: 200,
      });
      setOrders(res.items);
      setTotal(res.total);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "دریافت فهرست سفارش‌ها ناموفق بود.",
      );
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void loadOrders();
  };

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
            نانوا ERP / ONLINE ORDERS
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
            سفارش‌های آنلاین
          </Typography>
          <Typography
            sx={{ mt: 0.6, fontSize: 12, color: "text.secondary" }}
          >
            سفارش‌های ثبت‌شده از فروشگاه
          </Typography>
        </Box>

        <Button
          onClick={() => void loadOrders()}
          variant="text"
          startIcon={<RefreshRounded />}
          sx={{ minHeight: 44 }}
        >
          بروزرسانی
        </Button>
      </Box>

      <Paper
        elevation={0}
        sx={{
          mt: 2.5,
          p: 1.5,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
        }}
      >
        <Box
          component="form"
          onSubmit={handleSearchSubmit}
          sx={{
            display: "flex",
            gap: 1.2,
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <TextField
            placeholder="جستجو بر اساس شماره سفارش..."
            size="small"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ flex: "1 1 300px", minWidth: 240 }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRounded fontSize="small" />
                  </InputAdornment>
                ),
              },
            }}
          />
          <TextField
            select
            size="small"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            sx={{ minWidth: 160 }}
          >
            <MenuItem value="">همه وضعیت‌ها</MenuItem>
            <MenuItem value="pending">در انتظار بررسی</MenuItem>
            <MenuItem value="confirmed">تأییدشده</MenuItem>
            <MenuItem value="shipped">ارسال‌شده</MenuItem>
            <MenuItem value="delivered">تحویل‌شده</MenuItem>
            <MenuItem value="cancelled">لغوشده</MenuItem>
          </TextField>
          <Button type="submit" variant="outlined" sx={{ minHeight: 40 }}>
            جستجو
          </Button>
        </Box>
      </Paper>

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
                    شماره
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    مشتری
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    موبایل
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    شهر
                  </TableCell>
                  <TableCell
                    sx={{
                      fontSize: 10,
                      fontWeight: 700,
                      textAlign: "left",
                    }}
                  >
                    مبلغ
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    تاریخ
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    وضعیت
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {orders.map((order) => {
                  const style =
                    STATUS_LABELS[order.status] ?? STATUS_LABELS.pending;
                  return (
                    <TableRow
                      key={order.order_id}
                      hover
                      onClick={() =>
                        router.push(
                          `/erp/online-orders/${order.order_id}`,
                        )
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
                          fontWeight: 700,
                        }}
                      >
                        {order.order_number}
                      </TableCell>
                      <TableCell sx={{ fontSize: 12 }}>
                        {order.customer_name ?? "—"}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 11,
                          direction: "ltr",
                          textAlign: "right",
                        }}
                      >
                        {order.customer_mobile ?? "—"}
                      </TableCell>
                      <TableCell sx={{ fontSize: 11 }}>
                        {order.shipping_city ?? "—"}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 11.5,
                          textAlign: "left",
                          fontWeight: 700,
                        }}
                      >
                        {formatCurrency(order.total_amount)}
                      </TableCell>
                      <TableCell
                        sx={{ fontSize: 10.5, color: "text.secondary" }}
                      >
                        {formatDateTime(order.created_at)}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={style.label}
                          size="small"
                          sx={{
                            fontSize: 9.5,
                            height: 20,
                            bgcolor: style.bg,
                            color: style.color,
                            fontWeight: 700,
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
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