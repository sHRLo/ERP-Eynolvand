"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AccountBalanceWalletOutlined,
  AttachMoneyOutlined,
  Inventory2Outlined,
  LocalMallOutlined,
  PeopleAltOutlined,
  RefreshRounded,
  ShoppingCartOutlined,
  TrendingUpOutlined,
  WarningAmberRounded,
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
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  getDashboardAlerts,
  getDashboardKpi,
  getRecentActivities,
  getSalesTrend,
  getTopCustomers,
  getTopProducts,
} from "../../src/services/dashboard";
import type {
  DashboardAlert,
  DashboardKpi,
  RecentActivity,
  SalesTrendPoint,
  TopCustomer,
  TopProduct,
} from "../../src/types/dashboard";

function formatCurrency(
  v: string | number | null | undefined,
): string {
  if (v === null || v === undefined) return "—";
  const n = Number(v);
  if (Number.isNaN(n)) return "—";
  return `${n.toLocaleString("fa-IR", {
    maximumFractionDigits: 0,
  })} ریال`;
}

function formatNumber(
  v: string | number | null | undefined,
): string {
  if (v === null || v === undefined) return "—";
  const n = Number(v);
  if (Number.isNaN(n)) return "—";
  return n.toLocaleString("fa-IR", {
    maximumFractionDigits: 2,
  });
}

function formatUnitName(unitName: string | null | undefined): string {
  if (!unitName) return "";
  const labels: Record<string, string> = {
    piece: "عدد",
    kilogram: "کیلوگرم",
    liter: "لیتر",
  };
  return labels[unitName.toLowerCase()] ?? unitName;
}

function formatDate(v: string): string {
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("fa-IR", {
    month: "2-digit",
    day: "2-digit",
  });
}

function formatDateTime(v: string): string {
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("fa-IR", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const ACTIVITY_STYLES: Record<
  string,
  { label: string; bg: string; color: string }
> = {
  sale: {
    label: "فروش",
    bg: "rgba(201,111,69,0.12)",
    color: "secondary.dark",
  },
  purchase: {
    label: "خرید",
    bg: "rgba(115,86,63,0.10)",
    color: "primary.light",
  },
  inventory: {
    label: "انبار",
    bg: "rgba(240,185,145,0.22)",
    color: "secondary.dark",
  },
};

const COLORS = [
  "#C96F45",
  "#9E4B2D",
  "#73563F",
  "#D59A63",
  "#B85F45",
  "#8A6A52",
  "#E3B27D",
];

const DASHBOARD_PANEL_SX = {
  border: "1px solid",
  borderColor: "divider",
  borderRadius: "16px",
  bgcolor: "background.paper",
  boxShadow: "0 8px 24px rgba(53,37,27,0.045)",
  overflow: "hidden",
} as const;

export default function DashboardPage() {
  const router = useRouter();

  const [kpi, setKpi] = useState<DashboardKpi | null>(null);
  const [alerts, setAlerts] = useState<DashboardAlert[]>([]);
  const [trend, setTrend] = useState<SalesTrendPoint[]>([]);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [topCustomers, setTopCustomers] = useState<TopCustomer[]>(
    [],
  );
  const [activities, setActivities] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [
        kpiRes,
        alertsRes,
        trendRes,
        topProdRes,
        topCustRes,
        actRes,
      ] = await Promise.all([
        getDashboardKpi(),
        getDashboardAlerts().catch(() => ({
          items: [],
          total: 0,
        })),
        getSalesTrend(30).catch(() => ({ points: [] })),
        getTopProducts(30, 5).catch(() => ({ items: [] })),
        getTopCustomers(30, 5).catch(() => ({ items: [] })),
        getRecentActivities(10).catch(() => ({ items: [] })),
      ]);

      setKpi(kpiRes);
      setAlerts(alertsRes.items);
      setTrend(trendRes.points);
      setTopProducts(topProdRes.items);
      setTopCustomers(topCustRes.items);
      setActivities(actRes.items);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "دریافت اطلاعات داشبورد ناموفق بود.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadAll();
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [loadAll]);

  if (loading) {
    return (
      <Box
        sx={{ minHeight: 400, display: "grid", placeItems: "center" }}
      >
        <CircularProgress size={32} color="secondary" />
      </Box>
    );
  }

  if (error || !kpi) {
    return (
      <Alert
        severity="error"
        sx={{ borderRadius: 2 }}
        action={
          <Button
            color="inherit"
            size="small"
            onClick={() => void loadAll()}
          >
            تلاش مجدد
          </Button>
        }
      >
        {error ?? "خطای دریافت اطلاعات."}
      </Alert>
    );
  }

  const kpiCards = [
    {
      label: "فروش امروز",
      value: formatCurrency(kpi.sales_today),
      sub: `${kpi.sales_today_count.toLocaleString("fa-IR")} فاکتور`,
      icon: <ShoppingCartOutlined />,
      color: "#6D8B57",
      bg: "rgba(109,139,87,0.12)",
      link: "/erp/sales",
    },
    {
      label: "فروش این ماه",
      value: formatCurrency(kpi.sales_this_month),
      sub: `${kpi.sales_this_month_count.toLocaleString("fa-IR")} فاکتور`,
      icon: <AttachMoneyOutlined />,
      color: "#C96F45",
      bg: "rgba(201,111,69,0.12)",
      link: "/erp/sales",
    },
    {
      label: "سود این ماه",
      value: formatCurrency(kpi.profit_this_month),
      sub: "بر اساس بهای تمام‌شده",
      icon: <TrendingUpOutlined />,
      color: "#6D8B57",
      bg: "rgba(109,139,87,0.12)",
      link: "/erp/sales",
    },
    {
      label: "خرید این ماه",
      value: formatCurrency(kpi.purchases_this_month),
      sub: `${kpi.purchases_this_month_count.toLocaleString("fa-IR")} فاکتور`,
      icon: <LocalMallOutlined />,
      color: "#73563F",
      bg: "rgba(115,86,63,0.12)",
      link: "/erp/purchasing",
    },
    {
      label: "ارزش موجودی",
      value: formatCurrency(kpi.inventory_value),
      sub: "ارزش لحظه‌ای انبار",
      icon: <Inventory2Outlined />,
      color: "#9E4B2D",
      bg: "rgba(158,75,45,0.12)",
      link: "/erp/inventory",
    },
    {
      label: "مطالبات (دریافتنی)",
      value: formatCurrency(kpi.receivable_amount),
      sub: "مانده فروش‌های پرداخت‌نشده",
      icon: <AccountBalanceWalletOutlined />,
      color: "#D28250",
      bg: "rgba(210,130,80,0.12)",
      link: "/erp/sales?payment_status=unpaid",
    },
    {
      label: "بدهی (پرداختنی)",
      value: formatCurrency(kpi.payable_amount),
      sub: "مانده خریدهای پرداخت‌نشده",
      icon: <AccountBalanceWalletOutlined />,
      color: "#B94A48",
      bg: "rgba(185,74,72,0.10)",
      link: "/erp/purchasing",
    },
    {
      label: "مشتریان فعال",
      value: kpi.active_customers.toLocaleString("fa-IR"),
      sub: `${kpi.total_products.toLocaleString("fa-IR")} محصول فعال`,
      icon: <PeopleAltOutlined />,
      color: "#73563F",
      bg: "rgba(115,86,63,0.12)",
      link: "/erp/customers",
    },
  ];

  return (
    <Box sx={{ maxWidth: 1580, mx: "auto" }}>
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography
            sx={{
              fontSize: 10,
              fontWeight: 800,
              letterSpacing: 1.5,
              color: "secondary.main",
            }}
          >
            نانوا ERP / DASHBOARD
          </Typography>
          <Typography
            component="h1"
            sx={{
              mt: 0.7,
              fontSize: { xs: 26, md: 34 },
              fontWeight: 800,
              color: "text.primary",
            }}
          >
            داشبورد مدیریتی
          </Typography>
          <Typography
            sx={{ mt: 0.6, fontSize: 12, color: "text.secondary" }}
          >
            نمای کلی کسب‌وکار
          </Typography>
        </Box>

        <Button
          onClick={() => void loadAll()}
          variant="outlined"
          startIcon={<RefreshRounded />}
          sx={{
            minHeight: 44,
            px: 2.2,
            borderRadius: "12px",
            borderColor: "rgba(201,111,69,0.28)",
            color: "secondary.dark",
            bgcolor: "rgba(201,111,69,0.06)",
            fontWeight: 700,
            "&:hover": {
              borderColor: "secondary.main",
              bgcolor: "rgba(201,111,69,0.12)",
            },
          }}
        >
          بروزرسانی
        </Button>
      </Box>

      {/* KPI Grid */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "1fr 1fr",
            md: "1fr 1fr 1fr 1fr",
          },
          gap: 2,
        }}
      >
        {kpiCards.map((card) => (
          <Paper
            key={card.label}
            elevation={0}
            onClick={() => router.push(card.link)}
            sx={{
              position: "relative",
              p: 2.2,
              border: "1px solid",
              borderColor: "divider",
              borderRight: "4px solid",
              borderRightColor: card.color,
              borderRadius: "16px",
              cursor: "pointer",
              bgcolor: "background.paper",
              boxShadow: "0 6px 20px rgba(53,37,27,0.045)",
              transition: "all 0.22s ease",
              "&:hover": {
                borderColor: "secondary.main",
                borderRightColor: card.color,
                transform: "translateY(-3px)",
                boxShadow: "0 12px 28px rgba(53,37,27,0.09)",
              },
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                mb: 1.2,
              }}
            >
              <Typography
                sx={{
                  flex: 1,
                  minWidth: 0,
                  fontSize: 12,
                  fontWeight: 700,
                  color: "text.secondary",
                  lineHeight: 1.6,
                }}
              >
                {card.label}
              </Typography>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: "12px",
                  bgcolor: card.bg,
                  color: card.color,
                  display: "grid",
                  placeItems: "center",
                  "& svg": { fontSize: 19 },
                }}
              >
                {card.icon}
              </Box>
            </Box>
            <Typography
              sx={{
                fontSize: 18,
                fontWeight: 900,
                color: "text.primary",
                mb: 0.4,
                lineHeight: 1.5,
              }}
            >
              {card.value}
            </Typography>
            <Typography
              sx={{ fontSize: 11, color: "text.secondary", lineHeight: 1.6 }}
            >
              {card.sub}
            </Typography>
          </Paper>
        ))}
      </Box>

      {/* Alerts + Recent Activities Row */}
      <Box
        sx={{
          mt: 3,
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1.2fr 1fr" },
          gap: 2,
        }}
      >
        {/* Alerts */}
        <Paper
          elevation={0}
          sx={DASHBOARD_PANEL_SX}
        >
          <Box
            sx={{
              p: 1.8,
              bgcolor: "rgba(115,86,63,0.035)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Box
              sx={{ display: "flex", alignItems: "center", gap: 1 }}
            >
              <WarningAmberRounded
                sx={{ fontSize: 20, color: "warning.main" }}
              />
              <Typography sx={{ fontSize: 15, fontWeight: 800 }}>
                هشدارها
              </Typography>
              {alerts.length > 0 && (
                <Chip
                  label={alerts.length.toLocaleString("fa-IR")}
                  size="small"
                  sx={{
                    height: 18,
                    fontSize: 10,
                    bgcolor: "rgba(237, 108, 2, 0.10)",
                    color: "warning.main",
                    fontWeight: 700,
                  }}
                />
              )}
            </Box>
            <Button
              size="small"
              onClick={() => router.push("/erp/inventory/alerts")}
              sx={{ fontSize: 12 }}
            >
              مشاهده همه
            </Button>
          </Box>
          <Divider />
          {alerts.length === 0 ? (
            <Typography
              sx={{
                fontSize: 12,
                color: "success.main",
                textAlign: "center",
                py: 4,
                fontWeight: 700,
              }}
            >
              ✓ همه چیز مرتبه
            </Typography>
          ) : (
            <Box sx={{ maxHeight: 340, overflowY: "auto" }}>
              {alerts.map((a, i) => (
                <Box
                  key={i}
                  onClick={() =>
                    a.link ? router.push(a.link) : undefined
                  }
                  sx={{
                    px: 1.8,
                    py: 1.2,
                    borderBottom: "1px solid",
                    borderColor: "divider",
                    cursor: a.link ? "pointer" : "default",
                    "&:last-child": { borderBottom: 0 },
                    "&:hover": a.link
                      ? { bgcolor: "rgba(0,0,0,0.02)" }
                      : {},
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      gap: 1,
                      alignItems: "flex-start",
                    }}
                  >
                    <Box
                      sx={{
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        bgcolor:
                          a.alert_type === "inventory_low"
                            ? "warning.main"
                            : "error.main",
                        mt: 0.7,
                        flexShrink: 0,
                      }}
                    />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        sx={{
                          fontSize: 13,
                          fontWeight: 700,
                          mb: 0.3,
                        }}
                      >
                        {a.alert_type === "inventory" ||
                        a.alert_type === "inventory_low"
                          ? "موجودی کم"
                          : a.title}
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: 11.5,
                          color: "text.secondary",
                          lineHeight: 1.6,
                        }}
                      >
                        {a.message}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              ))}
            </Box>
          )}
        </Paper>

        {/* Recent Activities */}
        <Paper
          elevation={0}
          sx={DASHBOARD_PANEL_SX}
        >
          <Box sx={{ p: 1.8, bgcolor: "rgba(115,86,63,0.035)" }}>
            <Typography sx={{ fontSize: 15, fontWeight: 800 }}>
              فعالیت‌های اخیر
            </Typography>
          </Box>
          <Divider />
          {activities.length === 0 ? (
            <Typography
              sx={{
                fontSize: 12,
                color: "text.secondary",
                textAlign: "center",
                py: 4,
              }}
            >
              فعالیتی ثبت نشده است.
            </Typography>
          ) : (
            <Box sx={{ maxHeight: 340, overflowY: "auto" }}>
              {activities.map((act, i) => {
                const style =
                  ACTIVITY_STYLES[act.activity_type] ??
                  ACTIVITY_STYLES.sale;
                return (
                  <Box
                    key={i}
                    sx={{
                      px: 1.8,
                      py: 1.2,
                      borderBottom: "1px solid",
                      borderColor: "divider",
                      "&:last-child": { borderBottom: 0 },
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          gap: 1,
                          alignItems: "center",
                        }}
                      >
                        <Chip
                          label={style.label}
                          size="small"
                          sx={{
                            height: 20,
                            fontSize: 10,
                            bgcolor: style.bg,
                            color: style.color,
                            fontWeight: 700,
                          }}
                        />
                      </Box>
                      {act.amount && (
                        <Typography
                          sx={{
                            fontSize: 12,
                            fontWeight: 800,
                            color: "text.primary",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {formatCurrency(act.amount)}
                        </Typography>
                      )}
                    </Box>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: 11,
                          color: "text.secondary",
                          minWidth: 0,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          textAlign: "right",
                        }}
                      >
                        {act.subtitle ?? ""}
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: 10.5,
                          color: "text.secondary",
                          whiteSpace: "nowrap",
                          textAlign: "left",
                        }}
                      >
                        {formatDateTime(act.date)}
                      </Typography>
                    </Box>
                  </Box>
                );
              })}
            </Box>
          )}
        </Paper>
      </Box>

      {/* Sales Trend Chart */}
      <Paper
        elevation={0}
        sx={{ ...DASHBOARD_PANEL_SX, mt: 3 }}
      >
        <Box sx={{ p: 2, bgcolor: "rgba(115,86,63,0.035)" }}>
          <Typography
            sx={{ fontSize: 15, fontWeight: 800, textAlign: "right" }}
          >
            روند فروش ۳۰ روز اخیر
          </Typography>
        </Box>
        <Divider />
        <Box
          sx={{
            p: { xs: 1, sm: 2 },
            height: 300,
          }}
          dir="ltr"
        >
          {trend.length === 0 ? (
            <Typography
              sx={{
                fontSize: 12,
                color: "text.secondary",
                textAlign: "center",
                py: 8,
              }}
            >
              داده‌ای برای نمایش وجود ندارد.
            </Typography>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={trend.map((p) => ({
                  date: p.date,
                  label: formatDate(p.date),
                  amount: Number(p.total_amount),
                  count: p.total_count,
                }))}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#E9DDD1"
                />
                <XAxis
                  dataKey="label"
                  stroke="#806E60"
                  tickMargin={10}
                  minTickGap={12}
                  style={{ fontSize: 11 }}
                />
                <YAxis
                  stroke="#806E60"
                  width={78}
                  tickMargin={8}
                  domain={[0, (max: number) => Math.max(max * 1.5, 1)]}
                  style={{ fontSize: 11 }}
                  tickFormatter={(v) =>
                    Number(v).toLocaleString("fa-IR")
                  }
                />
                <RechartsTooltip
                  formatter={(value) => {
                    const num = Number(value);
                    return [
                      `${num.toLocaleString("fa-IR")} ریال`,
                      "فروش",
                    ];
                  }}
                  labelStyle={{ fontSize: 12 }}
                  contentStyle={{
                    fontSize: 12,
                    fontFamily: '"Yekan Bakh", Tahoma, Arial, sans-serif',
                    direction: "rtl",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="amount"
                  stroke="#C96F45"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: "#C96F45" }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </Box>
      </Paper>

      {/* Top Products + Top Customers */}
      <Box
        sx={{
          mt: 3,
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
          gap: 2,
        }}
      >
        {/* Top Products */}
        <Paper
          elevation={0}
          sx={DASHBOARD_PANEL_SX}
        >
          <Box sx={{ p: 1.8, bgcolor: "rgba(115,86,63,0.035)" }}>
            <Typography sx={{ fontSize: 15, fontWeight: 800 }}>
              پرفروش‌ترین محصولات (۳۰ روز)
            </Typography>
          </Box>
          <Divider />
          {topProducts.length === 0 ? (
            <Typography
              sx={{
                fontSize: 12,
                color: "text.secondary",
                textAlign: "center",
                py: 4,
              }}
            >
              داده‌ای موجود نیست.
            </Typography>
          ) : (
            <Box sx={{ p: 1.5 }}>
              {topProducts.map((p, i) => {
                const maxAmount = Math.max(
                  ...topProducts.map((tp) =>
                    Number(tp.total_amount),
                  ),
                );
                const percentage =
                  maxAmount > 0
                    ? (Number(p.total_amount) / maxAmount) * 100
                    : 0;

                return (
                  <Box
                    key={p.product_id}
                    onClick={() =>
                      router.push(
                        `/erp/inventory/${p.product_id}`,
                      )
                    }
                    sx={{
                      mb: 1.5,
                      cursor: "pointer",
                      "&:last-child": { mb: 0 },
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 0.6,
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          minWidth: 0,
                          flex: 1,
                        }}
                      >
                        <Box
                          sx={{
                            width: 22,
                            height: 22,
                            borderRadius: 0.8,
                            bgcolor: `${COLORS[i % COLORS.length]}22`,
                            color: COLORS[i % COLORS.length],
                            display: "grid",
                            placeItems: "center",
                            fontSize: 10,
                            fontWeight: 800,
                            flexShrink: 0,
                          }}
                        >
                          {(i + 1).toLocaleString("fa-IR")}
                        </Box>
                        <Typography
                          sx={{
                            fontSize: 12.5,
                            fontWeight: 700,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {p.product_name}
                        </Typography>
                      </Box>
                      <Typography
                        sx={{
                          fontSize: 12,
                          fontWeight: 800,
                          color: "text.primary",
                          ml: 1,
                          flexShrink: 0,
                        }}
                      >
                        {formatCurrency(p.total_amount)}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        height: 6,
                        bgcolor: "rgba(0,0,0,0.06)",
                        borderRadius: 3,
                        overflow: "hidden",
                        ml: 3.5,
                      }}
                    >
                      <Box
                        sx={{
                          height: "100%",
                          width: `${percentage}%`,
                          bgcolor: COLORS[i % COLORS.length],
                          borderRadius: 3,
                          transition: "width 0.6s ease",
                        }}
                      />
                    </Box>

                    <Typography
                      sx={{
                        fontSize: 10.5,
                        color: "text.secondary",
                        mt: 0.4,
                        ml: 3.5,
                      }}
                    >
                      {formatNumber(p.total_quantity)}{" "}
                      {formatUnitName(p.unit_name)} فروخته‌شده
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          )}
        </Paper>

        {/* Top Customers */}
        <Paper
          elevation={0}
          sx={DASHBOARD_PANEL_SX}
        >
          <Box sx={{ p: 1.8, bgcolor: "rgba(115,86,63,0.035)" }}>
            <Typography sx={{ fontSize: 15, fontWeight: 800 }}>
              مشتریان برتر (۳۰ روز)
            </Typography>
          </Box>
          <Divider />
          {topCustomers.length === 0 ? (
            <Typography
              sx={{
                fontSize: 12,
                color: "text.secondary",
                textAlign: "center",
                py: 4,
              }}
            >
              داده‌ای موجود نیست.
            </Typography>
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell
                      sx={{ fontSize: 10, fontWeight: 700 }}
                    >
                      مشتری
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 10,
                        fontWeight: 700,
                        textAlign: "center",
                      }}
                    >
                      تعداد فاکتور
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 10,
                        fontWeight: 700,
                        textAlign: "right",
                      }}
                    >
                      مجموع خرید
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {topCustomers.map((c, i) => (
                    <TableRow
                      key={i}
                      hover
                      onClick={() =>
                        c.customer_id &&
                        router.push(
                          `/erp/customers/${c.customer_id}`,
                        )
                      }
                      sx={{
                        cursor: c.customer_id
                          ? "pointer"
                          : "default",
                      }}
                    >
                      <TableCell
                        sx={{ fontSize: 11.5, fontWeight: 700 }}
                      >
                        {c.customer_name}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 11,
                          textAlign: "center",
                        }}
                      >
                        {c.sales_count.toLocaleString("fa-IR")}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 11.5,
                          textAlign: "right",
                          fontWeight: 700,
                        }}
                      >
                        {formatCurrency(c.total_amount)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>
      </Box>

      {/* Quick actions */}
      <Box
        sx={{
          mt: 3,
          display: "flex",
          gap: 1.5,
          flexWrap: "wrap",
        }}
      >
        <Button
          variant="contained"
          color="secondary"
          startIcon={<ShoppingCartOutlined />}
          onClick={() => router.push("/erp/sales/new")}
          sx={{
            minHeight: 44,
            px: 2.2,
            borderRadius: "12px",
            fontWeight: 800,
            boxShadow: "0 6px 16px rgba(201,111,69,0.2)",
            "&:hover": {
              boxShadow: "0 8px 20px rgba(201,111,69,0.28)",
            },
          }}
        >
          فروش جدید
        </Button>
        <Button
          variant="outlined"
          startIcon={<LocalMallOutlined />}
          onClick={() => router.push("/erp/purchasing/new")}
          sx={{
            minHeight: 44,
            px: 2.2,
            borderRadius: "12px",
            borderColor: "rgba(115,86,63,0.22)",
            color: "primary.main",
            bgcolor: "background.paper",
            fontWeight: 700,
            "&:hover": {
              borderColor: "primary.light",
              bgcolor: "rgba(115,86,63,0.05)",
            },
          }}
        >
          خرید جدید
        </Button>
        <Button
          variant="outlined"
          startIcon={<Inventory2Outlined />}
          onClick={() => router.push("/erp/inventory/operations")}
          sx={{
            minHeight: 44,
            px: 2.2,
            borderRadius: "12px",
            borderColor: "rgba(115,86,63,0.22)",
            color: "primary.main",
            bgcolor: "background.paper",
            fontWeight: 700,
            "&:hover": {
              borderColor: "primary.light",
              bgcolor: "rgba(115,86,63,0.05)",
            },
          }}
        >
          عملیات انبار
        </Button>
      </Box>
    </Box>
  );
}