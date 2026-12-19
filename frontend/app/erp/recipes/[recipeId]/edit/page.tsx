"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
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
} from "../../../../../src/services/products";
import {
  getRecipeDetail,
  updateRecipe,
} from "../../../../../src/services/recipes";
import LtrTextField from "../../../../../src/components/LtrTextField";
import type {
  Product,
  Unit,
} from "../../../../../src/types/product";
import type { RecipeUpdatePayload } from "../../../../../src/types/recipe";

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

export default function EditRecipePage() {
  const params = useParams<{ recipeId: string }>();
  const router = useRouter();
  const recipeId = Number(params.recipeId);

  const [products, setProducts] = useState<Product[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);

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

  const [items, setItems] = useState<LineItem[]>([]);
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError(null);

      const [recipe, productsRes, unitsRes] = await Promise.all([
        getRecipeDetail(recipeId),
        getProducts({ active_only: true, limit: 200 }),
        getUnits(),
      ]);

      setProducts(productsRes.items);
      setUnits(unitsRes);

      setRecipeName(recipe.recipe_name);
      setStatus(recipe.status);
      setLaborType(recipe.labor_cost_type);
      setLaborValue(String(recipe.labor_cost_value));
      setEnergyType(recipe.energy_cost_type);
      setEnergyValue(String(recipe.energy_cost_value));
      setOverheadType(recipe.overhead_cost_type);
      setOverheadValue(String(recipe.overhead_cost_value));
      setTaxPercent(String(recipe.tax_percent));
      setProfitMargin(String(recipe.profit_margin_percent));
      setNotes(recipe.notes ?? "");

      const product =
        productsRes.items.find(
          (p) => p.product_id === recipe.product_id,
        ) ?? null;
      setSelectedProduct(product);

      if (recipe.current_version) {
        setYieldQuantity(
          String(recipe.current_version.yield_quantity),
        );
        setYieldUnitId(recipe.current_version.yield_unit_id);
      }

      const productById = new Map(
        productsRes.items.map((p) => [p.product_id, p]),
      );

      setItems(
        recipe.items.length > 0
          ? recipe.items.map((item) => ({
              key: Math.random().toString(36).slice(2),
              product:
                productById.get(item.component_product_id) ?? null,
              quantity: item.quantity,
              unitId: item.unit_id,
              wastePercent: item.waste_percent,
            }))
          : [createEmptyLine()],
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "دریافت اطلاعات رسپی ناموفق بود.";
      setLoadError(message);
    } finally {
      setLoading(false);
    }
  }, [recipeId]);

  useEffect(() => {
    if (!Number.isNaN(recipeId)) {
      void loadData();
    }
  }, [recipeId, loadData]);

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

    const payload: RecipeUpdatePayload = {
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
      await updateRecipe(recipeId, payload);
      router.push(`/erp/recipes/${recipeId}`);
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

  if (Number.isNaN(recipeId)) {
    return (
      <Alert severity="error" sx={{ borderRadius: 2 }}>
        شناسه رسپی نامعتبر است.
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
            onClick={() => void loadData()}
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
        onClick={() => router.push(`/erp/recipes/${recipeId}`)}
        startIcon={<ArrowForwardRounded />}
        variant="text"
        sx={{ fontSize: 11, px: 0.5, color: "text.secondary" }}
      >
        بازگشت به جزئیات رسپی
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
        نانوا ERP / RECIPES / #{recipeId} / EDIT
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
        ویرایش رسپی
      </Typography>
      <Typography
        sx={{ mt: 0.4, mb: 3, fontSize: 12, color: "text.secondary" }}
      >
        با ذخیره، نسخه‌ی جدیدی از رسپی ساخته می‌شود.
      </Typography>

      {error ? (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      ) : null}

      {/* Product + Info */}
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
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "1fr 1fr",
            },
            gap: 1.5,
          }}
        >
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
          onClick={() => router.push(`/erp/recipes/${recipeId}`)}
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