"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowForwardRounded,
  RefreshRounded,
  WarningAmberRounded,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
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
  getInventoryAlerts,
  getInventoryWarehouses,
} from "../../../../src/services/inventory";
import type {
  InventoryAlert,
  InventoryWarehouseOption,
} from "../../../../src/types/inventory";

function formatNumber(v: string | null | undefined): string {
  if (v === null || v === undefined) return "—";
  const n = Number(v);
  if (Number.isNaN(n)) return "—";
  return n.toLocaleString("fa-IR", {
    maximumFractionDigits: 3,
  });
}

const ALERT_STYLES: Record<
  string,
  { label: string; bg: string; color: string }
> = {
  out: {
    label: "اتمام موجودی",
    bg: "rgba(211, 47, 47, 0.10)",
    color: "error.main",
  },
  below_min: {
    label: "کمتر از حداقل",
    bg: "rgba(237, 108, 2, 0.10)",
    color: "warning.main",
  },
  below_reorder: {
    label: "نقطه سفارش",
    bg: "rgba(255, 193, 7, 0.10)",
    color: "warning.dark",
  },
};

export default function AlertsPage() {
  const router = useRouter();

  const [alerts, setAlerts] = useState<InventoryAlert[]>([]);
  const [warehouses, setWarehouses] = useState<
    InventoryWarehouseOption[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [warehouseFilter, setWarehouseFilter] = useState<number | "">(
    "",
  );

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [warehousesRes, alertsRes] = await Promise.all([
        getInventoryWarehouses(),
        getInventoryAlerts(
          warehouseFilter === ""
            ? undefined
            : Number(warehouseFilter),
        ),
      ]);

      setWarehouses(warehousesRes);
      setAlerts(alertsRes.items);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "دریافت هشدارها ناموفق بود.";
      setError(message);
      setAlerts([]);
    } finally {
      setLoading(false);
    }
  }, [warehouseFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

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
      <Button
        onClick={() => router.push("/erp/inventory")}
        startIcon={<ArrowForwardRounded />}
        variant="text"
        sx={{ fontSize: 11, px: 0.5, color: "text.secondary" }}
      >
        بازگشت به انبار
      </Button>

      <Box
        sx={{
          mt: 1,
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
            نانوا ERP / INVENTORY / ALERTS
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
            هشدارهای موجودی
          </Typography>
          <Typography
            sx={{ mt: 0.6, fontSize: 12, color: "text.secondary" }}
          >
            اقلامی که نیاز به تأمین مجدد دارند
          </Typography>
        </Box>

        <Button
          onClick={() => void loadData()}
          variant="text"
          startIcon={<RefreshRounded />}
          sx={{ minHeight: 44 }}
        >
          بروزرسانی
        </Button>
      </Box>

      {/* Filter */}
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
          sx={{ minWidth: 200 }}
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
      </Paper>

      {/* Summary */}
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
            borderColor: "error.light",
            borderRadius: 2,
            minWidth: 150,
            flex: "1 1 150px",
            bgcolor: "rgba(211, 47, 47, 0.03)",
          }}
        >
          <Typography
            sx={{
              fontSize: 10,
              color: "text.secondary",
              fontWeight: 700,
            }}
          >
            اتمام موجودی
          </Typography>
          <Typography
            sx={{
              mt: 0.6,
              fontSize: 18,
              fontWeight: 900,
              color: "error.main",
            }}
          >
            {outCount.toLocaleString("fa-IR")}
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
            کمتر از حداقل
          </Typography>
          <Typography
            sx={{
              mt: 0.6,
              fontSize: 18,
              fontWeight: 900,
              color: "warning.main",
            }}
          >
            {lowCount.toLocaleString("fa-IR")}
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
            نقطه سفارش
          </Typography>
          <Typography
            sx={{
              mt: 0.6,
              fontSize: 18,
              fontWeight: 900,
              color: "warning.dark",
            }}
          >
            {reorderCount.toLocaleString("fa-IR")}
          </Typography>
        </Paper>
      </Box>

      {/* Table */}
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
        ) : alerts.length === 0 ? (
          <Box
            sx={{
              py: 6,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 1.5,
            }}
          >
            <WarningAmberRounded
              sx={{ fontSize: 48, color: "success.main" }}
            />
            <Typography
              sx={{ fontSize: 14, fontWeight: 700, color: "success.main" }}
            >
              هیچ هشداری وجود ندارد
            </Typography>
            <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
              تمام اقلام بالای حداقل موجودی هستند.
            </Typography>
          </Box>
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
                    حداقل
                  </TableCell>
                  <TableCell
                    sx={{
                      fontSize: 10,
                      fontWeight: 700,
                      textAlign: "right",
                    }}
                  >
                    نقطه سفارش
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    نوع هشدار
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {alerts.map((a, idx) => {
                  const style =
                    ALERT_STYLES[a.alert_type] ??
                    ALERT_STYLES.below_min;
                  return (
                    <TableRow
                      key={`${a.product_id}-${a.warehouse_id}-${idx}`}
                      hover
                      onClick={() =>
                        router.push(
                          `/erp/inventory/${a.product_id}`,
                        )
                      }
                      sx={{ cursor: "pointer" }}
                    >
                      <TableCell
                        sx={{ fontSize: 12, fontWeight: 700 }}
                      >
                        {a.product_name}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 10,
                          direction: "ltr",
                          textAlign: "right",
                          color: "text.secondary",
                        }}
                      >
                        {a.product_barcode ?? "—"}
                      </TableCell>
                      <TableCell sx={{ fontSize: 11 }}>
                        {a.warehouse_name ?? "—"}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 12,
                          textAlign: "right",
                          fontWeight: 800,
                          color: style.color,
                        }}
                      >
                        {formatNumber(a.quantity)}{" "}
                        <Typography
                          component="span"
                          sx={{
                            fontSize: 9,
                            color: "text.secondary",
                          }}
                        >
                          {a.unit_name ?? ""}
                        </Typography>
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 11,
                          textAlign: "right",
                          color: "text.secondary",
                        }}
                      >
                        {formatNumber(a.min_stock)}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 11,
                          textAlign: "right",
                          color: "text.secondary",
                        }}
                      >
                        {formatNumber(a.reorder_point)}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={style.label}
                          size="small"
                          sx={{
                            fontSize: 9.5,
                            height: 20,
                            bgcolor: style.bg,
                            color: style.color,
                            fontWeight: 700,
                          }}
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

      <Typography sx={{ mt: 1.5, fontSize: 11, color: "text.secondary" }}>
        {alerts.length.toLocaleString("fa-IR")} هشدار
      </Typography>
    </Box>
  );
}