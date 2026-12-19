"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Typography,
} from "@mui/material";
import { CustomerForm } from "../../../../../src/components/erp/CustomerForm";
import {
  getCustomerDetail,
  updateCustomer,
} from "../../../../../src/services/customers";
import type {
  CustomerCreatePayload,
  CustomerDetail,
} from "../../../../../src/types/customer";

export default function EditCustomerPage() {
  const params = useParams<{ customerId: string }>();
  const router = useRouter();

  const customerId = Number(params.customerId);

  const [customer, setCustomer] =
    useState<CustomerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<
    string | null
  >(null);

  const loadCustomer = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const detail = await getCustomerDetail(
        customerId,
      );

      setCustomer(detail);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "دریافت اطلاعات مشتری ناموفق بود.";

      setError(message);
      setCustomer(null);
    } finally {
      setLoading(false);
    }
  }, [customerId]);

  useEffect(() => {
    if (!Number.isNaN(customerId)) {
      void loadCustomer();
    }
  }, [customerId, loadCustomer]);

  const handleSubmit = async (
    payload: CustomerCreatePayload,
  ) => {
    await updateCustomer(customerId, payload);
    router.push(`/erp/customers/${customerId}`);
  };

  if (Number.isNaN(customerId)) {
    return (
      <Alert
        severity="error"
        sx={{ borderRadius: 2 }}
      >
        شناسه مشتری نامعتبر است.
      </Alert>
    );
  }

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: 300,
          display: "grid",
          placeItems: "center",
        }}
      >
        <CircularProgress
          size={28}
          color="secondary"
        />
      </Box>
    );
  }

  if (error || !customer) {
    return (
      <Alert
        severity="error"
        sx={{ borderRadius: 2 }}
        action={
          <Button
            color="inherit"
            size="small"
            onClick={() => void loadCustomer()}
          >
            تلاش مجدد
          </Button>
        }
      >
        {error ??
          "دریافت اطلاعات مشتری ناموفق بود."}
      </Alert>
    );
  }

  return (
    <Box>
      <Typography
        sx={{
          fontSize: 9,
          fontWeight: 800,
          letterSpacing: 1.5,
          color: "secondary.main",
        }}
      >
        نانوا ERP / CUSTOMERS / #{customer.customer_id} / EDIT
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
        ویرایش مشتری
      </Typography>

      <Typography
        sx={{
          mt: 0.4,
          mb: 3,
          fontSize: 12,
          color: "text.secondary",
        }}
      >
        {customer.customer_name}
      </Typography>

      <CustomerForm
        initialCustomer={customer}
        submitLabel="ذخیره تغییرات"
        submittingLabel="در حال ذخیره..."
        onSubmit={handleSubmit}
        onCancel={() =>
          router.push(`/erp/customers/${customerId}`)
        }
      />
    </Box>
  );
}
