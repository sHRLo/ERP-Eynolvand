"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AddRounded,
  RefreshRounded,
  EditRounded,
  ToggleOnRounded,
  ToggleOffRounded,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Switch,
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
  activateWarehouse,
  createWarehouse,
  deactivateWarehouse,
  getWarehouses,
  updateWarehouse,
} from "../../../src/services/warehouses";
import type { Warehouse } from "../../../src/types/warehouse";

const WAREHOUSE_TYPES = [
  { value: "raw_material", label: "مواد اولیه" },
  { value: "finished_goods", label: "محصولات نهایی" },
  { value: "packaging", label: "بسته‌بندی" },
  { value: "general", label: "عمومی" },
];

export default function WarehousesPage() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Warehouse | null>(null);
  const [form, setForm] = useState({
    warehouse_name: "",
    warehouse_type: "general",
    branch_id: "" as number | "",
    is_active: true,
  });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setWarehouses(await getWarehouses(false));
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در دریافت انبارها");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      warehouse_name: "",
      warehouse_type: "general",
      branch_id: "",
      is_active: true,
    });
    setDialogOpen(true);
  };

  const openEdit = (wh: Warehouse) => {
    setEditing(wh);
    setForm({
      warehouse_name: wh.warehouse_name,
      warehouse_type: wh.warehouse_type,
      branch_id: wh.branch_id ?? "",
      is_active: wh.is_active,
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.warehouse_name.trim()) {
      setError("نام انبار الزامی است");
      return;
    }
    try {
      setSaving(true);
      const payload = {
        warehouse_name: form.warehouse_name.trim(),
        warehouse_type: form.warehouse_type,
        branch_id: form.branch_id === "" ? null : Number(form.branch_id),
        is_active: form.is_active,
      };
      if (editing) {
        await updateWarehouse(editing.warehouse_id, payload);
      } else {
        await createWarehouse(payload);
      }
      setDialogOpen(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "ذخیره ناموفق بود");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (wh: Warehouse) => {
    try {
      if (wh.is_active) await deactivateWarehouse(wh.warehouse_id);
      else await activateWarehouse(wh.warehouse_id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "تغییر وضعیت ناموفق بود");
    }
  };

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2 }}>
        <Box>
          <Typography sx={{ fontSize: 9, fontWeight: 800, letterSpacing: 1.5, color: "secondary.main" }}>
            نانوا ERP / WAREHOUSES
          </Typography>
          <Typography component="h1" sx={{ mt: 0.7, fontSize: { xs: 24, md: 30 }, fontWeight: 800 }}>
            مدیریت انبارها
          </Typography>
          <Typography sx={{ mt: 0.6, fontSize: 12, color: "text.secondary" }}>
            ایجاد، ویرایش و غیرفعال‌سازی انبارها
          </Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button onClick={() => void load()} startIcon={<RefreshRounded />} variant="text">بروزرسانی</Button>
          <Button onClick={openCreate} startIcon={<AddRounded />} variant="contained">انبار جدید</Button>
        </Box>
      </Box>

      {error && <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>{error}</Alert>}

      <Paper elevation={0} sx={{ mt: 2.5, border: "1px solid", borderColor: "divider", borderRadius: 2, overflow: "hidden" }}>
        {loading ? (
          <Box sx={{ py: 6, textAlign: "center" }}><CircularProgress /></Box>
        ) : warehouses.length === 0 ? (
          <Typography sx={{ py: 5, textAlign: "center", color: "text.secondary", fontSize: 12 }}>
            انباری ثبت نشده است.
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontSize: 11, fontWeight: 700 }}>نام</TableCell>
                  <TableCell sx={{ fontSize: 11, fontWeight: 700 }}>نوع</TableCell>
                  <TableCell sx={{ fontSize: 11, fontWeight: 700 }}>شعبه</TableCell>
                  <TableCell sx={{ fontSize: 11, fontWeight: 700 }}>وضعیت</TableCell>
                  <TableCell sx={{ fontSize: 11, fontWeight: 700 }} align="left">عملیات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {warehouses.map((wh) => {
                  const typeLabel = WAREHOUSE_TYPES.find((t) => t.value === wh.warehouse_type)?.label ?? wh.warehouse_type;
                  return (
                    <TableRow key={wh.warehouse_id}>
                      <TableCell sx={{ fontSize: 12, fontWeight: 700 }}>{wh.warehouse_name}</TableCell>
                      <TableCell sx={{ fontSize: 11 }}>{typeLabel}</TableCell>
                      <TableCell sx={{ fontSize: 11, color: "text.secondary" }}>{wh.branch_id ?? "—"}</TableCell>
                      <TableCell>
                        <Chip
                          label={wh.is_active ? "فعال" : "غیرفعال"}
                          size="small"
                          sx={{
                            fontSize: 10, height: 22, fontWeight: 700,
                            bgcolor: wh.is_active ? "rgba(46, 125, 50, 0.10)" : "rgba(211, 47, 47, 0.10)",
                            color: wh.is_active ? "success.main" : "error.main",
                          }}
                        />
                      </TableCell>
                      <TableCell align="left">
                        <Button size="small" startIcon={<EditRounded />} onClick={() => openEdit(wh)} sx={{ fontSize: 11 }}>
                          ویرایش
                        </Button>
                        <Button
                          size="small"
                          startIcon={wh.is_active ? <ToggleOffRounded /> : <ToggleOnRounded />}
                          color={wh.is_active ? "error" : "success"}
                          onClick={() => void handleToggle(wh)}
                          sx={{ fontSize: 11 }}
                        >
                          {wh.is_active ? "غیرفعال" : "فعال"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {/* Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle sx={{ fontSize: 14, fontWeight: 800 }}>
          {editing ? "ویرایش انبار" : "انبار جدید"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            <TextField
              label="نام انبار *"
              size="small"
              fullWidth
              value={form.warehouse_name}
              onChange={(e) => setForm({ ...form, warehouse_name: e.target.value })}
            />
            <FormControl size="small" fullWidth>
              <InputLabel>نوع انبار</InputLabel>
              <Select
                label="نوع انبار"
                value={form.warehouse_type}
                onChange={(e) => setForm({ ...form, warehouse_type: e.target.value })}
              >
                {WAREHOUSE_TYPES.map((t) => (
                  <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="شناسه شعبه (اختیاری)"
              size="small"
              fullWidth
              type="number"
              value={form.branch_id === "" ? "" : String(form.branch_id)}
              onChange={(e) =>
                setForm({ ...form, branch_id: e.target.value === "" ? "" : Number(e.target.value) })
              }
              slotProps={{ htmlInput: { dir: "ltr" } }}
            />
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Switch checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
              <Typography sx={{ fontSize: 12 }}>{form.is_active ? "فعال" : "غیرفعال"}</Typography>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDialogOpen(false)} disabled={saving}>انصراف</Button>
          <Button onClick={() => void handleSave()} disabled={saving} variant="contained">
            {saving ? "در حال ذخیره..." : "ذخیره"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}