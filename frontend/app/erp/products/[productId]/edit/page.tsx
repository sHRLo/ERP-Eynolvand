"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  BlockRounded,
  CheckCircleRounded,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Typography,
} from "@mui/material";
import { Barcode } from "../../../../../src/components/erp/Barcode";
import { ProductForm } from "../../../../../src/components/erp/ProductForm";
import {
  activateProduct,
  deactivateProduct,
  getProductDetail,
  updateProduct,
} from "../../../../../src/services/products";
import type {
  Product,
  ProductCreatePayload,
} from "../../../../../src/types/product";

export default function EditProductPage() {
  const params = useParams<{ productId: string }>();
  const router = useRouter();

  const productId = Number(params.productId);

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusError, setStatusError] = useState<
    string | null
  >(null);

  const loadProduct = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const detail = await getProductDetail(productId);
      setProduct(detail);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "دریافت اطلاعات محصول ناموفق بود.";

      setError(message);
      setProduct(null);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    if (!Number.isNaN(productId)) {
      void loadProduct();
    }
  }, [productId, loadProduct]);

  const handleSubmit = async (
    payload: ProductCreatePayload,
  ) => {
    await updateProduct(productId, payload);
    await loadProduct();
  };

  const handleToggleActive = async () => {
    if (!product) {
      return;
    }

    const confirmed = window.confirm(
      product.status
        ? "آیا از غیرفعال‌سازی این محصول مطمئن هستید؟"
        : "آیا از فعال‌سازی این محصول مطمئن هستید؟",
    );

    if (!confirmed) {
      return;
    }

    try {
      setStatusLoading(true);
      setStatusError(null);

      if (product.status) {
        await deactivateProduct(productId);
      } else {
        await activateProduct(productId);
      }

      await loadProduct();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تغییر وضعیت محصول ناموفق بود.";

      setStatusError(message);
    } finally {
      setStatusLoading(false);
    }
  };

  if (Number.isNaN(productId)) {
    return (
      <Alert severity="error" sx={{ borderRadius: 2 }}>
        شناسه محصول نامعتبر است.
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
        <CircularProgress size={28} color="secondary" />
      </Box>
    );
  }

  if (error || !product) {
    return (
      <Alert
        severity="error"
        sx={{ borderRadius: 2 }}
        action={
          <Button
            color="inherit"
            size="small"
            onClick={() => void loadProduct()}
          >
            تلاش مجدد
          </Button>
        }
      >
        {error ?? "دریافت اطلاعات محصول ناموفق بود."}
      </Alert>
    );
  }

  return (
    <Box>
      <Box
        sx={{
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
            نانوا ERP / PRODUCTS / #{product.product_id}
          </Typography>

          <Box
            sx={{
              mt: 0.7,
              display: "flex",
              alignItems: "center",
              gap: 1.2,
              flexWrap: "wrap",
            }}
          >
            <Typography
              component="h1"
              sx={{
                fontSize: { xs: 22, md: 28 },
                fontWeight: 800,
                color: "text.primary",
              }}
            >
              {product.product_name}
            </Typography>

            <Chip
              label={product.status ? "فعال" : "غیرفعال"}
              size="small"
              sx={{
                fontSize: 10,
                fontWeight: 700,
                height: 22,
                bgcolor: product.status
                  ? "rgba(46, 125, 50, 0.10)"
                  : "rgba(100, 100, 100, 0.10)",
                color: product.status
                  ? "success.main"
                  : "text.secondary",
              }}
            />
          </Box>
        </Box>

        <Button
          onClick={() => void handleToggleActive()}
          disabled={statusLoading}
          variant="outlined"
          color={product.status ? "error" : "success"}
          startIcon={
            statusLoading ? (
              <CircularProgress
                size={16}
                color="inherit"
              />
            ) : product.status ? (
              <BlockRounded />
            ) : (
              <CheckCircleRounded />
            )
          }
          sx={{ minHeight: 38, px: 1.5 }}
        >
          {product.status ? "غیرفعال‌سازی" : "فعال‌سازی"}
        </Button>
      </Box>

      {statusError ? (
        <Alert
          severity="error"
          sx={{ mt: 2, borderRadius: 2 }}
          onClose={() => setStatusError(null)}
        >
          {statusError}
        </Alert>
      ) : null}

      {product.barcode ? (
        <Paper
          elevation={0}
          sx={{
            mt: 2.5,
            p: 2,
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <Barcode
            value={product.barcode}
            width={260}
            height={90}
          />
        </Paper>
      ) : null}

      <Box sx={{ mt: 2.5 }}>
        <ProductForm
          initialProduct={product}
          submitLabel="ذخیره تغییرات"
          submittingLabel="در حال ذخیره..."
          onSubmit={handleSubmit}
          onCancel={() => router.push("/erp/products")}
        />
      </Box>
    </Box>
  );
}
