"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AddRounded,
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
import { getProductionOrders } from "../../../src/services/production";
import type {
  ProductionOrderListItem,
  ProductionStatus,
} from "../../../src/types/production";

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

function formatDate(value: string | null): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

export default function ProductionPage() {
  const router = useRouter();

  const [orders, setOrders] = useState<ProductionOrderListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getProductionOrders({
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
          : "دریافت فهرست سفارش‌های تولید ناموفق بود.",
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
            نانوا ERP / PRODUCTION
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
            تولید
          </Typography>
          <Typography
            sx={{ mt: 0.6, fontSize: 12, color: "text.secondary" }}
          >
            سفارش‌های تولید، مصرف مواد اولیه و محصول نهایی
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
            onClick={() => router.push("/erp/production/new")}
            sx={{ minHeight: 44, px: 2.2 }}
          >
            سفارش تولید جدید
          </Button>
        </Box>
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
            placeholder="جستجو بر اساس شماره تولید..."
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
            <MenuItem value="draft">پیش‌نویس</MenuItem>
            <MenuItem value="approved">تأییدشده</MenuItem>
            <MenuItem value="in_progress">در حال تولید</MenuItem>
            <MenuItem value="completed">تکمیل‌شده</MenuItem>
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
            سفارش تولیدی ثبت نشده است.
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
                    محصول
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    انبار
                  </TableCell>
                  <TableCell
                    sx={{
                      fontSize: 10,
                      fontWeight: 700,
                      textAlign: "right",
                    }}
                  >
                    برنامه‌ریزی
                  </TableCell>
                  <TableCell
                    sx={{
                      fontSize: 10,
                      fontWeight: 700,
                      textAlign: "right",
                    }}
                  >
                    واقعی
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    تاریخ برنامه
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    وضعیت
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {orders.map((order) => {
                  const style =
                    STATUS_LABELS[order.status] ?? STATUS_LABELS.draft;
                  return (
                    <TableRow
                      key={order.production_order_id}
                      hover
                      onClick={() =>
                        router.push(
                          `/erp/production/${order.production_order_id}`,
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
                        {order.production_number ?? "—"}
                      </TableCell>
                      <TableCell sx={{ fontSize: 12 }}>
                        {order.product_name ?? "—"}
                      </TableCell>
                      <TableCell sx={{ fontSize: 11 }}>
                        {order.warehouse_name ?? "—"}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 11,
                          textAlign: "right",
                          fontWeight: 700,
                        }}
                      >
                        {formatNumber(order.planned_quantity)}{" "}
                        {order.production_unit_name ?? ""}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 11,
                          textAlign: "right",
                          color: "text.secondary",
                        }}
                      >
                        {formatNumber(order.actual_quantity)}
                      </TableCell>
                      <TableCell
                        sx={{ fontSize: 11, color: "text.secondary" }}
                      >
                        {formatDate(order.planned_start)}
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
        {total.toLocaleString("fa-IR")} سفارش تولید
      </Typography>
    </Box>
  );
}