"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowForwardRounded, SaveRounded, RefreshRounded } from "@mui/icons-material";
import {
  Alert,
  Autocomplete,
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
import { getProducts } from "../../../../src/services/products";
import {
  getInventoryBalances,
  getInventoryWarehouses,
  setInitialStock,
} from "../../../../src/services/inventory";
import LtrTextField from "../../../../src/components/LtrTextField";
import type { Product, ProductType } from "../../../../src/types/product";
import type {
  InventoryBalance,
  InventoryWarehouseOption,
} from "../../../../src/types/inventory";

interface EditState {
  quantity: string;
  unit_cost: string;
}

// فرمت کردن عدد برای نمایش توی input (با کاما)
function formatInputNumber(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "0";
  const n = Number(value);
  if (Number.isNaN(n)) return "0";
  return n.toLocaleString("en-US", { maximumFractionDigits: 6 });
}

// تبدیل رشته‌ی شامل کاما به عدد
function parseInputNumber(value: string): number {
  const clean = value.replace(/,/g, "");
  const n = Number(clean);
  return Number.isNaN(n) ? 0 : n;
}

// فرمت نمایش اعداد توی جدول
function formatDisplayNumber(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  const n = Number(value);
  if (Number.isNaN(n)) return "—";
  return n.toLocaleString("fa-IR", { maximumFractionDigits: 3 });
}

export default function InitialStockPage() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<InventoryWarehouseOption[]>([]);
  const [balances, setBalances] = useState<InventoryBalance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [selectedWarehouse, setSelectedWarehouse] =
    useState<InventoryWarehouseOption | null>(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<ProductType | "">("raw_material");
  const [edits, setEdits] = useState<Record<number, EditState>>({});
  const [notes, setNotes] = useState("موجودی اول دوره");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    if (!selectedWarehouse) return;
    try {
      setLoading(true);
      setError(null);

      const [productsRes, balancesRes] = await Promise.all([
        getProducts({ active_only: true, limit: 500 }),
        getInventoryBalances({
          warehouse_id: selectedWarehouse.warehouse_id,
          skip: 0,
          limit: 500,
        }),
      ]);

      setProducts(productsRes.items);
      setBalances(balancesRes.items);

      const initialEdits: Record<number, EditState> = {};
      for (const p of productsRes.items) {
        const bal = balancesRes.items.find((b) => b.product_id === p.product_id);
        initialEdits[p.product_id] = {
          quantity: bal ? formatInputNumber(bal.quantity) : "0",
          unit_cost: bal ? formatInputNumber(bal.highest_cost) : "0",
        };
      }
      setEdits(initialEdits);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در دریافت اطلاعات");
    } finally {
      setLoading(false);
    }
  }, [selectedWarehouse]);

  useEffect(() => {
    let cancelled = false;
    async function loadWarehouses() {
      try {
        const list = await getInventoryWarehouses();
        if (cancelled) return;
        setWarehouses(list);
        if (list.length > 0) setSelectedWarehouse(list[0]);
      } catch {
        // silent
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadWarehouses();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (selectedWarehouse) void loadData();
  }, [selectedWarehouse, loadData]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (typeFilter && p.product_type !== typeFilter) return false;
      if (search.trim()) {
        const term = search.trim().toLowerCase();
        return (
          p.product_name.toLowerCase().includes(term) ||
          (p.barcode ?? "").toLowerCase().includes(term)
        );
      }
      return true;
    });
  }, [products, typeFilter, search]);

  const changedCount = useMemo(() => {
    let count = 0;
    for (const p of filteredProducts) {
      const bal = balances.find((b) => b.product_id === p.product_id);
      const edit = edits[p.product_id];
      if (!edit) continue;
      const oldQty = bal ? Number(bal.quantity) : 0;
      const newQty = parseInputNumber(edit.quantity);
      const oldCost = bal ? Number(bal.highest_cost) : 0;
      const newCost = parseInputNumber(edit.unit_cost);
      if (oldQty !== newQty || oldCost !== newCost) count++;
    }
    return count;
  }, [filteredProducts, balances, edits]);

  const updateEdit = (productId: number, field: keyof EditState, value: string) => {
    setEdits((prev) => ({
      ...prev,
      [productId]: { ...prev[productId], [field]: value },
    }));
  };

  const handleSave = async () => {
    if (!selectedWarehouse) return;
    setError(null);
    setSuccess(null);

    const items = filteredProducts
      .map((p) => {
        const edit = edits[p.product_id];
        if (!edit) return null;
        const bal = balances.find((b) => b.product_id === p.product_id);
        const oldQty = bal ? Number(bal.quantity) : 0;
        const oldCost = bal ? Number(bal.highest_cost) : 0;
        const newQty = parseInputNumber(edit.quantity);
        const newCost = parseInputNumber(edit.unit_cost);
        if (oldQty === newQty && oldCost === newCost) return null;
        return {
          product_id: p.product_id,
          warehouse_id: selectedWarehouse.warehouse_id,
          quantity: newQty,
          unit_cost: newCost,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    if (items.length === 0) {
      setError("هیچ تغییری وجود ندارد.");
      return;
    }

    try {
      setSaving(true);
      await setInitialStock({ items, notes: notes.trim() || null });
      setSuccess(`${items.length.toLocaleString("fa-IR")} محصول با موفقیت ذخیره شد.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "ذخیره ناموفق بود.");
    } finally {
      setSaving(false);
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

      <Box sx={{ mt: 1, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2 }}>
        <Box>
          <Typography sx={{ fontSize: 9, fontWeight: 800, letterSpacing: 1.5, color: "secondary.main" }}>
            نانوا ERP / INVENTORY / INITIAL STOCK
          </Typography>
          <Typography component="h1" sx={{ mt: 0.7, fontSize: { xs: 24, md: 30 }, fontWeight: 800 }}>
            موجودی اول دوره
          </Typography>
          <Typography sx={{ mt: 0.6, fontSize: 12, color: "text.secondary" }}>
            ثبت گروهی موجودی و قیمت خرید
          </Typography>
        </Box>
        <Button onClick={() => void loadData()} variant="text" startIcon={<RefreshRounded />}>
          بروزرسانی
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mt: 2, borderRadius: 2 }}>{success}</Alert>}

      <Paper elevation={0} sx={{ mt: 2.5, p: 1.5, border: "1px solid", borderColor: "divider", borderRadius: 2, display: "flex", gap: 1.5, flexWrap: "wrap", alignItems: "center" }}>
        <Autocomplete
          options={warehouses}
          getOptionLabel={(w) => w.warehouse_name}
          value={selectedWarehouse}
          onChange={(_, v) => setSelectedWarehouse(v)}
          sx={{ minWidth: 220 }}
          renderInput={(params) => <TextField {...params} label="انبار" size="small" />}
        />

        <TextField
          placeholder="جستجو..."
          size="small"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ flex: "1 1 200px", minWidth: 180 }}
        />

        <TextField
          select
          size="small"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as ProductType | "")}
          sx={{ minWidth: 180 }}
        >
          <MenuItem value="">همه انواع</MenuItem>
          <MenuItem value="raw_material">مواد اولیه</MenuItem>
          <MenuItem value="finished_good">محصول نهایی</MenuItem>
          <MenuItem value="packaging">بسته‌بندی</MenuItem>
        </TextField>
      </Paper>

      <Paper elevation={0} sx={{ mt: 2, border: "1px solid", borderColor: "divider", borderRadius: 2, overflow: "hidden" }}>
        {loading ? (
          <Box sx={{ py: 6, display: "grid", placeItems: "center" }}>
            <CircularProgress size={26} />
          </Box>
        ) : filteredProducts.length === 0 ? (
          <Typography sx={{ fontSize: 12, color: "text.secondary", textAlign: "center", py: 5 }}>
            محصولی یافت نشد.
          </Typography>
        ) : (
          <TableContainer sx={{ maxHeight: 600 }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontSize: 11, fontWeight: 700 }}>محصول</TableCell>
                  <TableCell sx={{ fontSize: 11, fontWeight: 700, textAlign: "right" }}>موجودی فعلی</TableCell>
                  <TableCell sx={{ fontSize: 11, fontWeight: 700, textAlign: "right" }}>موجودی جدید</TableCell>
                  <TableCell sx={{ fontSize: 11, fontWeight: 700, textAlign: "right" }}> قیمت خرید (ریال)</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredProducts.map((p) => {
                  const bal = balances.find((b) => b.product_id === p.product_id);
                  const edit = edits[p.product_id] ?? { quantity: "0", unit_cost: "0" };
                  return (
                    <TableRow key={p.product_id}>
                      <TableCell sx={{ fontSize: 12, fontWeight: 700 }}>
                        {p.product_name}
                        {p.unit_name && (
                          <Typography component="span" sx={{ fontSize: 10, color: "text.secondary", mr: 1 }}>
                            ({p.unit_name})
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell sx={{ fontSize: 11, textAlign: "right", color: "text.secondary" }}>
                        {bal ? formatDisplayNumber(bal.quantity) : "0"}
                      </TableCell>
                      <TableCell sx={{ textAlign: "right" }}>
                        <LtrTextField
                          size="small"
                          value={edit.quantity}
                          onChange={(e) => updateEdit(p.product_id, "quantity", e.target.value)}
                          sx={{ width: 100 }}
                        />
                      </TableCell>
                      <TableCell sx={{ textAlign: "right" }}>
                        <LtrTextField
                          size="small"
                          value={edit.unit_cost}
                          onChange={(e) => updateEdit(p.product_id, "unit_cost", e.target.value)}
                          sx={{ width: 120 }}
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

      <Paper elevation={0} sx={{ mt: 2, p: 2, border: "1px solid", borderColor: "divider", borderRadius: 2, display: "flex", flexDirection: "column", gap: 2 }}>
        <TextField label="یادداشت" size="small" value={notes} onChange={(e) => setNotes(e.target.value)} fullWidth />
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography sx={{ fontSize: 12 }}>{changedCount.toLocaleString("fa-IR")} محصول تغییر کرده است.</Typography>
          <Button
            variant="contained"
            onClick={() => void handleSave()}
            disabled={saving || changedCount === 0}
            startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveRounded />}
          >
            {saving ? "در حال ذخیره..." : `ذخیره (${changedCount.toLocaleString("fa-IR")})`}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}