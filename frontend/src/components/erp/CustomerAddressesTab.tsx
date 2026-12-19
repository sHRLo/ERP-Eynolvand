"use client";
import { useCallback, useEffect, useState } from "react";
import { Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography, Switch, FormControlLabel } from "@mui/material";
import { AddRounded, DeleteOutlineRounded } from "@mui/icons-material";
import { getCustomerAddresses, addCustomerAddress, deleteCustomerAddress } from "../../services/customers";
import type { CustomerAddress } from "../../types/customer";

export function CustomerAddressesTab({ customerId }: { customerId: number }) {
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ address_title: "", address: "", province: "", city: "", postal_code: "", is_default: false });

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError(null);
      setAddresses(await getCustomerAddresses(customerId));
    } catch (err: unknown) {
      setLoadError(err instanceof Error ? err.message : "خطا در دریافت آدرس‌ها");
    } finally {
      setLoading(false);
    }
  }, [customerId]);

  useEffect(() => {
    const timeout = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timeout);
  }, [load]);

  const handleSave = async () => {
    if (!form.address) return;
    await addCustomerAddress(customerId, form);
    setOpen(false);
    setForm({ address_title: "", address: "", province: "", city: "", postal_code: "", is_default: false });
    void load();
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("حذف شود؟")) {
      await deleteCustomerAddress(customerId, id);
      void load();
    }
  };

  if (loading) return <Box sx={{ py: 4, textAlign: "center" }}><CircularProgress size={24} /></Box>;
  if (loadError) return <Alert severity="error">{loadError}</Alert>;

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
        <Typography sx={{ fontSize: 13, fontWeight: 700 }}>آدرس‌های مشتری</Typography>
        <Button size="small" startIcon={<AddRounded />} variant="outlined" onClick={() => setOpen(true)}>آدرس جدید</Button>
      </Box>

      {addresses.length === 0 ? (
        <Typography sx={{ textAlign: "center", color: "text.secondary", py: 3 }}>آدرسی ثبت نشده است.</Typography>
      ) : (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>عنوان</TableCell>
              <TableCell>آدرس</TableCell>
              <TableCell>شهر</TableCell>
              <TableCell>کد پستی</TableCell>
              <TableCell>وضعیت</TableCell>
              <TableCell />
            </TableRow>
          </TableHead>
          <TableBody>
            {addresses.map((a) => (
              <TableRow key={a.address_id}>
                <TableCell>{a.address_title || "—"}</TableCell>
                <TableCell>{a.address}</TableCell>
                <TableCell>{a.city || "—"}</TableCell>
                <TableCell>{a.postal_code || "—"}</TableCell>
                <TableCell>{a.is_default ? "پیش‌فرض" : "—"}</TableCell>
                <TableCell>
                  <IconButton size="small" color="error" onClick={() => handleDelete(a.address_id)}><DeleteOutlineRounded fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>آدرس جدید</DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          <TextField label="عنوان (مثلاً خانه، محل کار)" size="small" value={form.address_title} onChange={(e) => setForm({ ...form, address_title: e.target.value })} />
          <TextField label="آدرس کامل *" size="small" multiline minRows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <Box sx={{ display: "flex", gap: 2 }}>
            <TextField label="استان" size="small" fullWidth value={form.province} onChange={(e) => setForm({ ...form, province: e.target.value })} />
            <TextField label="شهر" size="small" fullWidth value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </Box>
          <TextField label="کد پستی" size="small" value={form.postal_code} onChange={(e) => setForm({ ...form, postal_code: e.target.value })} />
          <FormControlLabel control={<Switch checked={form.is_default} onChange={(e) => setForm({ ...form, is_default: e.target.checked })} />} label="آدرس پیش‌فرض" />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>انصراف</Button>
          <Button variant="contained" onClick={handleSave}>ثبت</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}