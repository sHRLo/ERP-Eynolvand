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
import { getSuppliers } from "../../../src/services/suppliers";
import type { Supplier } from "../../../src/types/supplier";

export default function SuppliersPage() {
  const router = useRouter();

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [activeOnly, setActiveOnly] = useState(true);

  const loadSuppliers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getSuppliers({
        search: search.trim() || undefined,
        active_only: activeOnly,
        skip: 0,
        limit: 200,
      });
      setSuppliers(response.items);
      setTotal(response.total);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "دریافت فهرست تأمین‌کنندگان ناموفق بود.";
      setError(message);
      setSuppliers([]);
    } finally {
      setLoading(false);
    }
  }, [search, activeOnly]);

  useEffect(() => {
    void loadSuppliers();
  }, [loadSuppliers]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void loadSuppliers();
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
            نانوا ERP / SUPPLIERS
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
            تأمین‌کنندگان
          </Typography>
          <Typography
            sx={{ mt: 0.6, fontSize: 12, color: "text.secondary" }}
          >
            فهرست تأمین‌کنندگان و پیمانکاران
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            onClick={() => void loadSuppliers()}
            variant="text"
            startIcon={<RefreshRounded />}
            sx={{ minHeight: 44 }}
          >
            بروزرسانی
          </Button>
          <Button
            variant="contained"
            startIcon={<AddRounded />}
            onClick={() => router.push("/erp/suppliers/new")}
            sx={{ minHeight: 44, px: 2.2 }}
          >
            تأمین‌کننده جدید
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
            placeholder="جستجو بر اساس نام، موبایل، تلفن، ایمیل، شخص رابط یا کد اقتصادی"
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
        ) : suppliers.length === 0 ? (
          <Typography
            sx={{
              fontSize: 12,
              color: "text.secondary",
              textAlign: "center",
              py: 5,
            }}
          >
            تأمین‌کننده‌ای یافت نشد.
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    نام
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    موبایل
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    تلفن
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    شخص رابط
                  </TableCell>
                  <TableCell
                    sx={{
                      fontSize: 10,
                      fontWeight: 700,
                      textAlign: "center",
                    }}
                  >
                    تعداد خرید
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    وضعیت
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {suppliers.map((supplier) => (
                  <TableRow
                    key={supplier.supplier_id}
                    hover
                    onClick={() =>
                      router.push(
                        `/erp/suppliers/${supplier.supplier_id}`,
                      )
                    }
                    sx={{
                      cursor: "pointer",
                      "&:last-child td": { borderBottom: 0 },
                    }}
                  >
                    <TableCell sx={{ fontSize: 12, fontWeight: 700 }}>
                      {supplier.supplier_name}
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 11,
                        direction: "ltr",
                        textAlign: "right",
                      }}
                    >
                      {supplier.mobile ?? "—"}
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 11,
                        direction: "ltr",
                        textAlign: "right",
                        color: "text.secondary",
                      }}
                    >
                      {supplier.phone ?? "—"}
                    </TableCell>
                    <TableCell sx={{ fontSize: 11 }}>
                      {supplier.contact_person ?? "—"}
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 11,
                        textAlign: "center",
                        fontWeight: 700,
                      }}
                    >
                      {(supplier.purchase_count ?? 0).toLocaleString(
                        "fa-IR",
                      )}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={supplier.is_active ? "فعال" : "غیرفعال"}
                        size="small"
                        sx={{
                          fontSize: 9.5,
                          height: 20,
                          bgcolor: supplier.is_active
                            ? "rgba(46, 125, 50, 0.10)"
                            : "rgba(211, 47, 47, 0.10)",
                          color: supplier.is_active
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
        {total.toLocaleString("fa-IR")} تأمین‌کننده
      </Typography>
    </Box>
  );
}