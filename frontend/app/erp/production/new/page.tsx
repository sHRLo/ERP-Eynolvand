"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import { ArrowForwardRounded } from "@mui/icons-material";
import { getProducts } from "../../../../src/services/products";
import { getWarehouses } from "../../../../src/services/warehouses";
import { createProductionOrder } from "../../../../src/services/production";
import LtrTextField from "../../../../src/components/LtrTextField";
import type { Product } from "../../../../src/types/product";
import type { Warehouse } from "../../../../src/types/warehouse";

export default function NewProductionOrderPage() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedWarehouse, setSelectedWarehouse] =
    useState<Warehouse | null>(null);
  const [plannedQuantity, setPlannedQuantity] = useState("1");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [productsRes, warehousesRes] = await Promise.all([
          getProducts({ active_only: true, limit: 200 }),
          getWarehouses(true),
        ]);
        if (cancelled) return;
        setProducts(productsRes.items);
        setWarehouses(warehousesRes);
        if (warehousesRes.length > 0) {
          setSelectedWarehouse(warehousesRes[0]);
        }
      } catch {
        // silent
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async () => {
    setError(null);

    if (!selectedProduct) {
      setError("محصول را انتخاب کنید.");
      return;
    }
    if (!selectedWarehouse) {
      setError("انبار را انتخاب کنید.");
      return;
    }
    const qty = Number(plannedQuantity);
    if (Number.isNaN(qty) || qty <= 0) {
      setError("مقدار برنامه‌ریزی باید بزرگ‌تر از صفر باشد.");
      return;
    }

    try {
      setSubmitting(true);
      const created = await createProductionOrder({
        product_id: selectedProduct.product_id,
        warehouse_id: selectedWarehouse.warehouse_id,
        planned_quantity: qty,
        notes: notes.trim() || null,
      });
      router.push(`/erp/production/${created.production_order_id}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ثبت سفارش تولید ناموفق بود.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ minHeight: 300, display: "grid", placeItems: "center" }}>
        <CircularProgress size={28} color="secondary" />
      </Box>
    );
  }

  return (
    <Box>
      <Button
        onClick={() => router.push("/erp/production")}
        startIcon={<ArrowForwardRounded />}
        variant="text"
        sx={{ fontSize: 11, px: 0.5, color: "text.secondary" }}
      >
        بازگشت به فهرست تولید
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
        نانوا ERP / PRODUCTION / NEW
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
        سفارش تولید جدید
      </Typography>
      <Typography
        sx={{ mt: 0.4, mb: 3, fontSize: 12, color: "text.secondary" }}
      >
        با انتخاب محصول، مواد اولیه به‌طور خودکار از رسپی محاسبه می‌شوند.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
        }}
      >
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Autocomplete
            options={products}
            getOptionLabel={(p) => p.product_name}
            value={selectedProduct}
            onChange={(_, v) => setSelectedProduct(v)}
            renderInput={(params) => (
              <TextField
                {...params}
                label="محصول نهایی *"
                size="small"
              />
            )}
          />

          <Autocomplete
            options={warehouses}
            getOptionLabel={(w) => w.warehouse_name}
            value={selectedWarehouse}
            onChange={(_, v) => setSelectedWarehouse(v)}
            renderInput={(params) => (
              <TextField {...params} label="انبار *" size="small" />
            )}
          />

          <LtrTextField
            label="مقدار برنامه‌ریزی *"
            size="small"
            value={plannedQuantity}
            onChange={(e) => setPlannedQuantity(e.target.value)}
          />

          <TextField
            label="یادداشت"
            size="small"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            multiline
            minRows={2}
            fullWidth
          />
        </Box>
      </Paper>

      <Box
        sx={{ mt: 3, display: "flex", justifyContent: "flex-end", gap: 1.2 }}
      >
        <Button
          variant="text"
          onClick={() => router.push("/erp/production")}
          disabled={submitting}
        >
          انصراف
        </Button>
        <Button
          variant="contained"
          onClick={() => void handleSubmit()}
          disabled={submitting}
          startIcon={
            submitting ? (
              <CircularProgress size={16} color="inherit" />
            ) : undefined
          }
        >
          {submitting ? "در حال ثبت..." : "ثبت سفارش"}
        </Button>
      </Box>
    </Box>
  );
}