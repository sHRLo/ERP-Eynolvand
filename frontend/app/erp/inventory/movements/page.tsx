"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowForwardRounded,
  RefreshRounded,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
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
import {
  getInventoryMovements,
  getInventoryWarehouses,
} from "../../../../src/services/inventory";
import type {
  InventoryMovement,
  InventoryWarehouseOption,
} from "../../../../src/types/inventory";

function formatNumber(v: string | null | undefined): string {
  if (v === null || v === undefined) return "—";
  const n = Number(v);
  if (Number.isNaN(n)) return "—";
  return n.toLocaleString("fa-IR", {
    maximumFractionDigits: 3,
  });
}

function formatDateTime(v: string): string {
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const MOVEMENT_LABELS: Record<
  string,
  { label: string; bg: string; color: string }
> = {
  initial_stock: {
    label: "اول دوره",
    bg: "rgba(25, 118, 210, 0.10)",
    color: "info.main",
  },
  purchase_in: {
    label: "خرید",
    bg: "rgba(46, 125, 50, 0.10)",
    color: "success.main",
  },
  purchase_return: {
    label: "برگشت خرید",
    bg: "rgba(237, 108, 2, 0.10)",
    color: "warning.main",
  },
  sale_out: {
    label: "فروش",
    bg: "rgba(211, 47, 47, 0.10)",
    color: "error.main",
  },
  sale_return: {
    label: "برگشت فروش",
    bg: "rgba(46, 125, 50, 0.10)",
    color: "success.main",
  },
  production_in: {
    label: "محصول تولیدی",
    bg: "rgba(46, 125, 50, 0.10)",
    color: "success.main",
  },
  production_out: {
    label: "مصرف تولید",
    bg: "rgba(211, 47, 47, 0.10)",
    color: "error.main",
  },
  adjustment_in: {
    label: "تعدیل مثبت",
    bg: "rgba(25, 118, 210, 0.10)",
    color: "info.main",
  },
  adjustment_out: {
    label: "تعدیل منفی",
    bg: "rgba(237, 108, 2, 0.10)",
    color: "warning.main",
  },
  transfer_in: {
    label: "انتقال ورودی",
    bg: "rgba(156, 39, 176, 0.10)",
    color: "secondary.main",
  },
  transfer_out: {
    label: "انتقال خروجی",
    bg: "rgba(156, 39, 176, 0.10)",
    color: "secondary.main",
  },
  waste: {
    label: "ضایعات",
    bg: "rgba(211, 47, 47, 0.10)",
    color: "error.main",
  },
};

export default function MovementsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialProductId = searchParams.get("product_id");

  const [movements, setMovements] = useState<InventoryMovement[]>(
    [],
  );
  const [warehouses, setWarehouses] = useState<
    InventoryWarehouseOption[]
  >([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [warehouseFilter, setWarehouseFilter] = useState<
    number | ""
  >("");
  const [typeFilter, setTypeFilter] = useState("");
  const [productId, setProductId] = useState<number | "">(
    initialProductId ? Number(initialProductId) : "",
  );

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [warehousesRes, movementsRes] = await Promise.all([
        getInventoryWarehouses(),
        getInventoryMovements({
          product_id:
            productId === "" ? undefined : Number(productId),
          warehouse_id:
            warehouseFilter === ""
              ? undefined
              : Number(warehouseFilter),
          transaction_type: typeFilter || undefined,
          skip: 0,
          limit: 200,
        }),
      ]);

      setWarehouses(warehousesRes);
      setMovements(movementsRes.items);
      setTotal(movementsRes.total);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "دریافت حرکات انبار ناموفق بود.";
      setError(message);
      setMovements([]);
    } finally {
      setLoading(false);
    }
  }, [productId, warehouseFilter, typeFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  return (
    <Box>
      <Button
        onClick={() => router.push("/erp/inventory")}
        startIcon={<ArrowForwardRounded />}
        variant="text"
        sx={{ fontSize: 11, px: 0.5, color: "text.secondary" }}
      >
        بازگشت به انبار
      </Button>

      <Box
        sx={{
          mt: 1,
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
            نانوا ERP / INVENTORY / MOVEMENTS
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
            کاردکس کالا
          </Typography>
          <Typography
            sx={{ mt: 0.6, fontSize: 12, color: "text.secondary" }}
          >
            تاریخچه‌ی کامل حرکات انبار
          </Typography>
        </Box>

        <Button
          onClick={() => void loadData()}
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
          display: "flex",
          gap: 1.5,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <TextField
          label="شناسه محصول"
          size="small"
          type="number"
          value={productId === "" ? "" : String(productId)}
          onChange={(e) =>
            setProductId(
              e.target.value === "" ? "" : Number(e.target.value),
            )
          }
          sx={{ minWidth: 140 }}
          slotProps={{ htmlInput: { dir: "ltr" } }}
        />
        <TextField
          select
          size="small"
          value={
            warehouseFilter === ""
              ? ""
              : String(warehouseFilter)
          }
          onChange={(e) =>
            setWarehouseFilter(
              e.target.value === ""
                ? ""
                : Number(e.target.value),
            )
          }
          sx={{ minWidth: 180 }}
        >
          <MenuItem value="">همه انبارها</MenuItem>
          {warehouses.map((w) => (
            <MenuItem
              key={w.warehouse_id}
              value={String(w.warehouse_id)}
            >
              {w.warehouse_name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          size="small"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          sx={{ minWidth: 180 }}
        >
          <MenuItem value="">همه انواع</MenuItem>
          <MenuItem value="purchase_in">خرید</MenuItem>
          <MenuItem value="sale_out">فروش</MenuItem>
          <MenuItem value="adjustment_in">تعدیل مثبت</MenuItem>
          <MenuItem value="adjustment_out">تعدیل منفی</MenuItem>
          <MenuItem value="transfer_in">انتقال ورودی</MenuItem>
          <MenuItem value="transfer_out">انتقال خروجی</MenuItem>
          <MenuItem value="waste">ضایعات</MenuItem>
          <MenuItem value="initial_stock">اول دوره</MenuItem>
        </TextField>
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
        ) : movements.length === 0 ? (
          <Typography
            sx={{
              fontSize: 12,
              color: "text.secondary",
              textAlign: "center",
              py: 5,
            }}
          >
            حرکتی ثبت نشده است.
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    #
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    نوع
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
                    مقدار
                  </TableCell>
                  <TableCell
                    sx={{
                      fontSize: 10,
                      fontWeight: 700,
                      textAlign: "right",
                    }}
                  >
                    قبل
                  </TableCell>
                  <TableCell
                    sx={{
                      fontSize: 10,
                      fontWeight: 700,
                      textAlign: "right",
                    }}
                  >
                    بعد
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    مرجع
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    تاریخ
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {movements.map((m) => {
                  const meta =
                    MOVEMENT_LABELS[m.transaction_type];
                  const qty = Number(m.quantity);
                  return (
                    <TableRow
                      key={m.inventory_transaction_id}
                      hover
                      onClick={() =>
                        router.push(
                          `/erp/inventory/${m.product_id}`,
                        )
                      }
                      sx={{ cursor: "pointer" }}
                    >
                      <TableCell
                        sx={{
                          fontSize: 10,
                          color: "text.secondary",
                          direction: "ltr",
                        }}
                      >
                        {m.inventory_transaction_id}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={
                            meta?.label ?? m.transaction_type
                          }
                          size="small"
                          sx={{
                            fontSize: 9.5,
                            height: 20,
                            bgcolor:
                              meta?.bg ??
                              "rgba(100,100,100,0.10)",
                            color:
                              meta?.color ??
                              "text.secondary",
                            fontWeight: 700,
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ fontSize: 11 }}>
                        {m.product_name ?? "—"}
                      </TableCell>
                      <TableCell sx={{ fontSize: 11 }}>
                        {m.warehouse_name ?? "—"}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 11,
                          textAlign: "right",
                          fontWeight: 700,
                          direction: "ltr",
                          color:
                            qty >= 0
                              ? "success.main"
                              : "error.main",
                        }}
                      >
                        {qty >= 0 ? "+" : ""}
                        {formatNumber(m.quantity)}
                      </TableCell>
                      <TableCell
                        sx={{ fontSize: 10, textAlign: "right" }}
                      >
                        {formatNumber(m.quantity_before)}
                      </TableCell>
                      <TableCell
                        sx={{ fontSize: 10, textAlign: "right" }}
                      >
                        {formatNumber(m.quantity_after)}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 10,
                          color: "text.secondary",
                          direction: "ltr",
                          textAlign: "right",
                        }}
                      >
                        {m.reference_type && m.reference_id
                          ? `${m.reference_type}#${m.reference_id}`
                          : "—"}
                      </TableCell>
                      <TableCell
                        sx={{ fontSize: 10, color: "text.secondary" }}
                      >
                        {formatDateTime(m.transaction_date)}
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
        {total.toLocaleString("fa-IR")} حرکت
      </Typography>
    </Box>
  );
}