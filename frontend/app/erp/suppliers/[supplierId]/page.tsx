"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowForwardRounded,
  EditRounded,
  ToggleOffRounded,
  ToggleOnRounded,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Paper,
  Typography,
} from "@mui/material";
import {
  activateSupplier,
  deactivateSupplier,
  getSupplierDetail,
} from "../../../../src/services/suppliers";
import type { Supplier } from "../../../../src/types/supplier";

function Field({
  label,
  value,
}: {
  label: string;
  value: string | null;
}) {
  return (
    <Box>
      <Typography
        sx={{
          fontSize: 10,
          fontWeight: 700,
          color: "text.secondary",
          mb: 0.4,
        }}
      >
        {label}
      </Typography>
      <Typography sx={{ fontSize: 12.5 }}>
        {value && value.length > 0 ? value : "—"}
      </Typography>
    </Box>
  );
}

export default function SupplierDetailPage() {
  const params = useParams<{ supplierId: string }>();
  const router = useRouter();
  const supplierId = Number(params.supplierId);

  const [supplier, setSupplier] = useState<Supplier | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toggling, setToggling] = useState(false);

  const loadSupplier = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const detail = await getSupplierDetail(supplierId);
      setSupplier(detail);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "دریافت اطلاعات تأمین‌کننده ناموفق بود.";
      setError(message);
      setSupplier(null);
    } finally {
      setLoading(false);
    }
  }, [supplierId]);

  useEffect(() => {
    if (!Number.isNaN(supplierId)) {
      void loadSupplier();
    }
  }, [supplierId, loadSupplier]);

  const handleToggleActive = async () => {
    if (!supplier) return;

    try {
      setToggling(true);
      const updated = supplier.is_active
        ? await deactivateSupplier(supplierId)
        : await activateSupplier(supplierId);
      setSupplier(updated);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تغییر وضعیت ناموفق بود.";
      setError(message);
    } finally {
      setToggling(false);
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

  if (error || !supplier) {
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
        {error ?? "تأمین‌کننده یافت نشد."}
      </Alert>
    );
  }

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
            نانوا ERP / SUPPLIERS / #{supplier.supplier_id}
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
            {supplier.supplier_name}
          </Typography>
        </Box>

        <Box
          sx={{ display: "flex", alignItems: "center", gap: 1 }}
        >
          <Chip
            label={supplier.is_active ? "فعال" : "غیرفعال"}
            sx={{
              fontSize: 11,
              fontWeight: 700,
              bgcolor: supplier.is_active
                ? "rgba(46, 125, 50, 0.10)"
                : "rgba(211, 47, 47, 0.10)",
              color: supplier.is_active
                ? "success.main"
                : "error.main",
            }}
          />

          <Button
            onClick={() => router.push(`/erp/suppliers/${supplierId}/edit`)}
            variant="outlined"
            startIcon={<EditRounded />}
            sx={{ minHeight: 38, px: 1.5 }}
          >
            ویرایش
          </Button>

          <Button
            onClick={() => void handleToggleActive()}
            disabled={toggling}
            variant="outlined"
            color={supplier.is_active ? "error" : "success"}
            startIcon={
              toggling ? (
                <CircularProgress size={16} color="inherit" />
              ) : supplier.is_active ? (
                <ToggleOffRounded />
              ) : (
                <ToggleOnRounded />
              )
            }
            sx={{ minHeight: 38, px: 1.5 }}
          >
            {supplier.is_active ? "غیرفعال کردن" : "فعال کردن"}
          </Button>
        </Box>
      </Box>

      <Paper
        elevation={0}
        sx={{
          mt: 2.5,
          p: 2.5,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
        }}
      >
        <Typography sx={{ fontSize: 12, fontWeight: 800, mb: 2 }}>
          اطلاعات تماس
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "1fr 1fr",
              md: "1fr 1fr 1fr",
            },
            gap: 2,
          }}
        >
          <Field label="شخص رابط" value={supplier.contact_person} />
          <Field label="موبایل" value={supplier.mobile} />
          <Field label="تلفن" value={supplier.phone} />
          <Field label="ایمیل" value={supplier.email} />
          <Field label="کد ملی" value={supplier.national_id} />
          <Field label="کد اقتصادی" value={supplier.economic_code} />
          <Field label="کد پستی" value={supplier.postal_code} />
        </Box>

        <Divider sx={{ my: 2.5 }} />

        <Field label="آدرس" value={supplier.address} />

        <Box sx={{ mt: 2 }}>
          <Field label="یادداشت" value={supplier.notes} />
        </Box>
      </Paper>
    </Box>
  );
}