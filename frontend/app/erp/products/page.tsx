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
import {
  getProducts,
  getProductGroups,
} from "../../../src/services/products";
import type {
  Product,
  ProductGroup,
  ProductType,
} from "../../../src/types/product";

function formatCurrency(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  const numeric = Number(value);
  if (Number.isNaN(numeric)) return "—";
  if (numeric === 0) return "—";
  return `${numeric.toLocaleString("fa-IR", {
    maximumFractionDigits: 0,
  })} ریال`;
}

const TYPE_LABELS: Record<
  ProductType,
  { label: string; bg: string; color: string }
> = {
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

export default function ProductsPage() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [groups, setGroups] = useState<ProductGroup[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState<number | "">("");
  const [typeFilter, setTypeFilter] = useState<ProductType | "">("");
  const [activeOnly, setActiveOnly] = useState(true);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [productsRes, groupsRes] = await Promise.all([
        getProducts({
          search: search.trim() || undefined,
          product_group_id:
            groupFilter === "" ? undefined : Number(groupFilter),
          product_type: typeFilter === "" ? undefined : typeFilter,
          active_only: activeOnly,
          skip: 0,
          limit: 200,
        }),
        getProductGroups(),
      ]);

      setProducts(productsRes.items);
      setTotal(productsRes.total);
      setGroups(groupsRes);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "دریافت فهرست محصولات ناموفق بود.";
      setError(message);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [search, groupFilter, typeFilter, activeOnly]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void loadData();
  };

  return (
    <Box sx={{ maxWidth: 1200, mx: "auto", pb: 8, pt: 2 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: 2,
          mb: 4,
        }}
      >
        <Box>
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
            محصولات
          </Typography>
          <Typography sx={{ mt: 0.8, fontSize: 13, color: "text.secondary" }}>
            مدیریت کالاها، مواد اولیه و محصولات نهایی
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1.5 }}>
          <Button
            onClick={() => void loadData()}
            variant="outlined"
            startIcon={<RefreshRounded />}
          >
            بروزرسانی
          </Button>
          <Button
            variant="contained"
            startIcon={<AddRounded />}
            onClick={() => router.push("/erp/products/new")}
          >
            محصول جدید
          </Button>
        </Box>
      </Box>

      <Paper elevation={0} sx={{ p: 2, mb: 3 }}>
        <Box
          component="form"
          onSubmit={handleSearchSubmit}
          sx={{
            display: "flex",
            gap: 2,
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <TextField
            placeholder="جستجو بر اساس نام یا بارکد..."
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
            value={groupFilter === "" ? "" : String(groupFilter)}
            onChange={(e) =>
              setGroupFilter(
                e.target.value === "" ? "" : Number(e.target.value),
              )
            }
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="">همه گروه‌ها</MenuItem>
            {groups.map((g) => (
              <MenuItem
                key={g.product_group_id}
                value={String(g.product_group_id)}
              >
                {g.group_name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            value={typeFilter}
            onChange={(e) =>
              setTypeFilter(e.target.value as ProductType | "")
            }
            sx={{ minWidth: 160 }}
          >
            <MenuItem value="">همه انواع</MenuItem>
            <MenuItem value="raw_material">مواد اولیه</MenuItem>
            <MenuItem value="finished_good">محصول نهایی</MenuItem>
            <MenuItem value="packaging">بسته‌بندی</MenuItem>
            <MenuItem value="workshop_consumable">
              ابزار مصرفی کارگاهی
            </MenuItem>
            <MenuItem value="fixed_asset">دارایی ثابت</MenuItem>
          </TextField>

          <Chip
            label={activeOnly ? "فقط فعال" : "همه"}
            onClick={() => setActiveOnly((v) => !v)}
            variant={activeOnly ? "filled" : "outlined"}
            color={activeOnly ? "primary" : "default"}
            sx={{ cursor: "pointer" }}
          />

          <Button type="submit" variant="outlined" sx={{ minWidth: 100 }}>
            اعمال فیلتر
          </Button>
        </Box>
      </Paper>

      <Paper elevation={0}>
        {loading ? (
          <Box sx={{ py: 8, display: "grid", placeItems: "center" }}>
            <CircularProgress size={28} color="primary" />
          </Box>
        ) : error ? (
          <Alert severity="error" sx={{ m: 2, borderRadius: 2 }}>
            {error}
          </Alert>
        ) : products.length === 0 ? (
          <Typography
            sx={{
              fontSize: 13,
              color: "text.secondary",
              textAlign: "center",
              py: 6,
            }}
          >
            محصولی یافت نشد.
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>نام محصول</TableCell>
                  <TableCell>نوع</TableCell>
                  <TableCell>بارکد</TableCell>
                  <TableCell>گروه</TableCell>
                  <TableCell>واحد</TableCell>
                  <TableCell align="left">قیمت فروش</TableCell>
                  <TableCell>وضعیت</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {products.map((product) => {
                  const typeStyle =
                    TYPE_LABELS[product.product_type] ??
                    TYPE_LABELS.raw_material;

                  const displayPrice =
                    product.product_type === "finished_good"
                      ? product.computed_sale_price
                      : product.sale_price;

                  return (
                    <TableRow
                      key={product.product_id}
                      hover
                      onClick={() =>
                        router.push(`/erp/products/${product.product_id}`)
                      }
                      sx={{
                        cursor: "pointer",
                        "&:last-child td": { borderBottom: 0 },
                      }}
                    >
                      <TableCell
                        sx={{ fontWeight: 600, color: "text.primary" }}
                      >
                        {product.product_name}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={typeStyle.label}
                          size="small"
                          sx={{
                            fontSize: 9.5,
                            height: 20,
                            bgcolor: typeStyle.bg,
                            color: typeStyle.color,
                            fontWeight: 700,
                          }}
                        />
                      </TableCell>
                      <TableCell
                        sx={{
                          direction: "ltr",
                          textAlign: "right",
                          color: "text.secondary",
                          fontFamily: "monospace",
                        }}
                      >
                        {product.barcode ?? "—"}
                      </TableCell>
                      <TableCell sx={{ color: "text.secondary" }}>
                        {product.product_group_name ?? "—"}
                      </TableCell>
                      <TableCell sx={{ color: "text.secondary" }}>
                        {product.unit_name ?? "—"}
                      </TableCell>
                      <TableCell align="left" sx={{ fontWeight: 600 }}>
                        {product.product_type === "finished_good" &&
                        !product.has_recipe ? (
                          <Typography
                            component="span"
                            sx={{
                              fontSize: 10,
                              color: "text.secondary",
                            }}
                          >
                            بدون رسپی
                          </Typography>
                        ) : (
                          formatCurrency(displayPrice)
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={product.status ? "فعال" : "غیرفعال"}
                          size="small"
                          color={product.status ? "success" : "error"}
                          variant="outlined"
                          sx={{ fontSize: 10, height: 22 }}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      <Typography
        sx={{
          mt: 2,
          fontSize: 12,
          color: "text.secondary",
          textAlign: "center",
        }}
      >
        {total.toLocaleString("fa-IR")} محصول ثبت شده است.
      </Typography>
    </Box>
  );
}