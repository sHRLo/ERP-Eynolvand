"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AddRounded,
  HistoryRounded,
  Inventory2Outlined,
  RefreshRounded,
  SearchRounded,
  SwapHorizRounded,
  WarningAmberRounded,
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
  Tooltip,
  Typography,
} from "@mui/material";
import {
  getInventoryAlerts,
  getInventoryBalances,
  getInventoryWarehouses,
} from "../../../src/services/inventory";
import type {
  InventoryAlert,
  InventoryBalance,
  InventoryWarehouseOption,
} from "../../../src/types/inventory";

function formatNumber(
  value: string | number | null | undefined,
): string {
  if (value === null || value === undefined) return "—";
  const n = Number(value);
  if (Number.isNaN(n)) return "—";
  return n.toLocaleString("fa-IR", {
    maximumFractionDigits: 3,
  });
}

function formatCurrency(
  value: string | number | null | undefined,
): string {
  if (value === null || value === undefined) return "—";
  const n = Number(value);
  if (Number.isNaN(n)) return "—";
  return `${n.toLocaleString("fa-IR", {
    maximumFractionDigits: 0,
  })} ریال`;
}

const STATUS_STYLES: Record<
  string,
  { label: string; bg: string; color: string }
> = {
  out: {
    label: "اتمام",
    bg: "rgba(211, 47, 47, 0.10)",
    color: "error.main",
  },
  low: {
    label: "کمبود",
    bg: "rgba(237, 108, 2, 0.10)",
    color: "warning.main",
  },
  reorder: {
    label: "نقطه سفارش",
    bg: "rgba(255, 193, 7, 0.10)",
    color: "warning.dark",
  },
  over: {
    label: "مازاد",
    bg: "rgba(25, 118, 210, 0.10)",
    color: "info.main",
  },
  normal: {
    label: "نرمال",
    bg: "rgba(46, 125, 50, 0.10)",
    color: "success.main",
  },
};

export default function InventoryPage() {
  const router = useRouter();

  const [balances, setBalances] = useState<InventoryBalance[]>([]);
  const [warehouses, setWarehouses] = useState<
    InventoryWarehouseOption[]
  >([]);
  const [alerts, setAlerts] = useState<InventoryAlert[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [warehouseFilter, setWarehouseFilter] = useState<number | "">("");
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [onlyBelowMin, setOnlyBelowMin] = useState(false);
  const [onlyBelowReorder, setOnlyBelowReorder] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [warehousesRes, balancesRes, alertsRes] =
        await Promise.all([
          getInventoryWarehouses(),
          getInventoryBalances({
            search: search.trim() || undefined,
            warehouse_id:
              warehouseFilter === ""
                ? undefined
                : Number(warehouseFilter),
            only_in_stock: onlyInStock || undefined,
            only_below_min: onlyBelowMin || undefined,
            only_below_reorder: onlyBelowReorder || undefined,
            skip: 0,
            limit: 200,
          }),
          getInventoryAlerts(
            warehouseFilter === ""
              ? undefined
              : Number(warehouseFilter),
          ).catch(() => ({ items: [], total: 0 })),
        ]);

      setWarehouses(warehousesRes);
      setBalances(balancesRes.items);
      setTotal(balancesRes.total);
      setAlerts(alertsRes.items);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "دریافت موجودی انبار ناموفق بود.";
      setError(message);
      setBalances([]);
      setAlerts([]);
    } finally {
      setLoading(false);
    }
  }, [
    search,
    warehouseFilter,
    onlyInStock,
    onlyBelowMin,
    onlyBelowReorder,
  ]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void loadData();
  };

  const clearFilters = () => {
    setSearch("");
    setWarehouseFilter("");
    setOnlyInStock(false);
    setOnlyBelowMin(false);
    setOnlyBelowReorder(false);
  };

  const hasFilters =
    search.trim() !== "" ||
    warehouseFilter !== "" ||
    onlyInStock ||
    onlyBelowMin ||
    onlyBelowReorder;

  const totalValue = balances.reduce(
    (sum, b) => sum + Number(b.total_value || 0),
    0,
  );
  const totalQty = balances.length;

  const outCount = alerts.filter(
    (a) => a.alert_type === "out",
  ).length;
  const lowCount = alerts.filter(
    (a) => a.alert_type === "below_min",
  ).length;
  const reorderCount = alerts.filter(
    (a) => a.alert_type === "below_reorder",
  ).length;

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
            نانوا ERP / INVENTORY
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
            انبار
          </Typography>
          <Typography
            sx={{ mt: 0.6, fontSize: 12, color: "text.secondary" }}
          >
            مدیریت موجودی و حرکات انبار
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          <Button
            onClick={() => void loadData()}
            variant="text"
            startIcon={<RefreshRounded />}
            sx={{ minHeight: 44 }}
          >
            بروزرسانی
          </Button>
          <Button
            variant="outlined"
            startIcon={<HistoryRounded />}
            onClick={() => router.push("/erp/inventory/movements")}
            sx={{ minHeight: 44 }}
          >
            کاردکس
          </Button>
          <Button
            variant="outlined"
            color="warning"
            startIcon={<SwapHorizRounded />}
            onClick={() => router.push("/erp/inventory/operations")}
            sx={{ minHeight: 44 }}
          >
            عملیات
          </Button>
          <Button
            variant="outlined"
            color="info"
            startIcon={<Inventory2Outlined />}
            onClick={() => router.push("/erp/inventory/initial-stock")}
            sx={{ minHeight: 44 }}
          >
            موجودی اول دوره
          </Button>
        </Box>
      </Box>

      {alerts.length > 0 && (
        <Paper
          elevation={0}
          sx={{
            mt: 2.5,
            p: 1.8,
            border: "1px solid",
            borderColor: "warning.light",
            borderRadius: 2,
            bgcolor: "rgba(237, 108, 2, 0.04)",
            display: "flex",
            alignItems: "center",
            gap: 2,
            flexWrap: "wrap",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <WarningAmberRounded
              sx={{ color: "warning.main", fontSize: 22 }}
            />
            <Typography
              sx={{
                fontSize: 12,
                fontWeight: 800,
                color: "warning.dark",
              }}
            >
              هشدار موجودی
            </Typography>
          </Box>
          {outCount > 0 && (
            <Chip
              label={`${outCount.toLocaleString("fa-IR")} اتمام`}
              size="small"
              sx={{
                bgcolor: "rgba(211, 47, 47, 0.10)",
                color: "error.main",
                fontSize: 10,
                fontWeight: 700,
              }}
            />
          )}
          {lowCount > 0 && (
            <Chip
              label={`${lowCount.toLocaleString("fa-IR")} کمبود`}
              size="small"
              sx={{
                bgcolor: "rgba(237, 108, 2, 0.10)",
                color: "warning.main",
                fontSize: 10,
                fontWeight: 700,
              }}
            />
          )}
          {reorderCount > 0 && (
            <Chip
              label={`${reorderCount.toLocaleString("fa-IR")} نقطه سفارش`}
              size="small"
              sx={{
                bgcolor: "rgba(255, 193, 7, 0.10)",
                color: "warning.dark",
                fontSize: 10,
                fontWeight: 700,
              }}
            />
          )}
          <Box sx={{ flex: 1 }} />
          <Button
            size="small"
            onClick={() => router.push("/erp/inventory/alerts")}
            sx={{ fontSize: 11 }}
          >
            مشاهده همه
          </Button>
        </Paper>
      )}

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
            placeholder="جستجو بر اساس نام محصول یا بارکد"
            size="small"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ flex: "1 1 260px", minWidth: 220 }}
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
            value={
              warehouseFilter === ""
                ? ""
                : String(warehouseFilter)
            }
            onChange={(e) =>
              setWarehouseFilter(
                e.target.value === ""
                  ? ""
                  : Number(e.target.value),
              )
            }
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="">همه انبارها</MenuItem>
            {warehouses.map((w) => (
              <MenuItem
                key={w.warehouse_id}
                value={String(w.warehouse_id)}
              >
                {w.warehouse_name}
              </MenuItem>
            ))}
          </TextField>
          <Chip
            label="فقط موجود"
            onClick={() => setOnlyInStock((v) => !v)}
            variant={onlyInStock ? "filled" : "outlined"}
            sx={{ fontSize: 11, cursor: "pointer" }}
          />
          <Chip
            label="کمتر از حداقل"
            onClick={() => setOnlyBelowMin((v) => !v)}
            variant={onlyBelowMin ? "filled" : "outlined"}
            color="warning"
            sx={{ fontSize: 11, cursor: "pointer" }}
          />
          <Chip
            label="نقطه سفارش"
            onClick={() => setOnlyBelowReorder((v) => !v)}
            variant={onlyBelowReorder ? "filled" : "outlined"}
            color="warning"
            sx={{ fontSize: 11, cursor: "pointer" }}
          />
          <Button type="submit" variant="outlined" sx={{ minHeight: 40 }}>
            جستجو
          </Button>
          {hasFilters && (
            <Button
              variant="text"
              color="error"
              onClick={clearFilters}
              sx={{ minHeight: 40 }}
            >
              پاک کردن
            </Button>
          )}
        </Box>
      </Paper>

      <Box
        sx={{
          mt: 2,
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
            تعداد رکورد
          </Typography>
          <Typography sx={{ mt: 0.6, fontSize: 15, fontWeight: 800 }}>
            {totalQty.toLocaleString("fa-IR")}
          </Typography>
        </Paper>
        <Paper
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
            ارزش کل موجودی
          </Typography>
          <Typography sx={{ mt: 0.6, fontSize: 15, fontWeight: 800 }}>
            {formatCurrency(totalValue)}
          </Typography>
        </Paper>
        <Paper
          elevation={0}
          sx={{
            p: 1.8,
            border: "1px solid",
            borderColor: "warning.light",
            borderRadius: 2,
            minWidth: 150,
            flex: "1 1 150px",
            bgcolor: "rgba(237, 108, 2, 0.03)",
          }}
        >
          <Typography
            sx={{
              fontSize: 10,
              color: "text.secondary",
              fontWeight: 700,
            }}
          >
            هشدارهای موجودی
          </Typography>
          <Typography
            sx={{
              mt: 0.6,
              fontSize: 15,
              fontWeight: 800,
              color:
                alerts.length > 0
                  ? "warning.main"
                  : "success.main",
            }}
          >
            {alerts.length.toLocaleString("fa-IR")}
          </Typography>
        </Paper>
      </Box>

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
        ) : balances.length === 0 ? (
          <Typography
            sx={{
              fontSize: 12,
              color: "text.secondary",
              textAlign: "center",
              py: 5,
            }}
          >
            موجودی‌ای یافت نشد.
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    کالا
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    بارکد
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    انبار
                  </TableCell>
                  <TableCell
                    sx={{
                      fontSize: 10,
                      fontWeight: 700,
                      textAlign: "right",
                    }}
                  >
                    موجودی
                  </TableCell>
                  <TableCell
                    sx={{
                      fontSize: 10,
                      fontWeight: 700,
                      textAlign: "right",
                    }}
                  >
                    قابل فروش
                  </TableCell>
                  <TableCell
                    sx={{
                      fontSize: 10,
                      fontWeight: 700,
                      textAlign: "right",
                    }}
                  >
                    حداقل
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
                    ارزش کل
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    وضعیت
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {balances.map((balance) => {
                  const statusStyle =
                    STATUS_STYLES[balance.stock_status] ??
                    STATUS_STYLES.normal;

                  return (
                    <TableRow
                      key={balance.inventory_balance_id}
                      hover
                      onClick={() =>
                        router.push(
                          `/erp/inventory/${balance.product_id}`,
                        )
                      }
                      sx={{
                        cursor: "pointer",
                        "&:last-child td": { borderBottom: 0 },
                      }}
                    >
                      <TableCell sx={{ fontSize: 12, fontWeight: 700 }}>
                        {balance.product_name ?? "—"}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 10,
                          direction: "ltr",
                          textAlign: "right",
                          color: "text.secondary",
                        }}
                      >
                        {balance.product_barcode ?? "—"}
                      </TableCell>
                      <TableCell sx={{ fontSize: 11 }}>
                        {balance.warehouse_name ?? "—"}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 11,
                          textAlign: "right",
                          fontWeight: 700,
                        }}
                      >
                        {formatNumber(balance.quantity)}{" "}
                        <Typography
                          component="span"
                          sx={{
                            fontSize: 9,
                            color: "text.secondary",
                          }}
                        >
                          {balance.unit_name ?? ""}
                        </Typography>
                      </TableCell>
                      <TableCell
                        sx={{ fontSize: 11, textAlign: "right" }}
                      >
                        {formatNumber(balance.available_quantity)}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 11,
                          textAlign: "right",
                          color: "text.secondary",
                        }}
                      >
                        {formatNumber(balance.min_stock)}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 11,
                          textAlign: "right",
                          color: "text.secondary",
                        }}
                      >
                        {formatCurrency(balance.highest_cost)}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 11,
                          textAlign: "right",
                          fontWeight: 700,
                        }}
                      >
                        {formatCurrency(balance.total_value)}
                      </TableCell>
                      <TableCell>
                        <Tooltip title={statusStyle.label}>
                          <Chip
                            label={statusStyle.label}
                            size="small"
                            sx={{
                              fontSize: 9.5,
                              height: 20,
                              bgcolor: statusStyle.bg,
                              color: statusStyle.color,
                              fontWeight: 700,
                            }}
                          />
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      <Typography sx={{ mt: 1.5, fontSize: 11, color: "text.secondary" }}>
        {total.toLocaleString("fa-IR")} رکورد
      </Typography>
    </Box>
  );
}