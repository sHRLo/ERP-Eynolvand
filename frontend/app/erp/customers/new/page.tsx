"use client";

import { useRouter } from "next/navigation";
import { Box, Typography } from "@mui/material";
import { CustomerForm } from "../../../../src/components/erp/CustomerForm";
import { createCustomer } from "../../../../src/services/customers";
import type { CustomerCreatePayload } from "../../../../src/types/customer";

export default function NewCustomerPage() {
  const router = useRouter();

  const handleSubmit = async (
    payload: CustomerCreatePayload,
  ) => {
    const created = await createCustomer(payload);
    router.push(`/erp/customers/${created.customer_id}`);
  };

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
        نانوا ERP / CUSTOMERS / NEW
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
        مشتری جدید
      </Typography>

      <Typography
        sx={{
          mt: 0.4,
          mb: 3,
          fontSize: 12,
          color: "text.secondary",
        }}
      >
        اطلاعات مشتری جدید را وارد کنید.
      </Typography>

      <CustomerForm
        submitLabel="ثبت مشتری"
        submittingLabel="در حال ثبت..."
        onSubmit={handleSubmit}
        onCancel={() => router.push("/erp/customers")}
      />
    </Box>
  );
}
