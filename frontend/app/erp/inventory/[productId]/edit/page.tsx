"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowForwardRounded,
  SaveRounded,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  IconButton,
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
  getProductInventory,
  updateStockThresholds,
} from "../../../../../src/services/inventory";
import LtrTextField from "../../../../../src/components/LtrTextField";
import type {
  InventoryBalance,
  ProductInventoryDetail,
} from "../../../../../src/types/inventory";

export default function EditProductInventoryPage() {
  const params = useParams<{ productId: string }>();
  const router = useRouter();
  const productId = Number(params.productId);

  const [detail, setDetail] =
    useState<ProductInventoryDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Editable row state
  const [edits, setEdits] = useState<
    Record<
      number,
      {
        min_stock: string;
        reorder_point: string;
        max_stock: string;
        location_code: string;
        notes: string;
      }
    >
  >({});

  const [savingRow, setSavingRow] = useState<number | null>(null);
  const [successRow, setSuccessRow] = useState<number | null>(null);

  const loadDetail = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const d = await getProductInventory(productId);
      setDetail(d);

      // Build edit state from current balances
      const newEdits: typeof edits = {};
      d.balances.forEach((b) => {
        newEdits[b.inventory_balance_id] = {
          min_stock: b.min_stock,
          reorder_point: b.reorder_point,
          max_stock: b.max_stock,
          location_code: b.location_code ?? "",
          notes: b.notes ?? "",
        };
      });
      setEdits(newEdits);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "دریافت اطلاعات ناموفق بود.";
      setError(message);
      setDetail(null);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    if (!Number.isNaN(productId)) {
      void loadDetail();
    }
  }, [productId, loadDetail]);

  const updateEdit = (
    balanceId: number,
    field: keyof (typeof edits)[number],
    value: string,
  ) => {
    setEdits((prev) => ({
      ...prev,
      [balanceId]: {
        ...prev[balanceId],
        [field]: value,
      },
    }));
  };

  const handleSave = async (balance: InventoryBalance) => {
    const row = edits[balance.inventory_balance_id];
    if (!row) return;

    try {
      setSavingRow(balance.inventory_balance_id);
      setError(null);

      await updateStockThresholds(balance.inventory_balance_id, {
        min_stock: Number(row.min_stock) || 0,
        reorder_point: Number(row.reorder_point) || 0,
        max_stock: Number(row.max_stock) || 0,
        location_code: row.location_code.trim() || null,
        notes: row.notes.trim() || null,
      });

      setSuccessRow(balance.inventory_balance_id);
      setTimeout(() => setSuccessRow(null), 2000);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "ذخیره ناموفق بود.",
      );
    } finally {
      setSavingRow(null);
    }
  };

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
        onClick={() => router.push(`/erp/inventory/${productId}`)}
        startIcon={<ArrowForwardRounded />}
        variant="text"
        sx={{ fontSize: 11, px: 0.5, color: "text.secondary" }}
      >
        بازگشت به جزئیات موجودی
      </Button>

      <Typography
        sx={{
          mt: 1,
          fontSize: 9,
          fontWeight: 800,
          letterSpacing: 1.5,
          color: "secondary.main",
        }}
      >
        نانوا ERP / INVENTORY / {detail.product_id} / EDIT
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
        تنظیم آستانه‌های موجودی
      </Typography>
      <Typography
        sx={{ mt: 0.4, mb: 3, fontSize: 12, color: "text.secondary" }}
      >
        {detail.product_name}
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      <Paper
        elevation={0}
        sx={{
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
          overflow: "hidden",
        }}
      >
        <Typography sx={{ p: 1.5, fontSize: 12, fontWeight: 800 }}>
          آستانه‌ها به تفکیک انبار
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
                  موجودی فعلی
                </TableCell>
                <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                  حداقل
                </TableCell>
                <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                  نقطه سفارش
                </TableCell>
                <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                  حداکثر
                </TableCell>
                <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                  کد محل
                </TableCell>
                <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                  یادداشت
                </TableCell>
                <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                  —
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {detail.balances.map((b) => {
                const row = edits[b.inventory_balance_id] ?? {
                  min_stock: "",
                  reorder_point: "",
                  max_stock: "",
                  location_code: "",
                  notes: "",
                };
                const isSaving =
                  savingRow === b.inventory_balance_id;
                const isSuccess =
                  successRow === b.inventory_balance_id;

                return (
                  <TableRow key={b.inventory_balance_id}>
                    <TableCell sx={{ fontSize: 11, minWidth: 140 }}>
                      {b.warehouse_name ?? "—"}
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 11,
                        textAlign: "right",
                        fontWeight: 700,
                        color: "text.secondary",
                      }}
                    >
                      {Number(b.quantity).toLocaleString("fa-IR", {
                        maximumFractionDigits: 3,
                      })}
                    </TableCell>
                    <TableCell>
                      <LtrTextField
                        size="small"
                        value={row.min_stock}
                        onChange={(e) =>
                          updateEdit(
                            b.inventory_balance_id,
                            "min_stock",
                            e.target.value,
                          )
                        }
                        sx={{ width: 100 }}
                      />
                    </TableCell>
                    <TableCell>
                      <LtrTextField
                        size="small"
                        value={row.reorder_point}
                        onChange={(e) =>
                          updateEdit(
                            b.inventory_balance_id,
                            "reorder_point",
                            e.target.value,
                          )
                        }
                        sx={{ width: 100 }}
                      />
                    </TableCell>
                    <TableCell>
                      <LtrTextField
                        size="small"
                        value={row.max_stock}
                        onChange={(e) =>
                          updateEdit(
                            b.inventory_balance_id,
                            "max_stock",
                            e.target.value,
                          )
                        }
                        sx={{ width: 100 }}
                      />
                    </TableCell>
                    <TableCell>
                      <LtrTextField
                        size="small"
                        value={row.location_code}
                        onChange={(e) =>
                          updateEdit(
                            b.inventory_balance_id,
                            "location_code",
                            e.target.value,
                          )
                        }
                        sx={{ width: 100 }}
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        size="small"
                        value={row.notes}
                        onChange={(e) =>
                          updateEdit(
                            b.inventory_balance_id,
                            "notes",
                            e.target.value,
                          )
                        }
                        sx={{ width: 160 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Button
                        size="small"
                        variant={isSuccess ? "text" : "contained"}
                        color={isSuccess ? "success" : "primary"}
                        onClick={() => void handleSave(b)}
                        disabled={isSaving}
                        startIcon={
                          isSaving ? (
                            <CircularProgress
                              size={14}
                              color="inherit"
                            />
                          ) : isSuccess ? (
                            <span>✓</span>
                          ) : (
                            <SaveRounded fontSize="small" />
                          )
                        }
                        sx={{ minWidth: 90 }}
                      >
                        {isSuccess ? "ذخیره شد" : "ذخیره"}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}