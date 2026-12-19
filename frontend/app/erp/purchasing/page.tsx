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
import { getPurchases } from "../../../src/services/purchases";
import type { PurchaseListItem } from "../../../src/types/purchase";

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

const STATUS_LABELS: Record<string, string> = {
  draft: "پیش‌نویس",
  confirmed: "تأیید‌شده",
  cancelled: "لغو‌شده",
};

const STATUS_STYLES: Record<
  string,
  { bg: string; color: string }
> = {
  draft: {
    bg: "rgba(237, 108, 2, 0.10)",
    color: "warning.main",
  },
  confirmed: {
    bg: "rgba(46, 125, 50, 0.10)",
    color: "success.main",
  },
  cancelled: {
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

export default function PurchasingPage() {
  const router = useRouter();

  const [purchases, setPurchases] = useState<PurchaseListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("");

  const loadPurchases = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getPurchases({
        search: search.trim() || undefined,
        status: statusFilter || undefined,
        payment_status: paymentStatusFilter || undefined,
        skip: 0,
        limit: 200,
      });
      setPurchases(response.items);
      setTotal(response.total);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "دریافت فهرست خریدها ناموفق بود.";
      setError(message);
      setPurchases([]);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, paymentStatusFilter]);

  useEffect(() => {
    void loadPurchases();
  }, [loadPurchases]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void loadPurchases();
  };

  const handleClearFilters = () => {
    setSearch("");
    setStatusFilter("");
    setPaymentStatusFilter("");
  };

  const hasActiveFilters =
    search.trim() !== "" ||
    statusFilter !== "" ||
    paymentStatusFilter !== "";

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
            نانوا ERP / PURCHASING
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
            خرید و تأمین
          </Typography>
          <Typography
            sx={{ mt: 0.6, fontSize: 12, color: "text.secondary" }}
          >
            فاکتورهای خرید از تأمین‌کنندگان
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            onClick={() => void loadPurchases()}
            variant="text"
            startIcon={<RefreshRounded />}
            sx={{ minHeight: 44 }}
          >
            بروزرسانی
          </Button>
          <Button
            variant="contained"
            startIcon={<AddRounded />}
            onClick={() => router.push("/erp/purchasing/new")}
            sx={{ minHeight: 44, px: 2.2 }}
          >
            خرید جدید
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
            placeholder="جستجو بر اساس شماره خرید، فاکتور یا نام تأمین‌کننده"
            size="small"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ flex: "1 1 280px", minWidth: 220 }}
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
            <MenuItem value="draft">پیش‌نویس</MenuItem>
            <MenuItem value="confirmed">تأیید‌شده</MenuItem>
            <MenuItem value="cancelled">لغو‌شده</MenuItem>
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
            <MenuItem value="unpaid">پرداخت‌نشده</MenuItem>
          </TextField>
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
        ) : purchases.length === 0 ? (
          <Typography
            sx={{
              fontSize: 12,
              color: "text.secondary",
              textAlign: "center",
              py: 5,
            }}
          >
            خریدی یافت نشد.
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    شماره خرید
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    تأمین‌کننده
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
                {purchases.map((purchase) => (
                  <TableRow
                    key={purchase.purchase_id}
                    hover
                    onClick={() =>
                      router.push(
                        `/erp/purchasing/${purchase.purchase_id}`,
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
                      {purchase.purchase_number}
                    </TableCell>
                    <TableCell sx={{ fontSize: 12 }}>
                      {purchase.supplier_name ?? "—"}
                    </TableCell>
                    <TableCell
                      sx={{ fontSize: 11, color: "text.secondary" }}
                    >
                      {formatDate(purchase.purchase_date)}
                    </TableCell>
                    <TableCell sx={{ fontSize: 12, fontWeight: 700 }}>
                      {formatCurrency(purchase.total_amount)}
                    </TableCell>
                    <TableCell sx={{ fontSize: 11 }}>
                      {formatCurrency(purchase.remaining_amount)}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={
                          STATUS_LABELS[purchase.status] ??
                          purchase.status
                        }
                        size="small"
                        sx={{
                          fontSize: 9.5,
                          height: 20,
                          bgcolor:
                            STATUS_STYLES[purchase.status]?.bg ??
                            "rgba(100,100,100,0.10)",
                          color:
                            STATUS_STYLES[purchase.status]?.color ??
                            "text.secondary",
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={
                          PAYMENT_STATUS_LABELS[
                            purchase.payment_status
                          ]?.label ?? purchase.payment_status
                        }
                        size="small"
                        sx={{
                          fontSize: 9.5,
                          height: 20,
                          bgcolor:
                            PAYMENT_STATUS_LABELS[
                              purchase.payment_status
                            ]?.bg ?? "rgba(100,100,100,0.10)",
                          color:
                            PAYMENT_STATUS_LABELS[
                              purchase.payment_status
                            ]?.color ?? "text.secondary",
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
        {total.toLocaleString("fa-IR")} خرید
      </Typography>
    </Box>
  );
}