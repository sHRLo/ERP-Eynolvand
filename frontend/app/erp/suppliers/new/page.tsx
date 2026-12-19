"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowForwardRounded } from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import { createSupplier } from "../../../../src/services/suppliers";
import type { SupplierCreatePayload } from "../../../../src/types/supplier";

export default function NewSupplierPage() {
  const router = useRouter();

  const [supplierName, setSupplierName] = useState("");
  const [mobile, setMobile] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [nationalId, setNationalId] = useState("");
  const [economicCode, setEconomicCode] = useState("");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setError(null);

    if (!supplierName.trim()) {
      setError("نام تأمین‌کننده الزامی است.");
      return;
    }

    const payload: SupplierCreatePayload = {
      supplier_name: supplierName.trim(),
      mobile: mobile.trim() || null,
      phone: phone.trim() || null,
      email: email.trim() || null,
      national_id: nationalId.trim() || null,
      economic_code: economicCode.trim() || null,
      address: address.trim() || null,
      postal_code: postalCode.trim() || null,
      contact_person: contactPerson.trim() || null,
      notes: notes.trim() || null,
      is_active: true,
    };

    try {
      setSubmitting(true);
      const created = await createSupplier(payload);
      router.push(`/erp/suppliers/${created.supplier_id}`);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "ثبت تأمین‌کننده ناموفق بود.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box>
      <Button
        onClick={() => router.push("/erp/suppliers")}
        startIcon={<ArrowForwardRounded />}
        variant="text"
        sx={{ fontSize: 11, px: 0.5, color: "text.secondary" }}
      >
        بازگشت به فهرست تأمین‌کنندگان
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
        نانوا ERP / SUPPLIERS / NEW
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
        تأمین‌کننده جدید
      </Typography>
      <Typography
        sx={{ mt: 0.4, mb: 3, fontSize: 12, color: "text.secondary" }}
      >
        اطلاعات تأمین‌کننده را وارد کنید.
      </Typography>

      {error ? (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      ) : null}

      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
        }}
      >
        <Typography sx={{ fontSize: 12, fontWeight: 800, mb: 2 }}>
          اطلاعات اصلی
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
            gap: 2,
          }}
        >
          <TextField
            label="نام تأمین‌کننده *"
            size="small"
            value={supplierName}
            onChange={(e) => setSupplierName(e.target.value)}
            fullWidth
          />
          <TextField
            label="شخص رابط"
            size="small"
            value={contactPerson}
            onChange={(e) => setContactPerson(e.target.value)}
            fullWidth
          />
          <TextField
            label="موبایل"
            size="small"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            fullWidth
            slotProps={{ htmlInput: { dir: "ltr" } }}
          />
          <TextField
            label="تلفن"
            size="small"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            fullWidth
            slotProps={{ htmlInput: { dir: "ltr" } }}
          />
          <TextField
            label="ایمیل"
            size="small"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            fullWidth
            slotProps={{ htmlInput: { dir: "ltr" } }}
          />
          <TextField
            label="کد ملی"
            size="small"
            value={nationalId}
            onChange={(e) => setNationalId(e.target.value)}
            fullWidth
            slotProps={{ htmlInput: { dir: "ltr" } }}
          />
          <TextField
            label="کد اقتصادی"
            size="small"
            value={economicCode}
            onChange={(e) => setEconomicCode(e.target.value)}
            fullWidth
            slotProps={{ htmlInput: { dir: "ltr" } }}
          />
          <TextField
            label="کد پستی"
            size="small"
            value={postalCode}
            onChange={(e) => setPostalCode(e.target.value)}
            fullWidth
            slotProps={{ htmlInput: { dir: "ltr" } }}
          />
        </Box>

        <Divider sx={{ my: 2.5 }} />

        <TextField
          label="آدرس"
          size="small"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          fullWidth
          multiline
          minRows={2}
        />

        <TextField
          label="یادداشت"
          size="small"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          fullWidth
          multiline
          minRows={2}
          sx={{ mt: 2 }}
        />
      </Paper>

      <Box
        sx={{ mt: 3, display: "flex", justifyContent: "flex-end", gap: 1.2 }}
      >
        <Button
          variant="text"
          onClick={() => router.push("/erp/suppliers")}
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
          {submitting ? "در حال ثبت..." : "ثبت تأمین‌کننده"}
        </Button>
      </Box>
    </Box>
  );
}