"use client";
import { useCallback, useEffect, useState } from "react";
import { Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography, Switch, FormControlLabel } from "@mui/material";
import { AddRounded, DeleteOutlineRounded } from "@mui/icons-material";
import { getCustomerContacts, addCustomerContact, deleteCustomerContact } from "../../services/customers";
import type { CustomerContact } from "../../types/customer";

export function CustomerContactsTab({ customerId }: { customerId: number }) {
  const [contacts, setContacts] = useState<CustomerContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ contact_name: "", position: "", mobile: "", phone: "", email: "", is_primary: false });

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError(null);
      setContacts(await getCustomerContacts(customerId));
    } catch (err: unknown) {
      setLoadError(err instanceof Error ? err.message : "خطا در دریافت مخاطبین");
    } finally {
      setLoading(false);
    }
  }, [customerId]);

  useEffect(() => {
    const timeout = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timeout);
  }, [load]);

  const handleSave = async () => {
    if (!form.contact_name) return;
    await addCustomerContact(customerId, form);
    setOpen(false);
    setForm({ contact_name: "", position: "", mobile: "", phone: "", email: "", is_primary: false });
    void load();
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("حذف شود؟")) {
      await deleteCustomerContact(customerId, id);
      void load();
    }
  };

  if (loading) return <Box sx={{ py: 4, textAlign: "center" }}><CircularProgress size={24} /></Box>;
  if (loadError) return <Alert severity="error">{loadError}</Alert>;

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
        <Typography sx={{ fontSize: 13, fontWeight: 700 }}>مخاطبین مشتری</Typography>
        <Button size="small" startIcon={<AddRounded />} variant="outlined" onClick={() => setOpen(true)}>مخاطب جدید</Button>
      </Box>

      {contacts.length === 0 ? (
        <Typography sx={{ textAlign: "center", color: "text.secondary", py: 3 }}>مخاطبی ثبت نشده است.</Typography>
      ) : (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>نام</TableCell>
              <TableCell>سمت</TableCell>
              <TableCell>موبایل</TableCell>
              <TableCell>تلفن</TableCell>
              <TableCell>وضعیت</TableCell>
              <TableCell />
            </TableRow>
          </TableHead>
          <TableBody>
            {contacts.map((c) => (
              <TableRow key={c.contact_id}>
                <TableCell>{c.contact_name}</TableCell>
                <TableCell>{c.position || "—"}</TableCell>
                <TableCell>{c.mobile || "—"}</TableCell>
                <TableCell>{c.phone || "—"}</TableCell>
                <TableCell>{c.is_primary ? "اصلی" : "—"}</TableCell>
                <TableCell>
                  <IconButton size="small" color="error" onClick={() => handleDelete(c.contact_id)}><DeleteOutlineRounded fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>مخاطب جدید</DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          <TextField label="نام و نام خانوادگی *" size="small" value={form.contact_name} onChange={(e) => setForm({ ...form, contact_name: e.target.value })} />
          <TextField label="سمت" size="small" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} />
          <Box sx={{ display: "flex", gap: 2 }}>
            <TextField label="موبایل" size="small" fullWidth value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} dir="ltr" />
            <TextField label="تلفن" size="small" fullWidth value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} dir="ltr" />
          </Box>
          <TextField label="ایمیل" size="small" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} dir="ltr" />
          <FormControlLabel control={<Switch checked={form.is_primary} onChange={(e) => setForm({ ...form, is_primary: e.target.checked })} />} label="مخاطب اصلی" />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>انصراف</Button>
          <Button variant="contained" onClick={handleSave}>ثبت</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}