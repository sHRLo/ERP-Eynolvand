"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowForwardRounded,
  EditRounded,
  HistoryRounded,
  RefreshRounded,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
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
  getProductInventory,
} from "../../../../src/services/inventory";
import type {
  InventoryMovement,
  ProductInventoryDetail,
} from "../../../../src/types/inventory";

function formatNumber(
  value: string | number | null | undefined,
): string {
  if (value === null || value === undefined) return "—";
  const n = Number(value);
  if (Number.isNaN(n)) return "—";
  return n.toLocaleString("fa-IR", {
    maximumFractionDigits: 3,
  });
}

function formatCurrency(
  value: string | number | null | undefined,
): string {
  if (value === null || value === undefined) return "—";
  const n = Number(value);
  if (Number.isNaN(n)) return "—";
  return `${n.toLocaleString("fa-IR", {
    maximumFractionDigits: 0,
  })} ریال`;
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
  expired: {
    label: "منقضی",
    bg: "rgba(211, 47, 47, 0.10)",
    color: "error.main",
  },
};

const STOCK_STATUS: Record<
  string,
  { label: string; bg: string; color: string }
> = {
  out: {
    label: "اتمام",
    bg: "rgba(211, 47, 47, 0.10)",
    color: "error.main",
  },
  low: {
    label: "کمبود",
    bg: "rgba(237, 108, 2, 0.10)",
    color: "warning.main",
  },
  reorder: {
    label: "نقطه سفارش",
    bg: "rgba(255, 193, 7, 0.10)",
    color: "warning.dark",
  },
  over: {
    label: "مازاد",
    bg: "rgba(25, 118, 210, 0.10)",
    color: "info.main",
  },
  normal: {
    label: "نرمال",
    bg: "rgba(46, 125, 50, 0.10)",
    color: "success.main",
  },
};

export default function ProductInventoryPage() {
  const params = useParams<{ productId: string }>();
  const router = useRouter();
  const productId = Number(params.productId);

  const [detail, setDetail] =
    useState<ProductInventoryDetail | null>(null);
  const [movements, setMovements] = useState<
    InventoryMovement[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [movementsLoading, setMovementsLoading] =
    useState(true);
  const [error, setError] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState("");

  const loadDetail = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const d = await getProductInventory(productId);
      setDetail(d);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "دریافت اطلاعات موجودی ناموفق بود.";
      setError(message);
      setDetail(null);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  const loadMovements = useCallback(async () => {
    try {
      setMovementsLoading(true);
      const res = await getInventoryMovements({
        product_id: productId,
        transaction_type: typeFilter || undefined,
        skip: 0,
        limit: 100,
      });
      setMovements(res.items);
    } catch {
      setMovements([]);
    } finally {
      setMovementsLoading(false);
    }
  }, [productId, typeFilter]);

  useEffect(() => {
    if (!Number.isNaN(productId)) {
      void loadDetail();
    }
  }, [productId, loadDetail]);

  useEffect(() => {
    if (!Number.isNaN(productId)) {
      void loadMovements();
    }
  }, [productId, loadMovements]);

  if (Number.isNaN(productId)) {
    return (
      <Alert severity="error" sx={{ borderRadius: 2 }}>
        شناسه محصول نامعتبر است.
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

  if (error || !detail) {
    return (
      <Alert
        severity="error"
        sx={{ borderRadius: 2 }}
        action={
          <Button
            color="inherit"
            size="small"
            onClick={() => void loadDetail()}
          >
            تلاش مجدد
          </Button>
        }
      >
        {error ?? "محصول یافت نشد."}
      </Alert>
    );
  }

  return (
    <Box>
      <Button
        onClick={() => router.push("/erp/inventory")}
        startIcon={<ArrowForwardRounded />}
        variant="text"
        sx={{ fontSize: 11, px: 0.5, color: "text.secondary" }}
      >
        بازگشت به فهرست موجودی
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
            نانوا ERP / INVENTORY / PRODUCT #{detail.product_id}
          </Typography>
          <Typography
            component="h1"
            sx={{
              mt: 0.7,
              fontSize: { xs: 22, md: 28 },
              fontWeight: 800,
              color: "text.primary",
            }}
          >
            {detail.product_name}
          </Typography>
          {detail.product_barcode && (
            <Typography
              sx={{
                mt: 0.4,
                fontSize: 11,
                color: "text.secondary",
                direction: "ltr",
              }}
            >
              بارکد: {detail.product_barcode}
            </Typography>
          )}
        </Box>

        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          <Button
            onClick={() => {
              void loadDetail();
              void loadMovements();
            }}
            variant="text"
            startIcon={<RefreshRounded />}
            sx={{ minHeight: 40 }}
          >
            بروزرسانی
          </Button>
          <Button
            variant="outlined"
            startIcon={<EditRounded />}
            onClick={() => router.push(`/erp/products/${productId}/edit`)}
            sx={{ minHeight: 40 }}
          >
            ویرایش محصول
          </Button>
          <Button
            variant="outlined"
            startIcon={<HistoryRounded />}
            onClick={() =>
              router.push(
                `/erp/inventory/movements?product_id=${productId}`,
              )
            }
            sx={{ minHeight: 40 }}
          >
            کاردکس کامل
          </Button>
          <Button
            variant="contained"
            startIcon={<EditRounded />}
            onClick={() =>
              router.push(`/erp/inventory/${productId}/edit`)
            }
            sx={{ minHeight: 40 }}
          >
            ویرایش آستانه‌ها
          </Button>
        </Box>
      </Box>

      {/* Summary KPIs */}
      <Box
        sx={{
          mt: 2.5,
          display: "flex",
          gap: 1.5,
          flexWrap: "wrap",
        }}
      >
        {[
          {
            label: "موجودی کل",
            value: `${formatNumber(detail.total_quantity)} ${detail.unit_name ?? ""}`,
          },
          {
            label: "رزرو شده",
            value: formatNumber(detail.total_reserved),
          },
          {
            label: "قابل فروش",
            value: formatNumber(detail.total_available),
          },
          {
            label: "ارزش کل",
            value: formatCurrency(detail.total_value),
          },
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
            <Typography
              sx={{
                fontSize: 10,
                color: "text.secondary",
                fontWeight: 700,
              }}
            >
              {kpi.label}
            </Typography>
            <Typography sx={{ mt: 0.6, fontSize: 15, fontWeight: 800 }}>
              {kpi.value}
            </Typography>
          </Paper>
        ))}
      </Box>

      {/* Balances per warehouse */}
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
          موجودی در انبارها
        </Typography>
        <Divider />
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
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
                  موجودی
                </TableCell>
                <TableCell
                  sx={{
                    fontSize: 10,
                    fontWeight: 700,
                    textAlign: "right",
                  }}
                >
                  حداقل
                </TableCell>
                <TableCell
                  sx={{
                    fontSize: 10,
                    fontWeight: 700,
                    textAlign: "right",
                  }}
                >
                  قابل فروش
                </TableCell>
                <TableCell
                  sx={{
                    fontSize: 10,
                    fontWeight: 700,
                    textAlign: "right",
                  }}
                >
                  میانگین بها
                </TableCell>
                <TableCell
                  sx={{
                    fontSize: 10,
                    fontWeight: 700,
                    textAlign: "right",
                  }}
                >
                  ارزش
                </TableCell>
                <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                  وضعیت
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {detail.balances.map((b) => {
                const s =
                  STOCK_STATUS[b.stock_status] ??
                  STOCK_STATUS.normal;
                return (
                  <TableRow key={b.inventory_balance_id}>
                    <TableCell sx={{ fontSize: 11 }}>
                      {b.warehouse_name ?? "—"}
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 11,
                        textAlign: "right",
                        fontWeight: 700,
                      }}
                    >
                      {formatNumber(b.quantity)}
                    </TableCell>
                    <TableCell
                      sx={{ fontSize: 11, textAlign: "right" }}
                    >
                      {formatNumber(b.min_stock)}
                    </TableCell>
                    <TableCell
                      sx={{ fontSize: 11, textAlign: "right" }}
                    >
                      {formatNumber(b.available_quantity)}
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 11,
                        textAlign: "right",
                        color: "text.secondary",
                      }}
                    >
                      {formatCurrency(b.highest_cost)}
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 11,
                        textAlign: "right",
                        fontWeight: 700,
                      }}
                    >
                      {formatCurrency(b.total_value)}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={s.label}
                        size="small"
                        sx={{
                          fontSize: 9.5,
                          height: 20,
                          bgcolor: s.bg,
                          color: s.color,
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
      </Paper>

      {/* Recent movements */}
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
        <Box
          sx={{
            p: 1.5,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1,
          }}
        >
          <Typography sx={{ fontSize: 12, fontWeight: 800 }}>
            آخرین حرکات (کاردکس)
          </Typography>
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
        </Box>
        <Divider />
        {movementsLoading ? (
          <Box sx={{ py: 4, display: "grid", placeItems: "center" }}>
            <CircularProgress size={24} color="secondary" />
          </Box>
        ) : movements.length === 0 ? (
          <Typography
            sx={{
              fontSize: 12,
              color: "text.secondary",
              textAlign: "center",
              py: 4,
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
                    نوع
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
                    بعد از حرکت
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
                    >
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
                        sx={{
                          fontSize: 11,
                          textAlign: "right",
                        }}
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
    </Box>
  );
}