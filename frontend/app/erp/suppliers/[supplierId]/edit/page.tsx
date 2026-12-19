"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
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
import {
  getSupplierDetail,
  updateSupplier,
} from "../../../../../src/services/suppliers";
import type { SupplierUpdatePayload } from "../../../../../src/types/supplier";

export default function EditSupplierPage() {
  const params = useParams<{ supplierId: string }>();
  const router = useRouter();
  const supplierId = Number(params.supplierId);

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

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSupplier = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError(null);
      const detail = await getSupplierDetail(supplierId);

      setSupplierName(detail.supplier_name);
      setMobile(detail.mobile ?? "");
      setPhone(detail.phone ?? "");
      setEmail(detail.email ?? "");
      setNationalId(detail.national_id ?? "");
      setEconomicCode(detail.economic_code ?? "");
      setAddress(detail.address ?? "");
      setPostalCode(detail.postal_code ?? "");
      setContactPerson(detail.contact_person ?? "");
      setNotes(detail.notes ?? "");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "دریافت اطلاعات تأمین‌کننده ناموفق بود.";
      setLoadError(message);
    } finally {
      setLoading(false);
    }
  }, [supplierId]);

  useEffect(() => {
    if (!Number.isNaN(supplierId)) {
      void loadSupplier();
    }
  }, [supplierId, loadSupplier]);

  const handleSubmit = async () => {
    setError(null);

    if (!supplierName.trim()) {
      setError("نام تأمین‌کننده الزامی است.");
      return;
    }

    const payload: SupplierUpdatePayload = {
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
    };

    try {
      setSubmitting(true);
      await updateSupplier(supplierId, payload);
      router.push(`/erp/suppliers/${supplierId}`);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "ذخیره تغییرات ناموفق بود.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (Number.isNaN(supplierId)) {
    return (
      <Alert severity="error" sx={{ borderRadius: 2 }}>
        شناسه تأمین‌کننده نامعتبر است.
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

  if (loadError) {
    return (
      <Alert
        severity="error"
        sx={{ borderRadius: 2 }}
        action={
          <Button
            color="inherit"
            size="small"
            onClick={() => void loadSupplier()}
          >
            تلاش مجدد
          </Button>
        }
      >
        {loadError}
      </Alert>
    );
  }

  return (
    <Box>
      <Button
        onClick={() => router.push(`/erp/suppliers/${supplierId}`)}
        startIcon={<ArrowForwardRounded />}
        variant="text"
        sx={{ fontSize: 11, px: 0.5, color: "text.secondary" }}
      >
        بازگشت به جزئیات تأمین‌کننده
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
        نانوا ERP / SUPPLIERS / #{supplierId} / EDIT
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
        ویرایش تأمین‌کننده
      </Typography>
      <Typography
        sx={{ mt: 0.4, mb: 3, fontSize: 12, color: "text.secondary" }}
      >
        اطلاعات تأمین‌کننده را ویرایش کنید.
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
          onClick={() => router.push(`/erp/suppliers/${supplierId}`)}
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
          {submitting ? "در حال ذخیره..." : "ذخیره تغییرات"}
        </Button>
      </Box>
    </Box>
  );
}