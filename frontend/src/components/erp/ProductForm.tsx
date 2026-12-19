"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import { getProductGroups, getUnits } from "../../services/products";
import type {
  Product,
  ProductCreatePayload,
  ProductGroup,
  ProductType,
  Unit,
} from "../../types/product";

interface ProductFormState {
  product_name: string;
  product_group_id: number | "";
  unit_id: number | "";
  product_type: ProductType;
  weight: string;
  sale_price: string;
  profit_margin: string;
  description: string;
  status: boolean;
}

const EMPTY_FORM: ProductFormState = {
  product_name: "",
  product_group_id: "",
  unit_id: "",
  product_type: "raw_material",
  weight: "",
  sale_price: "0",
  profit_margin: "0",
  description: "",
  status: true,
};

const PRODUCT_TYPE_LABELS: Record<ProductType, string> = {
  raw_material: "مواد اولیه",
  finished_good: "محصول نهایی (نان و شیرینی)",
  packaging: "بسته‌بندی",
  workshop_consumable: "ابزار مصرفی کارگاهی",
  fixed_asset: "دارایی ثابت",
};

function toInitialFormState(product?: Product): ProductFormState {
  if (!product) {
    return EMPTY_FORM;
  }
  return {
    product_name: product.product_name ?? "",
    product_group_id: product.product_group_id,
    unit_id: product.unit_id,
    product_type: product.product_type ?? "raw_material",
    weight: product.weight ?? "",
    sale_price: product.sale_price ?? "0",
    profit_margin: product.profit_margin ?? "0",
    description: product.description ?? "",
    status: product.status,
  };
}

function toPayload(values: ProductFormState): ProductCreatePayload {
  const isFinished = values.product_type === "finished_good";
  return {
    product_name: values.product_name.trim(),
    product_group_id: Number(values.product_group_id),
    unit_id: Number(values.unit_id),
    product_type: values.product_type,
    weight: values.weight.trim() ? Number(values.weight) : null,
    sale_price: isFinished
      ? 0
      : values.sale_price.trim()
        ? Number(values.sale_price)
        : 0,
    profit_margin: isFinished
      ? 0
      : values.profit_margin.trim()
        ? Number(values.profit_margin)
        : 0,
    description: values.description.trim() || null,
    status: values.status,
  };
}

interface ProductFormProps {
  initialProduct?: Product;
  submitLabel: string;
  submittingLabel: string;
  onSubmit: (payload: ProductCreatePayload) => Promise<void>;
  onCancel: () => void;
}

export function ProductForm({
  initialProduct,
  submitLabel,
  submittingLabel,
  onSubmit,
  onCancel,
}: ProductFormProps) {
  const [values, setValues] = useState<ProductFormState>(
    toInitialFormState(initialProduct),
  );

  const [groups, setGroups] = useState<ProductGroup[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [optionsLoading, setOptionsLoading] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadOptions() {
      try {
        const [groupList, unitList] = await Promise.all([
          getProductGroups(),
          getUnits(),
        ]);
        if (!cancelled) {
          setGroups(groupList);
          setUnits(unitList);
        }
      } catch {
        // silent
      } finally {
        if (!cancelled) setOptionsLoading(false);
      }
    }
    void loadOptions();
    return () => {
      cancelled = true;
    };
  }, []);

  const isFinishedGood = values.product_type === "finished_good";

  const computedPreview = useMemo(() => {
    if (!initialProduct) return null;
    if (!isFinishedGood) return null;
    return initialProduct.computed_sale_price;
  }, [initialProduct, isFinishedGood]);

  const handleChange =
    (field: keyof ProductFormState) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setValues((current) => ({
        ...current,
        [field]: event.target.value,
      }));
    };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!values.product_name.trim()) {
      setError("نام محصول الزامی است.");
      return;
    }
    if (values.product_group_id === "") {
      setError("گروه محصول را انتخاب کنید.");
      return;
    }
    if (values.unit_id === "") {
      setError("واحد را انتخاب کنید.");
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      await onSubmit(toPayload(values));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ثبت اطلاعات محصول ناموفق بود.",
      );
    } finally {
      setSubmitting(false);
    }
  };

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
        bgcolor: "background.paper",
      }}
    >
      {error ? (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      ) : null}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "1fr 1fr",
          },
          gap: 2,
        }}
      >
        <TextField
          label="نام محصول"
          required
          value={values.product_name}
          onChange={handleChange("product_name")}
          size="small"
          fullWidth
          sx={{ gridColumn: { sm: "1 / -1" } }}
        />

        <FormControl size="small" fullWidth>
          <InputLabel id="product-type-label">
            نوع محصول *
          </InputLabel>
          <Select
            labelId="product-type-label"
            label="نوع محصول *"
            value={values.product_type}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                product_type: event.target.value as ProductType,
              }))
            }
          >
            {(
              Object.keys(PRODUCT_TYPE_LABELS) as ProductType[]
            ).map((key) => (
              <MenuItem key={key} value={key}>
                {PRODUCT_TYPE_LABELS[key]}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small" fullWidth>
          <InputLabel id="product-group-label">
            گروه محصول
          </InputLabel>
          <Select
            labelId="product-group-label"
            label="گروه محصول"
            value={
              values.product_group_id === ""
                ? ""
                : String(values.product_group_id)
            }
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                product_group_id:
                  event.target.value === ""
                    ? ""
                    : Number(event.target.value),
              }))
            }
          >
            {optionsLoading ? (
              <MenuItem disabled value="">
                در حال بارگذاری...
              </MenuItem>
            ) : (
              groups.map((group) => (
                <MenuItem
                  key={group.product_group_id}
                  value={String(group.product_group_id)}
                >
                  {group.group_name}
                </MenuItem>
              ))
            )}
          </Select>
        </FormControl>

        <FormControl size="small" fullWidth>
          <InputLabel id="unit-label">واحد</InputLabel>
          <Select
            labelId="unit-label"
            label="واحد"
            value={
              values.unit_id === "" ? "" : String(values.unit_id)
            }
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                unit_id:
                  event.target.value === ""
                    ? ""
                    : Number(event.target.value),
              }))
            }
          >
            {optionsLoading ? (
              <MenuItem disabled value="">
                در حال بارگذاری...
              </MenuItem>
            ) : (
              units.map((unit) => (
                <MenuItem
                  key={unit.unit_id}
                  value={String(unit.unit_id)}
                >
                  {unit.unit_name}
                  {unit.unit_symbol ? ` (${unit.unit_symbol})` : ""}
                </MenuItem>
              ))
            )}
          </Select>
        </FormControl>

        <TextField
          label="وزن (اختیاری)"
          value={values.weight}
          onChange={handleChange("weight")}
          size="small"
          fullWidth
          slotProps={{
            htmlInput: { inputMode: "decimal", dir: "ltr" },
          }}
        />

        {!isFinishedGood && (
          <>
            <TextField
              label="قیمت فروش (ریال)"
              value={values.sale_price}
              onChange={handleChange("sale_price")}
              size="small"
              fullWidth
              slotProps={{
                htmlInput: {
                  inputMode: "decimal",
                  dir: "ltr",
                },
              }}
            />
            <TextField
              label="حاشیه سود (%)"
              value={values.profit_margin}
              onChange={handleChange("profit_margin")}
              size="small"
              fullWidth
              slotProps={{
                htmlInput: {
                  inputMode: "decimal",
                  dir: "ltr",
                },
              }}
            />
          </>
        )}

        {isFinishedGood && (
          <Box
            sx={{
              gridColumn: { sm: "1 / -1" },
              p: 2,
              borderRadius: 2,
              bgcolor: "rgba(23, 59, 108, 0.04)",
              border: "1px dashed",
              borderColor: "primary.main",
            }}
          >
            <Typography sx={{ fontSize: 12, fontWeight: 700 }}>
              قیمت فروش این محصول از رسپی محاسبه می‌شود.
            </Typography>
            <Typography
              sx={{ mt: 0.5, fontSize: 11, color: "text.secondary" }}
            >
              {computedPreview
                ? `قیمت فعلی (از رسپی): ${Number(computedPreview).toLocaleString("fa-IR")} ریال`
                : "این محصول هنوز رسپی ندارد. بعد از ساخت رسپی، قیمت خودکار پر می‌شود."}
            </Typography>
          </Box>
        )}

        <TextField
          label="توضیحات"
          value={values.description}
          onChange={handleChange("description")}
          size="small"
          fullWidth
          multiline
          minRows={3}
          sx={{ gridColumn: { sm: "1 / -1" } }}
        />

        {initialProduct ? (
          <FormControlLabel
            sx={{ gridColumn: { sm: "1 / -1" } }}
            control={
              <Switch
                checked={values.status}
                onChange={(event) =>
                  setValues((current) => ({
                    ...current,
                    status: event.target.checked,
                  }))
                }
              />
            }
            label={values.status ? "فعال" : "غیرفعال"}
          />
        ) : null}
      </Box>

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