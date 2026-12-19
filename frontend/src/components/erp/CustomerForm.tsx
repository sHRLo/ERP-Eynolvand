"use client";

import { useEffect, useState } from "react";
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
  TextField,
  Typography,
} from "@mui/material";
import {
  getCustomerTypes,
  getCustomers,
} from "../../services/customers";
import type {
  Customer,
  CustomerCreatePayload,
  CustomerType,
} from "../../types/customer";

interface CustomerFormProps {
  initialCustomer?: Customer;
  submitLabel: string;
  submittingLabel: string;
  onSubmit: (payload: CustomerCreatePayload) => Promise<void>;
  onCancel: () => void;
}

interface FormState {
  customer_name: string;
  mobile: string;
  phone: string;
  email: string;
  national_id: string;
  address: string;
  customer_type_id: number | "";
  referrer_customer_id: number | "";
  referral_source: string;
  description: string;
}

const EMPTY_FORM: FormState = {
  customer_name: "",
  mobile: "",
  phone: "",
  email: "",
  national_id: "",
  address: "",
  customer_type_id: "",
  referrer_customer_id: "",
  referral_source: "",
  description: "",
};

export function CustomerForm({
  initialCustomer,
  submitLabel,
  submittingLabel,
  onSubmit,
  onCancel,
}: CustomerFormProps) {
  const [values, setValues] = useState<FormState>(() =>
    initialCustomer
      ? {
          customer_name: initialCustomer.customer_name ?? "",
          mobile: initialCustomer.mobile ?? "",
          phone: initialCustomer.phone ?? "",
          email: initialCustomer.email ?? "",
          national_id: initialCustomer.national_id ?? "",
          address: initialCustomer.address ?? "",
          customer_type_id:
            initialCustomer.customer_type_id ?? "",
          referrer_customer_id:
            initialCustomer.referrer_customer_id ?? "",
          referral_source:
            initialCustomer.referral_source ?? "",
          description: initialCustomer.description ?? "",
        }
      : EMPTY_FORM,
  );

  const [types, setTypes] = useState<CustomerType[]>([]);
  const [referrers, setReferrers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [typeList, customerList] = await Promise.all([
          getCustomerTypes().catch(() => []),
          getCustomers({ active_only: true, limit: 200 }).catch(
            () => ({ items: [], total: 0, skip: 0, limit: 0, has_more: false })
          ),
        ]);
        if (cancelled) return;
        setTypes(typeList);
        // حذف خود مشتری از لیست معرف‌ها
        setReferrers(
          customerList.items.filter(
            (c) => c.customer_id !== initialCustomer?.customer_id
          )
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [initialCustomer]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!values.customer_name.trim()) {
      setError("نام مشتری الزامی است.");
      return;
    }

    try {
      setSubmitting(true);
      await onSubmit({
        customer_name: values.customer_name.trim(),
        mobile: values.mobile.trim() || null,
        phone: values.phone.trim() || null,
        email: values.email.trim() || null,
        national_id: values.national_id.trim() || null,
        address: values.address.trim() || null,
        customer_type_id:
          values.customer_type_id === ""
            ? null
            : Number(values.customer_type_id),
        referrer_customer_id:
          values.referrer_customer_id === ""
            ? null
            : Number(values.referrer_customer_id),
        referral_source: values.referral_source.trim() || null,
        description: values.description.trim() || null,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ثبت مشتری ناموفق بود."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const selectedReferrer =
    referrers.find(
      (c) => c.customer_id === Number(values.referrer_customer_id)
    ) ?? null;

  return (
    <Paper
      component="form"
      onSubmit={handleSubmit}
      elevation={0}
      sx={{
        p: 2.5,
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2,
      }}
    >
      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
          gap: 2,
        }}
      >
        <TextField
          label="نام مشتری *"
          value={values.customer_name}
          onChange={(e) =>
            setValues((v) => ({ ...v, customer_name: e.target.value }))
          }
          size="small"
          fullWidth
        />
        <TextField
          label="موبایل"
          value={values.mobile}
          onChange={(e) =>
            setValues((v) => ({ ...v, mobile: e.target.value }))
          }
          size="small"
          fullWidth
          slotProps={{ htmlInput: { dir: "ltr" } }}
        />
        <TextField
          label="تلفن"
          value={values.phone}
          onChange={(e) =>
            setValues((v) => ({ ...v, phone: e.target.value }))
          }
          size="small"
          fullWidth
          slotProps={{ htmlInput: { dir: "ltr" } }}
        />
        <TextField
          label="ایمیل"
          value={values.email}
          onChange={(e) =>
            setValues((v) => ({ ...v, email: e.target.value }))
          }
          size="small"
          fullWidth
          slotProps={{ htmlInput: { dir: "ltr" } }}
        />
        <TextField
          label="کد ملی"
          value={values.national_id}
          onChange={(e) =>
            setValues((v) => ({ ...v, national_id: e.target.value }))
          }
          size="small"
          fullWidth
          slotProps={{ htmlInput: { dir: "ltr" } }}
        />
        <FormControl size="small" fullWidth>
          <InputLabel id="type-label">نوع مشتری</InputLabel>
          <Select
            labelId="type-label"
            label="نوع مشتری"
            value={
              values.customer_type_id === ""
                ? ""
                : String(values.customer_type_id)
            }
            onChange={(e) =>
              setValues((v) => ({
                ...v,
                customer_type_id:
                  e.target.value === "" ? "" : Number(e.target.value),
              }))
            }
          >
            <MenuItem value="">—</MenuItem>
            {types.map((t) => (
              <MenuItem
                key={t.customer_type_id}
                value={String(t.customer_type_id)}
              >
                {t.type_name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <TextField
          label="آدرس"
          value={values.address}
          onChange={(e) =>
            setValues((v) => ({ ...v, address: e.target.value }))
          }
          size="small"
          fullWidth
          multiline
          minRows={2}
          sx={{ gridColumn: { sm: "1 / -1" } }}
        />
      </Box>

      <Divider sx={{ my: 2.5 }} />

      <Typography sx={{ fontSize: 12, fontWeight: 800, mb: 2 }}>
        معرفی و باشگاه مشتریان
      </Typography>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
          gap: 2,
        }}
      >
        <Autocomplete
          options={referrers}
          getOptionLabel={(c) => `${c.customer_name} (${c.mobile ?? "—"})`}
          value={selectedReferrer}
          onChange={(_, value) =>
            setValues((v) => ({
              ...v,
              referrer_customer_id: value ? value.customer_id : "",
            }))
          }
          loading={loading}
          renderInput={(params) => (
            <TextField
              {...params}
              label="معرف (مشتری فعلی)"
              size="small"
              helperText="اگر مشتری دیگری این شخص را معرفی کرده"
            />
          )}
        />
        <TextField
          label="منبع آشنایی"
          value={values.referral_source}
          onChange={(e) =>
            setValues((v) => ({
              ...v,
              referral_source: e.target.value,
            }))
          }
          size="small"
          fullWidth
          placeholder="مثلاً: اینستاگرام، رهگذر، دوست..."
          helperText="اگر معرف از لیست بالا انتخاب شد، این فیلد هم پر می‌شود"
        />
      </Box>

      <TextField
        label="توضیحات"
        value={values.description}
        onChange={(e) =>
          setValues((v) => ({ ...v, description: e.target.value }))
        }
        size="small"
        fullWidth
        multiline
        minRows={2}
        sx={{ mt: 2 }}
      />

      <Box
        sx={{
          mt: 3,
          display: "flex",
          justifyContent: "flex-end",
          gap: 1.2,
        }}
      >
        <Button variant="text" onClick={onCancel} disabled={submitting}>
          انصراف
        </Button>
        <Button
          type="submit"
          variant="contained"
          disabled={submitting}
          startIcon={
            submitting ? (
              <CircularProgress size={16} color="inherit" />
            ) : undefined
          }
        >
          {submitting ? submittingLabel : submitLabel}
        </Button>
      </Box>
    </Paper>
  );
}