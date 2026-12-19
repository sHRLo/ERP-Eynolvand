"use client";

import { useRouter } from "next/navigation";
import { Box, Typography } from "@mui/material";
import { ProductForm } from "../../../../src/components/erp/ProductForm";
import { createProduct } from "../../../../src/services/products";
import type { ProductCreatePayload } from "../../../../src/types/product";

export default function NewProductPage() {
  const router = useRouter();

  const handleSubmit = async (payload: ProductCreatePayload) => {
    const created = await createProduct(payload);
    router.push(`/erp/products/${created.product_id}`);
  };

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", pb: 10, pt: 2 }}>
      <Box sx={{ mb: 4 }}>
        <Typography
          sx={{
            fontSize: 10,
            fontWeight: 800,
            letterSpacing: 2,
            color: "secondary.main",
            mb: 0.5,
          }}
        >
          نانوا ERP / PRODUCTS
        </Typography>
        <Typography
          component="h1"
          sx={{
            fontSize: 28,
            fontWeight: 800,
            color: "text.primary",
            letterSpacing: -0.5,
          }}
        >
          محصول جدید
        </Typography>
        <Typography
          sx={{ mt: 0.8, fontSize: 13, color: "text.secondary" }}
        >
          نوع محصول را انتخاب کنید. برای محصولات نهایی، قیمت از
          رسپی محاسبه می‌شود.
        </Typography>
      </Box>

      <ProductForm
        submitLabel="ثبت محصول"
        submittingLabel="در حال ثبت..."
        onSubmit={handleSubmit}
        onCancel={() => router.push("/erp/products")}
      />
    </Box>
  );
}