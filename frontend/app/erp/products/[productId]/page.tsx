"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowForwardRounded,
  EditRounded,
  Inventory2Outlined,
  BlockRounded,
  CheckCircleRounded,
  ScienceOutlined,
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
import { Barcode } from "../../../../src/components/erp/Barcode";
import {
  activateProduct,
  deactivateProduct,
  getProductDetail,
} from "../../../../src/services/products";
import type { Product, ProductType } from "../../../../src/types/product";

function formatCurrency(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  const numeric = Number(value);
  if (Number.isNaN(numeric)) return "—";
  return `${numeric.toLocaleString("fa-IR")} ریال`;
}

const TYPE_LABELS: Record<ProductType, { label: string; bg: string; color: string }> = {
  raw_material: {
    label: "مواد اولیه",
    bg: "rgba(25, 118, 210, 0.10)",
    color: "info.main",
  },
  finished_good: {
    label: "محصول نهایی",
    bg: "rgba(46, 125, 50, 0.10)",
    color: "success.main",
  },
  packaging: {
    label: "بسته‌بندی",
    bg: "rgba(237, 108, 2, 0.10)",
    color: "warning.main",
  },
  workshop_consumable: {
    label: "ابزار مصرفی کارگاهی",
    bg: "rgba(106, 27, 154, 0.10)",
    color: "secondary.main",
  },
  fixed_asset: {
    label: "دارایی ثابت",
    bg: "rgba(154, 119, 69, 0.10)",
    color: "warning.dark",
  },
};

function Field({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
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
        {value === null || value === undefined || value === ""
          ? "—"
          : String(value)}
      </Typography>
    </Box>
  );
}

export default function ProductDetailPage() {
  const params = useParams<{ productId: string }>();
  const router = useRouter();
  const productId = Number(params.productId);

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toggling, setToggling] = useState(false);

  const loadProduct = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const detail = await getProductDetail(productId);
      setProduct(detail);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "دریافت اطلاعات محصول ناموفق بود.",
      );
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

  const handleToggleActive = async () => {
    if (!product) return;
    const confirmed = window.confirm(
      product.status
        ? "آیا از غیرفعال‌سازی این محصول مطمئن هستید؟"
        : "آیا از فعال‌سازی این محصول مطمئن هستید؟",
    );
    if (!confirmed) return;
    try {
      setToggling(true);
      if (product.status) {
        await deactivateProduct(productId);
      } else {
        await activateProduct(productId);
      }
      await loadProduct();
    } catch (err) {
      setError(err instanceof Error ? err.message : "تغییر وضعیت ناموفق بود.");
    } finally {
      setToggling(false);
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
      <Box sx={{ minHeight: 300, display: "grid", placeItems: "center" }}>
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
          <Button color="inherit" size="small" onClick={() => void loadProduct()}>
            تلاش مجدد
          </Button>
        }
      >
        {error ?? "محصول یافت نشد."}
      </Alert>
    );
  }

  const typeStyle = TYPE_LABELS[product.product_type] ?? TYPE_LABELS.raw_material;
  const isFinishedGood = product.product_type === "finished_good";

  return (
    <Box>
      <Button
        onClick={() => router.push("/erp/products")}
        startIcon={<ArrowForwardRounded />}
        variant="text"
        sx={{ fontSize: 11, px: 0.5, color: "text.secondary" }}
      >
        بازگشت به فهرست محصولات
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
              label={typeStyle.label}
              size="small"
              sx={{
                fontSize: 10,
                fontWeight: 700,
                height: 22,
                bgcolor: typeStyle.bg,
                color: typeStyle.color,
              }}
            />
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
          <Typography sx={{ mt: 0.4, fontSize: 12, color: "text.secondary" }}>
            {product.product_group_name ?? "بدون گروه"} ·{" "}
            {product.unit_name ?? "—"}
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
          <Button
            onClick={() => router.push(`/erp/products/${productId}/edit`)}
            variant="outlined"
            startIcon={<EditRounded />}
            sx={{ minHeight: 38, px: 1.5 }}
          >
            ویرایش
          </Button>

          <Button
            onClick={() => router.push(`/erp/inventory/${productId}`)}
            variant="outlined"
            startIcon={<Inventory2Outlined />}
            sx={{ minHeight: 38, px: 1.5 }}
          >
            موجودی
          </Button>

          {isFinishedGood && (
            <Button
              onClick={() => router.push("/erp/recipes")}
              variant="outlined"
              startIcon={<ScienceOutlined />}
              sx={{ minHeight: 38, px: 1.5 }}
            >
              رسپی
            </Button>
          )}

          <Button
            onClick={() => void handleToggleActive()}
            disabled={toggling}
            variant="outlined"
            color={product.status ? "error" : "success"}
            startIcon={
              toggling ? (
                <CircularProgress size={16} color="inherit" />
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
      </Box>

      {product.barcode && (
        <Paper
          elevation={0}
          sx={{
            mt: 2.5,
            p: 2,
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 1,
          }}
        >
          <Barcode value={product.barcode} width={260} height={90} />
          <Typography
            sx={{ fontSize: 11, color: "text.secondary", direction: "ltr" }}
          >
            {product.barcode}
          </Typography>
        </Paper>
      )}

      {isFinishedGood && !product.has_recipe && (
        <Alert severity="info" sx={{ mt: 2.5, borderRadius: 2 }}>
          این محصول نهایی هنوز رسپی ندارد. بعد از ساخت رسپی، قیمت
          فروش خودکار محاسبه و نمایش داده می‌شود.
        </Alert>
      )}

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
          اطلاعات محصول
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
          <Field label="گروه محصول" value={product.product_group_name} />
          <Field label="واحد" value={product.unit_name} />
          <Field label="وزن" value={product.weight} />

          {isFinishedGood ? (
            <Field
              label="قیمت فروش (از رسپی)"
              value={
                product.has_recipe
                  ? formatCurrency(product.computed_sale_price)
                  : "بدون رسپی"
              }
            />
          ) : (
            <>
              <Field
                label="قیمت فروش"
                value={formatCurrency(product.sale_price)}
              />
              <Field
                label="بالاترین قیمت خرید"
                value={formatCurrency(product.highest_cost)}
              />
              <Field
                label="حاشیه سود"
                value={`${Number(
                  product.profit_margin ?? 0,
                ).toLocaleString("fa-IR")}%`}
              />
            </>
          )}
        </Box>

        {product.description && (
          <>
            <Divider sx={{ my: 2.5 }} />
            <Typography
              sx={{
                fontSize: 10,
                fontWeight: 700,
                color: "text.secondary",
                mb: 0.5,
              }}
            >
              توضیحات
            </Typography>
            <Typography sx={{ fontSize: 12.5 }}>
              {product.description}
            </Typography>
          </>
        )}
      </Paper>
    </Box>
  );
}