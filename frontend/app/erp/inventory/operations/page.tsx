"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowForwardRounded,
  DeleteSweepRounded,
  EditRounded,
  SwapHorizRounded,
} from "@mui/icons-material";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import { getProducts } from "../../../../src/services/products";
import {
  createAdjustment,
  createTransfer,
  createWaste,
  getInventoryWarehouses,
} from "../../../../src/services/inventory";
import LtrTextField from "../../../../src/components/LtrTextField";
import type { Product } from "../../../../src/types/product";
import type { InventoryWarehouseOption } from "../../../../src/types/inventory";

export default function OperationsPage() {
  const router = useRouter();

  const [tab, setTab] = useState(0);

  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<
    InventoryWarehouseOption[]
  >([]);
  const [optionsLoading, setOptionsLoading] = useState(true);

  // Common
  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);

  // Adjustment
  const [adjWarehouseId, setAdjWarehouseId] = useState<number | "">("");
  const [adjNewQuantity, setAdjNewQuantity] = useState("");
  const [adjUnitCost, setAdjUnitCost] = useState("");
  const [adjNotes, setAdjNotes] = useState("");

  // Transfer
  const [trFromWhId, setTrFromWhId] = useState<number | "">("");
  const [trToWhId, setTrToWhId] = useState<number | "">("");
  const [trQuantity, setTrQuantity] = useState("");
  const [trNotes, setTrNotes] = useState("");

  // Waste
  const [wstWarehouseId, setWstWarehouseId] = useState<
    number | ""
  >("");
  const [wstQuantity, setWstQuantity] = useState("");
  const [wstReason, setWstReason] = useState("ضایعات تولید");
  const [wstNotes, setWstNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [productsRes, warehousesRes] = await Promise.all([
          getProducts({ active_only: true, limit: 200 }),
          getInventoryWarehouses(),
        ]);
        if (cancelled) return;
        setProducts(productsRes.items);
        setWarehouses(warehousesRes);

        if (warehousesRes.length > 0) {
          setAdjWarehouseId(warehousesRes[0].warehouse_id);
          setWstWarehouseId(warehousesRes[0].warehouse_id);
          setTrFromWhId(warehousesRes[0].warehouse_id);
          if (warehousesRes.length > 1) {
            setTrToWhId(warehousesRes[1].warehouse_id);
          }
        }
      } catch {
        // silent
      } finally {
        if (!cancelled) setOptionsLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const resetMessages = () => {
    setError(null);
    setSuccess(null);
  };

  const handleAdjustment = async () => {
    resetMessages();
    if (!selectedProduct) {
      setError("محصول را انتخاب کنید.");
      return;
    }
    if (adjWarehouseId === "") {
      setError("انبار را انتخاب کنید.");
      return;
    }
    const qty = Number(adjNewQuantity);
    if (Number.isNaN(qty) || qty < 0) {
      setError("مقدار جدید نامعتبر است.");
      return;
    }

    try {
      setSubmitting(true);
      await createAdjustment({
        product_id: selectedProduct.product_id,
        warehouse_id: Number(adjWarehouseId),
        new_quantity: qty,
        unit_cost: Number(adjUnitCost) || 0,
        notes: adjNotes.trim() || null,
      });
      setSuccess("تعدیل موجودی با موفقیت ثبت شد.");
      setAdjNewQuantity("");
      setAdjUnitCost("");
      setAdjNotes("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "ثبت تعدیل ناموفق بود.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleTransfer = async () => {
    resetMessages();
    if (!selectedProduct) {
      setError("محصول را انتخاب کنید.");
      return;
    }
    if (trFromWhId === "" || trToWhId === "") {
      setError("انبار مبدأ و مقصد را انتخاب کنید.");
      return;
    }
    if (trFromWhId === trToWhId) {
      setError("انبار مبدأ و مقصد نباید یکی باشند.");
      return;
    }
    const qty = Number(trQuantity);
    if (Number.isNaN(qty) || qty <= 0) {
      setError("مقدار باید بزرگ‌تر از صفر باشد.");
      return;
    }

    try {
      setSubmitting(true);
      await createTransfer({
        product_id: selectedProduct.product_id,
        from_warehouse_id: Number(trFromWhId),
        to_warehouse_id: Number(trToWhId),
        quantity: qty,
        notes: trNotes.trim() || null,
      });
      setSuccess("انتقال با موفقیت ثبت شد.");
      setTrQuantity("");
      setTrNotes("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "ثبت انتقال ناموفق بود.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleWaste = async () => {
    resetMessages();
    if (!selectedProduct) {
      setError("محصول را انتخاب کنید.");
      return;
    }
    if (wstWarehouseId === "") {
      setError("انبار را انتخاب کنید.");
      return;
    }
    const qty = Number(wstQuantity);
    if (Number.isNaN(qty) || qty <= 0) {
      setError("مقدار باید بزرگ‌تر از صفر باشد.");
      return;
    }

    try {
      setSubmitting(true);
      await createWaste({
        product_id: selectedProduct.product_id,
        warehouse_id: Number(wstWarehouseId),
        quantity: qty,
        reason: wstReason.trim() || null,
        notes: wstNotes.trim() || null,
      });
      setSuccess("ضایعات با موفقیت ثبت شد.");
      setWstQuantity("");
      setWstNotes("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "ثبت ضایعات ناموفق بود.",
      );
    } finally {
      setSubmitting(false);
    }
  };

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

      <Typography
        sx={{
          mt: 1,
          fontSize: 9,
          fontWeight: 800,
          letterSpacing: 1.5,
          color: "secondary.main",
        }}
      >
        نانوا ERP / INVENTORY / OPERATIONS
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
        عملیات انبار
      </Typography>
      <Typography
        sx={{ mt: 0.4, mb: 3, fontSize: 12, color: "text.secondary" }}
      >
        تعدیل، انتقال و ثبت ضایعات
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }}>
          {success}
        </Alert>
      )}

      {/* Common: product select */}
      <Paper
        elevation={0}
        sx={{
          p: 2.2,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
          mb: 2,
        }}
      >
        <Typography sx={{ fontSize: 12, fontWeight: 800, mb: 1.2 }}>
          محصول
        </Typography>
        <Autocomplete
          options={products}
          getOptionLabel={(p) =>
            `${p.product_name} (${p.barcode ?? "—"})`
          }
          value={selectedProduct}
          onChange={(_, v) => setSelectedProduct(v)}
          loading={optionsLoading}
          renderInput={(params) => (
            <TextField
              {...params}
              label="جست‌وجوی محصول"
              size="small"
            />
          )}
        />
      </Paper>

      {/* Tabs */}
      <Paper
        elevation={0}
        sx={{
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
          overflow: "hidden",
        }}
      >
        <Tabs
          value={tab}
          onChange={(_, v) => {
            setTab(v);
            resetMessages();
          }}
          sx={{
            borderBottom: "1px solid",
            borderColor: "divider",
            "& .MuiTab-root": {
              fontSize: 12,
              fontWeight: 700,
              minHeight: 46,
            },
          }}
        >
          <Tab
            icon={<EditRounded />}
            iconPosition="start"
            label="تعدیل موجودی"
          />
          <Tab
            icon={<SwapHorizRounded />}
            iconPosition="start"
            label="انتقال بین انبار"
          />
          <Tab
            icon={<DeleteSweepRounded />}
            iconPosition="start"
            label="ضایعات"
          />
        </Tabs>

        <Box sx={{ p: 2.5 }}>
          {/* Adjustment */}
          {tab === 0 && (
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 2,
              }}
            >
              <Typography sx={{ fontSize: 13, fontWeight: 700 }}>
                تعدیل موجودی
              </Typography>
              <Typography
                sx={{ fontSize: 11, color: "text.secondary" }}
              >
                با این عملیات، موجودی محصول در انبار انتخابی به
                مقدار جدید تغییر می‌کند. برای تعدیل موجودی، مقدار
                واقعی شمارش‌شده را وارد کنید.
              </Typography>

              <FormControl size="small" fullWidth>
                <InputLabel id="adj-wh">انبار *</InputLabel>
                <Select
                  labelId="adj-wh"
                  label="انبار *"
                  value={
                    adjWarehouseId === ""
                      ? ""
                      : String(adjWarehouseId)
                  }
                  onChange={(e) =>
                    setAdjWarehouseId(
                      e.target.value === ""
                        ? ""
                        : Number(e.target.value),
                    )
                  }
                >
                  {warehouses.map((w) => (
                    <MenuItem
                      key={w.warehouse_id}
                      value={String(w.warehouse_id)}
                    >
                      {w.warehouse_name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <LtrTextField
                label="مقدار جدید موجودی *"
                size="small"
                value={adjNewQuantity}
                onChange={(e) =>
                  setAdjNewQuantity(e.target.value)
                }
              />

              <LtrTextField
                label="قیمت واحد (اختیاری — اگه خالی بمونه، از میانگین فعلی استفاده می‌شه)"
                size="small"
                value={adjUnitCost}
                onChange={(e) => setAdjUnitCost(e.target.value)}
              />

              <TextField
                label="یادداشت"
                size="small"
                value={adjNotes}
                onChange={(e) => setAdjNotes(e.target.value)}
                fullWidth
                multiline
                minRows={2}
              />

              <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                <Button
                  variant="contained"
                  onClick={() => void handleAdjustment()}
                  disabled={submitting}
                  startIcon={
                    submitting ? (
                      <CircularProgress size={16} color="inherit" />
                    ) : undefined
                  }
                >
                  {submitting ? "در حال ثبت..." : "ثبت تعدیل"}
                </Button>
              </Box>
            </Box>
          )}

          {/* Transfer */}
          {tab === 1 && (
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 2,
              }}
            >
              <Typography sx={{ fontSize: 13, fontWeight: 700 }}>
                انتقال بین انبارها
              </Typography>
              <Typography
                sx={{ fontSize: 11, color: "text.secondary" }}
              >
                با این عملیات، مقدار مشخصی از محصول از انبار مبدأ
                به انبار مقصد منتقل می‌شود.
              </Typography>

              <FormControl size="small" fullWidth>
                <InputLabel id="tr-from">انبار مبدأ *</InputLabel>
                <Select
                  labelId="tr-from"
                  label="انبار مبدأ *"
                  value={
                    trFromWhId === ""
                      ? ""
                      : String(trFromWhId)
                  }
                  onChange={(e) =>
                    setTrFromWhId(
                      e.target.value === ""
                        ? ""
                        : Number(e.target.value),
                    )
                  }
                >
                  {warehouses.map((w) => (
                    <MenuItem
                      key={w.warehouse_id}
                      value={String(w.warehouse_id)}
                    >
                      {w.warehouse_name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl size="small" fullWidth>
                <InputLabel id="tr-to">انبار مقصد *</InputLabel>
                <Select
                  labelId="tr-to"
                  label="انبار مقصد *"
                  value={
                    trToWhId === "" ? "" : String(trToWhId)
                  }
                  onChange={(e) =>
                    setTrToWhId(
                      e.target.value === ""
                        ? ""
                        : Number(e.target.value),
                    )
                  }
                >
                  {warehouses.map((w) => (
                    <MenuItem
                      key={w.warehouse_id}
                      value={String(w.warehouse_id)}
                    >
                      {w.warehouse_name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <LtrTextField
                label="مقدار *"
                size="small"
                value={trQuantity}
                onChange={(e) => setTrQuantity(e.target.value)}
              />

              <TextField
                label="یادداشت"
                size="small"
                value={trNotes}
                onChange={(e) => setTrNotes(e.target.value)}
                fullWidth
                multiline
                minRows={2}
              />

              <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                <Button
                  variant="contained"
                  onClick={() => void handleTransfer()}
                  disabled={submitting}
                  startIcon={
                    submitting ? (
                      <CircularProgress size={16} color="inherit" />
                    ) : undefined
                  }
                >
                  {submitting ? "در حال ثبت..." : "ثبت انتقال"}
                </Button>
              </Box>
            </Box>
          )}

          {/* Waste */}
          {tab === 2 && (
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 2,
              }}
            >
              <Typography sx={{ fontSize: 13, fontWeight: 700 }}>
                ثبت ضایعات
              </Typography>
              <Typography
                sx={{ fontSize: 11, color: "text.secondary" }}
              >
                با این عملیات، مقدار مشخصی از محصول به عنوان
                ضایعات از انبار کسر می‌شود.
              </Typography>

              <FormControl size="small" fullWidth>
                <InputLabel id="wst-wh">انبار *</InputLabel>
                <Select
                  labelId="wst-wh"
                  label="انبار *"
                  value={
                    wstWarehouseId === ""
                      ? ""
                      : String(wstWarehouseId)
                  }
                  onChange={(e) =>
                    setWstWarehouseId(
                      e.target.value === ""
                        ? ""
                        : Number(e.target.value),
                    )
                  }
                >
                  {warehouses.map((w) => (
                    <MenuItem
                      key={w.warehouse_id}
                      value={String(w.warehouse_id)}
                    >
                      {w.warehouse_name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <LtrTextField
                label="مقدار ضایعات *"
                size="small"
                value={wstQuantity}
                onChange={(e) => setWstQuantity(e.target.value)}
              />

              <TextField
                label="دلیل"
                size="small"
                value={wstReason}
                onChange={(e) => setWstReason(e.target.value)}
                fullWidth
              />

              <TextField
                label="یادداشت"
                size="small"
                value={wstNotes}
                onChange={(e) => setWstNotes(e.target.value)}
                fullWidth
                multiline
                minRows={2}
              />

              <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                <Button
                  variant="contained"
                  color="error"
                  onClick={() => void handleWaste()}
                  disabled={submitting}
                  startIcon={
                    submitting ? (
                      <CircularProgress size={16} color="inherit" />
                    ) : undefined
                  }
                >
                  {submitting ? "در حال ثبت..." : "ثبت ضایعات"}
                </Button>
              </Box>
            </Box>
          )}
        </Box>
      </Paper>
    </Box>
  );
}