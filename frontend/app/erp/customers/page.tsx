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
import { getCustomers } from "../../../src/services/customers";
import type { Customer } from "../../../src/types/customer";

function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

export default function CustomersPage() {
  const router = useRouter();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [activeOnly, setActiveOnly] = useState(true);

  const loadCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getCustomers({
        search: search.trim() || undefined,
        active_only: activeOnly,
        skip: 0,
        limit: 200,
      });
      setCustomers(response.items);
      setTotal(response.total);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "دریافت فهرست مشتریان ناموفق بود.";
      setError(message);
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  }, [search, activeOnly]);

  useEffect(() => {
    void loadCustomers();
  }, [loadCustomers]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void loadCustomers();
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
            نانوا ERP / CUSTOMERS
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
            مشتریان
          </Typography>
          <Typography
            sx={{ mt: 0.6, fontSize: 12, color: "text.secondary" }}
          >
            فهرست مشتریان و باشگاه مشتریان
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            onClick={() => void loadCustomers()}
            variant="text"
            startIcon={<RefreshRounded />}
            sx={{ minHeight: 44 }}
          >
            بروزرسانی
          </Button>
          <Button
            variant="contained"
            startIcon={<AddRounded />}
            onClick={() => router.push("/erp/customers/new")}
            sx={{ minHeight: 44, px: 2.2 }}
          >
            مشتری جدید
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
            placeholder="جستجو بر اساس نام، موبایل، تلفن یا ایمیل"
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
          <Chip
            label={activeOnly ? "فقط فعال" : "همه"}
            onClick={() => setActiveOnly((v) => !v)}
            variant={activeOnly ? "filled" : "outlined"}
            sx={{ fontSize: 11, cursor: "pointer" }}
          />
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
        ) : customers.length === 0 ? (
          <Typography
            sx={{
              fontSize: 12,
              color: "text.secondary",
              textAlign: "center",
              py: 5,
            }}
          >
            مشتری‌ای یافت نشد.
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    شناسه
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    نام
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    موبایل
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    نوع مشتری
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    منبع آشنایی
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    تاریخ عضویت
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    وضعیت
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {customers.map((customer, index) => (
                  <TableRow
                    key={
                      customer.customer_id ??
                      `customer-row-${index}`
                    }
                    hover
                    onClick={() =>
                      router.push(
                        `/erp/customers/${customer.customer_id}`,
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
                        color: "text.secondary",
                      }}
                    >
                      {customer.customer_id}
                    </TableCell>
                    <TableCell sx={{ fontSize: 12, fontWeight: 700 }}>
                      {customer.customer_name}
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 11,
                        direction: "ltr",
                        textAlign: "right",
                      }}
                    >
                      {customer.mobile ?? "—"}
                    </TableCell>
                    <TableCell sx={{ fontSize: 11 }}>
                      {customer.customer_type_name ?? "—"}
                    </TableCell>
                    <TableCell
                      sx={{ fontSize: 11, color: "text.secondary" }}
                    >
                      {customer.referral_source ?? "—"}
                    </TableCell>
                    <TableCell
                      sx={{ fontSize: 11, color: "text.secondary" }}
                    >
                      {formatDate(customer.created_at)}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={
                          customer.is_active ? "فعال" : "غیرفعال"
                        }
                        size="small"
                        sx={{
                          fontSize: 9.5,
                          height: 20,
                          bgcolor: customer.is_active
                            ? "rgba(46, 125, 50, 0.10)"
                            : "rgba(211, 47, 47, 0.10)",
                          color: customer.is_active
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
        {customers.length.toLocaleString("fa-IR")} مشتری نمایش داده شده از {total.toLocaleString("fa-IR")} مشتری
      </Typography>
    </Box>
  );
}