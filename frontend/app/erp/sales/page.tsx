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
import { getSales } from "../../../src/services/sales";
import PersianDatePicker from "../../../src/components/PersianDatePicker";
import type { SaleListItem } from "../../../src/types/sale";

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

export default function SalesPage() {
  const router = useRouter();

  const [sales, setSales] = useState<SaleListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const loadSales = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getSales({
        search: search.trim() || undefined,
        status: statusFilter || undefined,
        payment_status: paymentStatusFilter || undefined,
        sale_date_from: dateFrom || undefined,
        sale_date_to: dateTo || undefined,
        skip: 0,
        limit: 200,
      });

      setSales(response.items);
      setTotal(response.total);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "دریافت فهرست فروش‌ها ناموفق بود.";
      setError(message);
      setSales([]);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, paymentStatusFilter, dateFrom, dateTo]);

  useEffect(() => {
    void loadSales();
  }, [loadSales]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void loadSales();
  };

  const handleClearFilters = () => {
    setSearch("");
    setStatusFilter("");
    setPaymentStatusFilter("");
    setDateFrom("");
    setDateTo("");
  };

  const hasActiveFilters =
    search.trim() !== "" ||
    statusFilter !== "" ||
    paymentStatusFilter !== "" ||
    dateFrom !== "" ||
    dateTo !== "";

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
            نانوا ERP / SALES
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
            فروش
          </Typography>
          <Typography
            sx={{ mt: 0.6, fontSize: 12, color: "text.secondary" }}
          >
            فهرست فروش‌های ثبت‌شده
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            onClick={() => void loadSales()}
            variant="text"
            startIcon={<RefreshRounded />}
            sx={{ minHeight: 44 }}
          >
            بروزرسانی
          </Button>
          <Button
            variant="contained"
            startIcon={<AddRounded />}
            onClick={() => router.push("/erp/sales/new")}
            sx={{ minHeight: 44, px: 2.2 }}
          >
            فروش جدید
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
            placeholder="جستجو بر اساس شماره فروش، فاکتور، نام مشتری یا موبایل"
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
            sx={{ minWidth: 140 }}
          >
            <MenuItem value="">همه وضعیت‌ها</MenuItem>
            <MenuItem value="completed">تکمیل‌شده</MenuItem>
            <MenuItem value="returned">برگشت‌خورده</MenuItem>
            <MenuItem value="registered">ثبت‌شده</MenuItem>
          </TextField>

          <TextField
            select
            size="small"
            value={paymentStatusFilter}
            onChange={(e) =>
              setPaymentStatusFilter(e.target.value)
            }
            sx={{ minWidth: 150 }}
          >
            <MenuItem value="">همه پرداخت‌ها</MenuItem>
            <MenuItem value="paid">پرداخت‌شده</MenuItem>
            <MenuItem value="partial">پرداخت جزئی</MenuItem>
            <MenuItem value="unpaid">نسیه</MenuItem>
          </TextField>

          <Box sx={{ minWidth: 160 }}>
            <PersianDatePicker
              label="از تاریخ"
              value={dateFrom}
              onChange={setDateFrom}
              fullWidth
            />
          </Box>

          <Box sx={{ minWidth: 160 }}>
            <PersianDatePicker
              label="تا تاریخ"
              value={dateTo}
              onChange={setDateTo}
              fullWidth
            />
          </Box>

          <Button type="submit" variant="outlined" sx={{ minHeight: 40 }}>
            جستجو
          </Button>

          {hasActiveFilters && (
            <Button
              variant="text"
              color="error"
              onClick={handleClearFilters}
              sx={{ minHeight: 40 }}
            >
              پاک کردن
            </Button>
          )}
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
        ) : sales.length === 0 ? (
          <Typography
            sx={{
              fontSize: 12,
              color: "text.secondary",
              textAlign: "center",
              py: 5,
            }}
          >
            فروشی یافت نشد.
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    شماره فروش
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    شماره فاکتور
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    مشتری
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    تاریخ
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    مبلغ کل
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    مانده
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    وضعیت
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    پرداخت
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sales.map((sale) => (
                  <TableRow
                    key={sale.sale_id}
                    hover
                    onClick={() =>
                      router.push(`/erp/sales/${sale.sale_id}`)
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
                      {sale.sale_number}
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 11,
                        color: "text.secondary",
                        direction: "ltr",
                        textAlign: "right",
                      }}
                    >
                      {sale.invoice_number ?? "—"}
                    </TableCell>
                    <TableCell sx={{ fontSize: 12 }}>
                      {sale.customer_name ?? "مشتری رهگذر"}
                    </TableCell>
                    <TableCell
                      sx={{ fontSize: 11, color: "text.secondary" }}
                    >
                      {formatDate(sale.sale_date)}
                    </TableCell>
                    <TableCell sx={{ fontSize: 12, fontWeight: 700 }}>
                      {formatCurrency(sale.total_amount)}
                    </TableCell>
                    <TableCell sx={{ fontSize: 11 }}>
                      {formatCurrency(sale.remaining_amount)}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={
                          STATUS_LABELS[sale.status]?.label ??
                          sale.status
                        }
                        size="small"
                        sx={{
                          fontSize: 9.5,
                          height: 20,
                          bgcolor:
                            STATUS_LABELS[sale.status]?.bg ??
                            "rgba(100,100,100,0.10)",
                          color:
                            STATUS_LABELS[sale.status]?.color ??
                            "text.secondary",
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={
                          PAYMENT_STATUS_LABELS[sale.payment_status]
                            ?.label ?? sale.payment_status
                        }
                        size="small"
                        sx={{
                          fontSize: 9.5,
                          height: 20,
                          bgcolor:
                            PAYMENT_STATUS_LABELS[sale.payment_status]
                              ?.bg ?? "rgba(100,100,100,0.10)",
                          color:
                            PAYMENT_STATUS_LABELS[sale.payment_status]
                              ?.color ?? "text.secondary",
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
        {total.toLocaleString("fa-IR")} فروش
      </Typography>
    </Box>
  );
}