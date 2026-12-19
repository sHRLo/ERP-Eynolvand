"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AddRounded,
  RefreshRounded,
  SearchRounded,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  InputAdornment,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { getRecipes } from "../../../src/services/recipes";
import type { RecipeListItem } from "../../../src/types/recipe";

function formatCurrency(value: string | number): string {
  const numeric = Number(value);
  if (Number.isNaN(numeric)) return "—";
  const formatted = numeric.toLocaleString("fa-IR", {
    maximumFractionDigits: 0,
  });
  return `${formatted} ریال`;
}

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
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

export default function RecipesPage() {
  const router = useRouter();

  const [recipes, setRecipes] = useState<RecipeListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const loadRecipes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getRecipes({
        search: search.trim() || undefined,
        status: statusFilter || undefined,
        skip: 0,
        limit: 200,
      });
      setRecipes(response.items);
      setTotal(response.total);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "دریافت فهرست رسپی‌ها ناموفق بود.";
      setError(message);
      setRecipes([]);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    void loadRecipes();
  }, [loadRecipes]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void loadRecipes();
  };

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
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
            نانوا ERP / RECIPES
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
            رسپی‌ها و BOM
          </Typography>
          <Typography
            sx={{ mt: 0.6, fontSize: 12, color: "text.secondary" }}
          >
            فرمول ساخت محصولات و محاسبه‌ی بهای تمام‌شده
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            onClick={() => void loadRecipes()}
            variant="text"
            startIcon={<RefreshRounded />}
            sx={{ minHeight: 44 }}
          >
            بروزرسانی
          </Button>
          <Button
            variant="contained"
            startIcon={<AddRounded />}
            onClick={() => router.push("/erp/recipes/new")}
            sx={{ minHeight: 44, px: 2.2 }}
          >
            رسپی جدید
          </Button>
        </Box>
      </Box>

      <Paper
        elevation={0}
        sx={{
          mt: 2.5,
          p: 1.5,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
        }}
      >
        <Box
          component="form"
          onSubmit={handleSearchSubmit}
          sx={{
            display: "flex",
            gap: 1.2,
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <TextField
            placeholder="جستجو بر اساس نام رسپی یا محصول"
            size="small"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ flex: "1 1 300px", minWidth: 240 }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRounded fontSize="small" />
                  </InputAdornment>
                ),
              },
            }}
          />
          <TextField
            select
            size="small"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            sx={{ minWidth: 140 }}
          >
            <MenuItem value="">همه وضعیت‌ها</MenuItem>
            <MenuItem value="active">فعال</MenuItem>
            <MenuItem value="inactive">غیرفعال</MenuItem>
          </TextField>
          <Button type="submit" variant="outlined" sx={{ minHeight: 40 }}>
            جستجو
          </Button>
        </Box>
      </Paper>

      <Paper
        elevation={0}
        sx={{
          mt: 2,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
          overflow: "hidden",
        }}
      >
        {loading ? (
          <Box sx={{ py: 6, display: "grid", placeItems: "center" }}>
            <CircularProgress size={26} color="secondary" />
          </Box>
        ) : error ? (
          <Alert severity="error" sx={{ m: 2, borderRadius: 2 }}>
            {error}
          </Alert>
        ) : recipes.length === 0 ? (
          <Typography
            sx={{
              fontSize: 12,
              color: "text.secondary",
              textAlign: "center",
              py: 5,
            }}
          >
            رسپی‌ای ثبت نشده است.
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    محصول
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    نام رسپی
                  </TableCell>
                  <TableCell
                    sx={{
                      fontSize: 10,
                      fontWeight: 700,
                      textAlign: "center",
                    }}
                  >
                    تعداد اقلام
                  </TableCell>
                  <TableCell
                    sx={{
                      fontSize: 10,
                      fontWeight: 700,
                      textAlign: "right",
                    }}
                  >
                    بهای تمام‌شده
                  </TableCell>
                  <TableCell
                    sx={{
                      fontSize: 10,
                      fontWeight: 700,
                      textAlign: "right",
                    }}
                  >
                    قیمت پیشنهادی
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    وضعیت
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    آخرین ویرایش
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {recipes.map((recipe) => (
                  <TableRow
                    key={recipe.recipe_id}
                    hover
                    onClick={() =>
                      router.push(
                        `/erp/recipes/${recipe.recipe_id}`,
                      )
                    }
                    sx={{
                      cursor: "pointer",
                      "&:last-child td": { borderBottom: 0 },
                    }}
                  >
                    <TableCell sx={{ fontSize: 12, fontWeight: 700 }}>
                      {recipe.product_name ?? "—"}
                    </TableCell>
                    <TableCell sx={{ fontSize: 11 }}>
                      {recipe.recipe_name}
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 11,
                        textAlign: "center",
                      }}
                    >
                      {recipe.item_count.toLocaleString("fa-IR")}
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 11,
                        fontWeight: 700,
                        textAlign: "right",
                      }}
                    >
                      {formatCurrency(recipe.total_cost)}
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 11,
                        fontWeight: 700,
                        textAlign: "right",
                        color: "success.main",
                      }}
                    >
                      {formatCurrency(recipe.suggested_price)}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={
                          STATUS_LABELS[recipe.status]?.label ??
                          recipe.status
                        }
                        size="small"
                        sx={{
                          fontSize: 9.5,
                          height: 20,
                          bgcolor:
                            STATUS_LABELS[recipe.status]?.bg ??
                            "rgba(100,100,100,0.10)",
                          color:
                            STATUS_LABELS[recipe.status]?.color ??
                            "text.secondary",
                        }}
                      />
                    </TableCell>
                    <TableCell
                      sx={{ fontSize: 11, color: "text.secondary" }}
                    >
                      {formatDateTime(recipe.updated_at)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      <Typography sx={{ mt: 1.5, fontSize: 11, color: "text.secondary" }}>
        {total.toLocaleString("fa-IR")} رسپی
      </Typography>
    </Box>
  );
}