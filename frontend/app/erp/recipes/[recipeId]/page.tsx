"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowForwardRounded,
  DeleteOutlineRounded,
  EditRounded,
  RefreshRounded,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import {
  deleteRecipe,
  getRecipeCost,
  getRecipeDetail,
} from "../../../../src/services/recipes";
import type {
  Recipe,
  RecipeCostCalculation,
} from "../../../../src/types/recipe";

function formatCurrency(
  value: string | number | null | undefined,
): string {
  if (value === null || value === undefined) return "—";
  const numeric = Number(value);
  if (Number.isNaN(numeric)) return "—";
  const formatted = numeric.toLocaleString("fa-IR", {
    maximumFractionDigits: 0,
  });
  return `${formatted} ریال`;
}

function formatNumber(
  value: string | number | null | undefined,
): string {
  if (value === null || value === undefined) return "—";
  const numeric = Number(value);
  if (Number.isNaN(numeric)) return "—";
  return numeric.toLocaleString("fa-IR", {
    maximumFractionDigits: 3,
  });
}

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const STATUS_LABELS: Record<
  string,
  { label: string; bg: string; color: string }
> = {
  active: {
    label: "فعال",
    bg: "rgba(46, 125, 50, 0.10)",
    color: "success.main",
  },
  inactive: {
    label: "غیرفعال",
    bg: "rgba(211, 47, 47, 0.10)",
    color: "error.main",
  },
};

export default function RecipeDetailPage() {
  const params = useParams<{ recipeId: string }>();
  const router = useRouter();
  const recipeId = Number(params.recipeId);

  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [cost, setCost] = useState<RecipeCostCalculation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [detail, costRes] = await Promise.all([
        getRecipeDetail(recipeId),
        getRecipeCost(recipeId).catch(() => null),
      ]);

      setRecipe(detail);
      setCost(costRes);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "دریافت اطلاعات رسپی ناموفق بود.";
      setError(message);
      setRecipe(null);
    } finally {
      setLoading(false);
    }
  }, [recipeId]);

  useEffect(() => {
    if (!Number.isNaN(recipeId)) {
      void loadData();
    }
  }, [recipeId, loadData]);

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "آیا از حذف این رسپی مطمئن هستید؟ این عمل قابل بازگشت نیست.",
    );
    if (!confirmed) return;

    try {
      setDeleting(true);
      await deleteRecipe(recipeId);
      router.push("/erp/recipes");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "حذف رسپی ناموفق بود.";
      setError(message);
      setDeleting(false);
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

  if (error || !recipe) {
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
        {error ?? "رسپی یافت نشد."}
      </Alert>
    );
  }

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
            نانوا ERP / RECIPES / #{recipe.recipe_id}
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
            {recipe.recipe_name}
          </Typography>
          <Typography
            sx={{ mt: 0.4, fontSize: 12, color: "text.secondary" }}
          >
            محصول: {recipe.product_name ?? "—"}
            {recipe.current_version
              ? ` · نسخه ${recipe.current_version.version_no}`
              : ""}
          </Typography>
        </Box>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            flexWrap: "wrap",
          }}
        >
          <Chip
            label={
              STATUS_LABELS[recipe.status]?.label ?? recipe.status
            }
            sx={{
              fontSize: 11,
              fontWeight: 700,
              bgcolor:
                STATUS_LABELS[recipe.status]?.bg ??
                "rgba(100,100,100,0.10)",
              color:
                STATUS_LABELS[recipe.status]?.color ??
                "text.secondary",
            }}
          />

          <Button
            onClick={() => void loadData()}
            variant="outlined"
            startIcon={<RefreshRounded />}
            sx={{ minHeight: 38, px: 1.5 }}
          >
            بروزرسانی
          </Button>

          <Button
            onClick={() =>
              router.push(`/erp/recipes/${recipeId}/edit`)
            }
            variant="outlined"
            startIcon={<EditRounded />}
            sx={{ minHeight: 38, px: 1.5 }}
          >
            ویرایش
          </Button>

          <Button
            onClick={() => void handleDelete()}
            disabled={deleting}
            variant="outlined"
            color="error"
            startIcon={
              deleting ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <DeleteOutlineRounded />
              )
            }
            sx={{ minHeight: 38, px: 1.5 }}
          >
            حذف
          </Button>
        </Box>
      </Box>

      {cost && cost.warnings.length > 0 && (
        <Alert severity="warning" sx={{ mt: 2, borderRadius: 2 }}>
          <Typography sx={{ fontSize: 12, fontWeight: 700, mb: 0.5 }}>
            هشدارها:
          </Typography>
          {cost.warnings.map((w, i) => (
            <Typography key={i} sx={{ fontSize: 11.5 }}>
              • {w}
            </Typography>
          ))}
        </Alert>
      )}

      {cost && (
        <Box
          sx={{
            mt: 2.5,
            display: "flex",
            gap: 1.5,
            flexWrap: "wrap",
          }}
        >
          {[
            {
              label: "هزینه مواد اولیه",
              value: cost.material_cost,
            },
            { label: "هزینه دستمزد", value: cost.labor_cost },
            { label: "هزینه انرژی", value: cost.energy_cost },
            { label: "هزینه سربار", value: cost.overhead_cost },
          ].map((kpi) => (
            <Paper
              key={kpi.label}
              elevation={0}
              sx={{
                p: 1.8,
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 2,
                minWidth: 150,
                flex: "1 1 150px",
              }}
            >
              <Typography
                sx={{
                  fontSize: 10,
                  color: "text.secondary",
                  fontWeight: 700,
                }}
              >
                {kpi.label}
              </Typography>
              <Typography
                sx={{ mt: 0.6, fontSize: 14, fontWeight: 800 }}
              >
                {formatCurrency(kpi.value)}
              </Typography>
            </Paper>
          ))}
        </Box>
      )}

      {cost && (
        <Box
          sx={{
            mt: 1.5,
            display: "flex",
            gap: 1.5,
            flexWrap: "wrap",
          }}
        >
          <Paper
            elevation={0}
            sx={{
              p: 1.8,
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2,
              minWidth: 160,
              flex: "1 1 160px",
            }}
          >
            <Typography
              sx={{
                fontSize: 10,
                color: "text.secondary",
                fontWeight: 700,
              }}
            >
              بهای تمام‌شده
            </Typography>
            <Typography
              sx={{ mt: 0.6, fontSize: 16, fontWeight: 900 }}
            >
              {formatCurrency(cost.total_cost)}
            </Typography>
          </Paper>

          <Paper
            elevation={0}
            sx={{
              p: 1.8,
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2,
              minWidth: 160,
              flex: "1 1 160px",
            }}
          >
            <Typography
              sx={{
                fontSize: 10,
                color: "text.secondary",
                fontWeight: 700,
              }}
            >
              مالیات ({formatNumber(cost.tax_percent)}%)
            </Typography>
            <Typography
              sx={{ mt: 0.6, fontSize: 14, fontWeight: 800 }}
            >
              {formatCurrency(cost.tax_amount)}
            </Typography>
          </Paper>

          <Paper
            elevation={0}
            sx={{
              p: 1.8,
              border: "1px solid",
              borderColor: "success.light",
              borderRadius: 2,
              minWidth: 160,
              flex: "1 1 160px",
              bgcolor: "rgba(46, 125, 50, 0.05)",
            }}
          >
            <Typography
              sx={{
                fontSize: 10,
                color: "text.secondary",
                fontWeight: 700,
              }}
            >
              قیمت پیشنهادی فروش
            </Typography>
            <Typography
              sx={{
                mt: 0.6,
                fontSize: 18,
                fontWeight: 900,
                color: "success.main",
              }}
            >
              {formatCurrency(cost.suggested_price_rounded)}
            </Typography>
          </Paper>

          <Paper
            elevation={0}
            sx={{
              p: 1.8,
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2,
              minWidth: 160,
              flex: "1 1 160px",
            }}
          >
            <Typography
              sx={{
                fontSize: 10,
                color: "text.secondary",
                fontWeight: 700,
              }}
            >
              سود نهایی
            </Typography>
            <Typography
              sx={{
                mt: 0.6,
                fontSize: 16,
                fontWeight: 900,
                color: "success.main",
              }}
            >
              {formatCurrency(cost.final_profit)}
            </Typography>
          </Paper>
        </Box>
      )}

      {recipe.current_version && (
        <Paper
          elevation={0}
          sx={{
            mt: 2.5,
            p: 2.2,
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
          }}
        >
          <Typography sx={{ fontSize: 12, fontWeight: 800, mb: 1.5 }}>
            اطلاعات نسخه
          </Typography>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "1fr 1fr 1fr",
              },
              gap: 2,
            }}
          >
            <Box>
              <Typography
                sx={{
                  fontSize: 10,
                  fontWeight: 700,
                  color: "text.secondary",
                  mb: 0.4,
                }}
              >
                شماره نسخه
              </Typography>
              <Typography sx={{ fontSize: 12.5 }}>
                {recipe.current_version.version_no.toLocaleString(
                  "fa-IR",
                )}
              </Typography>
            </Box>
            <Box>
              <Typography
                sx={{
                  fontSize: 10,
                  fontWeight: 700,
                  color: "text.secondary",
                  mb: 0.4,
                }}
              >
                مقدار خروجی
              </Typography>
              <Typography sx={{ fontSize: 12.5 }}>
                {formatNumber(recipe.current_version.yield_quantity)}{" "}
                {recipe.current_version.yield_unit_name ?? ""}
              </Typography>
            </Box>
            <Box>
              <Typography
                sx={{
                  fontSize: 10,
                  fontWeight: 700,
                  color: "text.secondary",
                  mb: 0.4,
                }}
              >
                تاریخ اعمال
              </Typography>
              <Typography sx={{ fontSize: 12.5 }}>
                {formatDateTime(
                  recipe.current_version.effective_from,
                )}
              </Typography>
            </Box>
          </Box>
        </Paper>
      )}

      <Paper
        elevation={0}
        sx={{
          mt: 2.5,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
          overflow: "hidden",
        }}
      >
        <Typography sx={{ p: 1.5, fontSize: 12, fontWeight: 800 }}>
          مواد اولیه (BOM)
        </Typography>
        <Divider />
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                  ماده اولیه
                </TableCell>
                <TableCell
                  sx={{
                    fontSize: 10,
                    fontWeight: 700,
                    textAlign: "right",
                  }}
                >
                  مقدار
                </TableCell>
                <TableCell
                  sx={{
                    fontSize: 10,
                    fontWeight: 700,
                    textAlign: "right",
                  }}
                >
                  ضایعات %
                </TableCell>
                <TableCell
                  sx={{
                    fontSize: 10,
                    fontWeight: 700,
                    textAlign: "right",
                  }}
                >
                  مقدار مؤثر
                </TableCell>
                <TableCell
                  sx={{
                    fontSize: 10,
                    fontWeight: 700,
                    textAlign: "right",
                  }}
                >
                  میانگین بها
                </TableCell>
                <TableCell
                  sx={{
                    fontSize: 10,
                    fontWeight: 700,
                    textAlign: "right",
                  }}
                >
                  هزینه
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {cost
                ? cost.items.map((item, idx) => (
                    <TableRow key={idx}>
                      <TableCell
                        sx={{ fontSize: 11, fontWeight: 700 }}
                      >
                        {item.component_product_name ?? "—"}
                        {item.warning && (
                          <Chip
                            label={item.warning}
                            size="small"
                            sx={{
                              fontSize: 9,
                              height: 18,
                              ml: 1,
                              bgcolor: "rgba(237, 108, 2, 0.10)",
                              color: "warning.main",
                            }}
                          />
                        )}
                      </TableCell>
                      <TableCell
                        sx={{ fontSize: 11, textAlign: "right" }}
                      >
                        {formatNumber(item.quantity)}{" "}
                        {item.unit_name ?? ""}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 11,
                          textAlign: "right",
                          color: "text.secondary",
                        }}
                      >
                        {formatNumber(item.waste_percent)}%
                      </TableCell>
                      <TableCell
                        sx={{ fontSize: 11, textAlign: "right" }}
                      >
                        {formatNumber(item.effective_quantity)}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 11,
                          textAlign: "right",
                          color: "text.secondary",
                        }}
                      >
                        {formatCurrency(item.average_cost)}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 11,
                          fontWeight: 700,
                          textAlign: "right",
                        }}
                      >
                        {formatCurrency(item.item_cost)}
                      </TableCell>
                    </TableRow>
                  ))
                : recipe.items.map((item) => (
                    <TableRow key={item.recipe_item_id}>
                      <TableCell
                        sx={{ fontSize: 11, fontWeight: 700 }}
                      >
                        {item.component_product_name ?? "—"}
                      </TableCell>
                      <TableCell
                        sx={{ fontSize: 11, textAlign: "right" }}
                      >
                        {formatNumber(item.quantity)}{" "}
                        {item.unit_name ?? ""}
                      </TableCell>
                      <TableCell
                        sx={{ fontSize: 11, textAlign: "right" }}
                      >
                        {formatNumber(item.waste_percent)}%
                      </TableCell>
                      <TableCell
                        sx={{ fontSize: 11, textAlign: "right" }}
                      >
                        —
                      </TableCell>
                      <TableCell
                        sx={{ fontSize: 11, textAlign: "right" }}
                      >
                        —
                      </TableCell>
                      <TableCell
                        sx={{ fontSize: 11, textAlign: "right" }}
                      >
                        —
                      </TableCell>
                    </TableRow>
                  ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {recipe.notes && (
        <Paper
          elevation={0}
          sx={{
            mt: 2,
            p: 1.5,
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
          }}
        >
          <Typography sx={{ fontSize: 12, fontWeight: 800, mb: 1 }}>
            یادداشت
          </Typography>
          <Typography sx={{ fontSize: 12 }}>
            {recipe.notes}
          </Typography>
        </Paper>
      )}
    </Box>
  );
}