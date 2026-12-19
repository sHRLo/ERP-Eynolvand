"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AddRounded,
  ArrowForwardRounded,
  DeleteOutlineRounded,
} from "@mui/icons-material";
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
  getProducts,
  getUnits,
} from "../../../../src/services/products";
import { createRecipe } from "../../../../src/services/recipes";
import LtrTextField from "../../../../src/components/LtrTextField";
import type { Product, Unit } from "../../../../src/types/product";
import type { RecipeCreatePayload } from "../../../../src/types/recipe";

interface LineItem {
  key: string;
  product: Product | null;
  quantity: string;
  unitId: number | "";
  wastePercent: string;
}

function createEmptyLine(): LineItem {
  return {
    key: Math.random().toString(36).slice(2),
    product: null,
    quantity: "1",
    unitId: "",
    wastePercent: "0",
  };
}

export default function NewRecipePage() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [optionsLoading, setOptionsLoading] = useState(true);

  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);
  const [recipeName, setRecipeName] = useState("");
  const [status, setStatus] = useState("active");

  const [yieldQuantity, setYieldQuantity] = useState("1");
  const [yieldUnitId, setYieldUnitId] = useState<number | "">("");

  const [laborType, setLaborType] = useState("percent");
  const [laborValue, setLaborValue] = useState("0");

  const [energyType, setEnergyType] = useState("percent");
  const [energyValue, setEnergyValue] = useState("0");

  const [overheadType, setOverheadType] = useState("percent");
  const [overheadValue, setOverheadValue] = useState("0");

  const [taxPercent, setTaxPercent] = useState("0");
  const [profitMargin, setProfitMargin] = useState("50");

  const [items, setItems] = useState<LineItem[]>([createEmptyLine()]);
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadOptions() {
      try {
        const [productsRes, unitsRes] = await Promise.all([
          getProducts({ active_only: true, limit: 200 }),
          getUnits(),
        ]);

        if (cancelled) return;

        setProducts(productsRes.items);
        setUnits(unitsRes);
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

  const handleAddLine = () => {
    setItems((current) => [...current, createEmptyLine()]);
  };

  const handleRemoveLine = (key: string) => {
    setItems((current) =>
      current.length > 1
        ? current.filter((line) => line.key !== key)
        : current,
    );
  };

  const handleProductChange = (
    key: string,
    product: Product | null,
  ) => {
    setItems((current) =>
      current.map((line) =>
        line.key === key
          ? {
              ...line,
              product,
              unitId: product ? product.unit_id : line.unitId,
            }
          : line,
      ),
    );
  };

  const handleFieldChange = (
    key: string,
    field: "quantity" | "unitId" | "wastePercent",
    value: string | number,
  ) => {
    setItems((current) =>
      current.map((line) =>
        line.key === key ? { ...line, [field]: value } : line,
      ),
    );
  };

  const handleSubmit = async () => {
    setError(null);

    if (!selectedProduct) {
      setError("محصول را انتخاب کنید.");
      return;
    }

    if (!recipeName.trim()) {
      setError("نام رسپی را وارد کنید.");
      return;
    }

    if (yieldUnitId === "") {
      setError("واحد خروجی را انتخاب کنید.");
      return;
    }

    const validLines = items.filter(
      (line) => line.product !== null,
    );

    if (validLines.length === 0) {
      setError("حداقل یک ماده اولیه باید انتخاب شود.");
      return;
    }

    for (const line of validLines) {
      if (!Number(line.quantity) || Number(line.quantity) <= 0) {
        setError("مقدار همه‌ی مواد اولیه باید بزرگ‌تر از صفر باشد.");
        return;
      }
      if (line.unitId === "") {
        setError("واحد همه‌ی مواد اولیه باید انتخاب شود.");
        return;
      }
    }

    const payload: RecipeCreatePayload = {
      product_id: selectedProduct.product_id,
      recipe_name: recipeName.trim(),
      status,
      yield_quantity: Number(yieldQuantity) || 1,
      yield_unit_id: Number(yieldUnitId),
      labor_cost_type: laborType,
      labor_cost_value: Number(laborValue) || 0,
      energy_cost_type: energyType,
      energy_cost_value: Number(energyValue) || 0,
      overhead_cost_type: overheadType,
      overhead_cost_value: Number(overheadValue) || 0,
      tax_percent: Number(taxPercent) || 0,
      profit_margin_percent: Number(profitMargin) || 0,
      notes: notes.trim() || null,
      items: validLines.map((line) => ({
        component_product_id: line.product!.product_id,
        quantity: Number(line.quantity),
        unit_id: Number(line.unitId),
        waste_percent: Number(line.wastePercent) || 0,
      })),
    };

    try {
      setSubmitting(true);
      const created = await createRecipe(payload);
      router.push(`/erp/recipes/${created.recipe_id}`);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "ثبت رسپی ناموفق بود.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box>
      <Button
        onClick={() => router.push("/erp/recipes")}
        startIcon={<ArrowForwardRounded />}
        variant="text"
        sx={{ fontSize: 11, px: 0.5, color: "text.secondary" }}
      >
        بازگشت به فهرست رسپی‌ها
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
        نانوا ERP / RECIPES / NEW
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
        رسپی جدید
      </Typography>
      <Typography
        sx={{ mt: 0.4, mb: 3, fontSize: 12, color: "text.secondary" }}
      >
        محصول، مواد اولیه و اجزای هزینه را وارد کنید.
      </Typography>

      {error ? (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      ) : null}

      {/* Product + Recipe info */}
      <Paper
        elevation={0}
        sx={{
          p: 2.2,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
          mb: 2,
        }}
      >
        <Typography sx={{ fontSize: 12, fontWeight: 800, mb: 1.5 }}>
          محصول نهایی
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "1.3fr 1fr 1fr",
            },
            gap: 1.5,
          }}
        >
          <Autocomplete
            options={products}
            getOptionLabel={(p) => p.product_name}
            value={selectedProduct}
            onChange={(_, value) => setSelectedProduct(value)}
            loading={optionsLoading}
            renderInput={(params) => (
              <TextField
                {...params}
                label="محصول *"
                size="small"
              />
            )}
          />
          <TextField
            label="نام رسپی *"
            size="small"
            value={recipeName}
            onChange={(e) => setRecipeName(e.target.value)}
          />
          <FormControl size="small" fullWidth>
            <InputLabel id="status-label">وضعیت</InputLabel>
            <Select
              labelId="status-label"
              label="وضعیت"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <MenuItem value="active">فعال</MenuItem>
              <MenuItem value="inactive">غیرفعال</MenuItem>
            </Select>
          </FormControl>
        </Box>

        <Divider sx={{ my: 2 }} />

        <Typography sx={{ fontSize: 12, fontWeight: 800, mb: 1.5 }}>
          مقدار تولید
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
            gap: 1.5,
          }}
        >
          <LtrTextField
            label="مقدار خروجی *"
            size="small"
            value={yieldQuantity}
            onChange={(e) => setYieldQuantity(e.target.value)}
            helperText="مثلاً: ۱ عدد، ۱۰۰۰ گرم، ۵ کیلو"
          />
          <FormControl size="small" fullWidth>
            <InputLabel id="yu-label">واحد خروجی *</InputLabel>
            <Select
              labelId="yu-label"
              label="واحد خروجی *"
              value={yieldUnitId === "" ? "" : String(yieldUnitId)}
              onChange={(e) =>
                setYieldUnitId(
                  e.target.value === ""
                    ? ""
                    : Number(e.target.value),
                )
              }
            >
              {units.map((u) => (
                <MenuItem key={u.unit_id} value={String(u.unit_id)}>
                  {u.unit_name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Paper>

      {/* Items */}
      <Paper
        elevation={0}
        sx={{
          p: 2.2,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
          mb: 2,
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 1.5,
          }}
        >
          <Typography sx={{ fontSize: 12, fontWeight: 800 }}>
            مواد اولیه (BOM)
          </Typography>
          <Button
            size="small"
            startIcon={<AddRounded />}
            onClick={handleAddLine}
          >
            افزودن ردیف
          </Button>
        </Box>

        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
          {items.map((line, idx) => (
            <Box
              key={line.key}
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  md: "2.5fr 1fr 1.2fr 1fr auto",
                },
                gap: 1,
                alignItems: "center",
                pb: 1.5,
                borderBottom: "1px solid",
                borderColor: "divider",
              }}
            >
              <Autocomplete
                options={products}
                getOptionLabel={(p) => p.product_name}
                value={line.product}
                onChange={(_, value) =>
                  handleProductChange(line.key, value)
                }
                loading={optionsLoading}
                renderInput={(params) => (
                  <TextField {...params} label="ماده اولیه" size="small" />
                )}
              />

              <LtrTextField
                label="مقدار"
                size="small"
                value={line.quantity}
                onChange={(e) =>
                  handleFieldChange(
                    line.key,
                    "quantity",
                    e.target.value,
                  )
                }
              />

              <FormControl size="small" fullWidth>
                <InputLabel id={`recipe-unit-${idx}`}>
                  واحد
                </InputLabel>
                <Select
                  labelId={`recipe-unit-${idx}`}
                  label="واحد"
                  value={
                    line.unitId === ""
                      ? ""
                      : String(line.unitId)
                  }
                  onChange={(e) =>
                    handleFieldChange(
                      line.key,
                      "unitId",
                      e.target.value === ""
                        ? ""
                        : Number(e.target.value),
                    )
                  }
                >
                  {units.map((u) => (
                    <MenuItem
                      key={u.unit_id}
                      value={String(u.unit_id)}
                    >
                      {u.unit_name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <LtrTextField
                label="ضایعات %"
                size="small"
                value={line.wastePercent}
                onChange={(e) =>
                  handleFieldChange(
                    line.key,
                    "wastePercent",
                    e.target.value,
                  )
                }
              />

              <Button
                size="small"
                color="error"
                onClick={() => handleRemoveLine(line.key)}
                sx={{ minWidth: 0, p: 0.5 }}
              >
                <DeleteOutlineRounded fontSize="small" />
              </Button>
            </Box>
          ))}
        </Box>
      </Paper>

      {/* Cost components */}
      <Paper
        elevation={0}
        sx={{
          p: 2.2,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
          mb: 2,
        }}
      >
        <Typography sx={{ fontSize: 12, fontWeight: 800, mb: 1.5 }}>
          اجزای هزینه و قیمت‌گذاری
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "1fr 1fr 1fr",
            },
            gap: 1.5,
          }}
        >
          {/* Labor */}
          <Box>
            <Typography
              sx={{
                fontSize: 10.5,
                fontWeight: 700,
                mb: 0.6,
                color: "text.secondary",
              }}
            >
              هزینه دستمزد
            </Typography>
            <Box sx={{ display: "flex", gap: 1 }}>
              <FormControl size="small" sx={{ minWidth: 90 }}>
                <Select
                  value={laborType}
                  onChange={(e) => setLaborType(e.target.value)}
                >
                  <MenuItem value="percent">درصد</MenuItem>
                  <MenuItem value="fixed">ثابت</MenuItem>
                </Select>
              </FormControl>
              <LtrTextField
                size="small"
                value={laborValue}
                onChange={(e) => setLaborValue(e.target.value)}
                fullWidth
              />
            </Box>
          </Box>

          {/* Energy */}
          <Box>
            <Typography
              sx={{
                fontSize: 10.5,
                fontWeight: 700,
                mb: 0.6,
                color: "text.secondary",
              }}
            >
              هزینه انرژی
            </Typography>
            <Box sx={{ display: "flex", gap: 1 }}>
              <FormControl size="small" sx={{ minWidth: 90 }}>
                <Select
                  value={energyType}
                  onChange={(e) => setEnergyType(e.target.value)}
                >
                  <MenuItem value="percent">درصد</MenuItem>
                  <MenuItem value="fixed">ثابت</MenuItem>
                </Select>
              </FormControl>
              <LtrTextField
                size="small"
                value={energyValue}
                onChange={(e) => setEnergyValue(e.target.value)}
                fullWidth
              />
            </Box>
          </Box>

          {/* Overhead */}
          <Box>
            <Typography
              sx={{
                fontSize: 10.5,
                fontWeight: 700,
                mb: 0.6,
                color: "text.secondary",
              }}
            >
              هزینه سربار
            </Typography>
            <Box sx={{ display: "flex", gap: 1 }}>
              <FormControl size="small" sx={{ minWidth: 90 }}>
                <Select
                  value={overheadType}
                  onChange={(e) => setOverheadType(e.target.value)}
                >
                  <MenuItem value="percent">درصد</MenuItem>
                  <MenuItem value="fixed">ثابت</MenuItem>
                </Select>
              </FormControl>
              <LtrTextField
                size="small"
                value={overheadValue}
                onChange={(e) => setOverheadValue(e.target.value)}
                fullWidth
              />
            </Box>
          </Box>

          <LtrTextField
            label="مالیات (%)"
            size="small"
            value={taxPercent}
            onChange={(e) => setTaxPercent(e.target.value)}
          />

          <LtrTextField
            label="حاشیه سود (%)"
            size="small"
            value={profitMargin}
            onChange={(e) => setProfitMargin(e.target.value)}
          />
        </Box>
      </Paper>

      {/* Notes */}
      <Paper
        elevation={0}
        sx={{
          p: 2.2,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
          mb: 2,
        }}
      >
        <Typography sx={{ fontSize: 12, fontWeight: 800, mb: 1.2 }}>
          یادداشت
        </Typography>
        <TextField
          size="small"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          fullWidth
          multiline
          minRows={2}
        />
      </Paper>

      <Divider sx={{ my: 2 }} />

      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.2 }}>
        <Button
          variant="text"
          onClick={() => router.push("/erp/recipes")}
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
          {submitting ? "در حال ثبت..." : "ثبت رسپی"}
        </Button>
      </Box>
    </Box>
  );
}