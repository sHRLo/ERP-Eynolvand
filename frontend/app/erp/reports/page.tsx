"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AccountBalanceWalletOutlined,
  AttachMoneyOutlined,
  DownloadRounded,
  Inventory2Outlined,
  LocalMallOutlined,
  PeopleAltOutlined,
  RefreshRounded,
  ReceiptLongOutlined,
  TrendingUpRounded,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Tab,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from "recharts";
import PersianDatePicker from "../../../src/components/PersianDatePicker";
import {
  getDashboardKpi,
  getSalesTrend,
  getTopCustomers,
  getTopProducts,
} from "../../../src/services/dashboard";
import { getBalanceSheet, getIncomeStatement } from "../../../src/services/reports";
import type {
  DashboardKpi,
  SalesTrendPoint,
  TopCustomer,
  TopProduct,
} from "../../../src/types/dashboard";
import type {
  AccountBalance,
  BalanceSheet,
  IncomeStatement,
} from "../../../src/types/reports";

const PANEL_SX = {
  border: "1px solid",
  borderColor: "divider",
  borderRadius: "16px",
  bgcolor: "background.paper",
  boxShadow: "0 8px 24px rgba(53,37,27,0.045)",
  overflow: "hidden",
} as const;

const CHART_COLORS = ["#C96F45", "#73563F", "#D59A63", "#6D8B57", "#9E4B2D"];

function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function initialDateRange() {
  const today = new Date();
  const start = new Date(today);
  start.setDate(start.getDate() - 29);
  return { from: toIsoDate(start), to: toIsoDate(today) };
}

function rangeLength(from: string, to: string): number {
  const start = from.split("-").map(Number);
  const end = to.split("-").map(Number);
  const startTime = Date.UTC(start[0], start[1] - 1, start[2]);
  const endTime = Date.UTC(end[0], end[1] - 1, end[2]);
  return Math.floor((endTime - startTime) / 86_400_000) + 1;
}

function formatCurrency(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === "") return "—";
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  return amount.toLocaleString("fa-IR", { maximumFractionDigits: 0 });
}

function formatShortDate(value: string): string {
  const parts = value.split("-").map(Number);
  if (parts.length !== 3 || parts.some((part) => !Number.isFinite(part))) return "—";
  const date = new Date(parts[0], parts[1] - 1, parts[2], 12);
  return date.toLocaleDateString("fa-IR", { month: "short", day: "numeric" });
}

function aggregateSales(points: SalesTrendPoint[]) {
  const byDate = new Map<string, { date: string; sales: number; invoices: number }>();
  for (const point of points) {
    const current = byDate.get(point.date) ?? {
      date: point.date,
      sales: 0,
      invoices: 0,
    };
    current.sales += Number(point.total_amount) || 0;
    current.invoices += Number(point.total_count) || 0;
    byDate.set(point.date, current);
  }
  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
}

function AccountRows({ items }: { items: AccountBalance[] }) {
  if (items.length === 0) {
    return (
      <TableRow>
        <TableCell colSpan={3} sx={{ py: 3, textAlign: "center", color: "text.secondary" }}>
          برای این بخش حسابی ثبت نشده است.
        </TableCell>
      </TableRow>
    );
  }

  return (
    <>
      {items.map((account) => (
        <TableRow key={account.account_id} hover>
          <TableCell sx={{ direction: "ltr", textAlign: "right", whiteSpace: "nowrap" }}>
            {account.account_code}
          </TableCell>
          <TableCell>{account.account_name}</TableCell>
          <TableCell align="left" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>
            {formatCurrency(account.balance)}
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}

export default function ReportsPage() {
  const [initialRange] = useState(initialDateRange);
  const [dateFrom, setDateFrom] = useState(initialRange.from);
  const [dateTo, setDateTo] = useState(initialRange.to);
  const [selectedRange, setSelectedRange] = useState<number | null>(30);
  const [financialTab, setFinancialTab] = useState(0);
  const [kpi, setKpi] = useState<DashboardKpi | null>(null);
  const [salesPoints, setSalesPoints] = useState<SalesTrendPoint[]>([]);
  const [products, setProducts] = useState<TopProduct[]>([]);
  const [customers, setCustomers] = useState<TopCustomer[]>([]);
  const [income, setIncome] = useState<IncomeStatement | null>(null);
  const [balance, setBalance] = useState<BalanceSheet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  const loadData = useCallback(async () => {
    const currentRequestId = ++requestId.current;
    if (!dateFrom || !dateTo) {
      setError("لطفاً تاریخ شروع و پایان گزارش را انتخاب کنید.");
      setLoading(false);
      return;
    }
    if (dateFrom > dateTo) {
      setError("تاریخ شروع باید قبل از تاریخ پایان باشد.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const days = Math.max(rangeLength(dateFrom, dateTo) - 1, 1);
      const [
        kpiResult,
        trendResult,
        productResult,
        customerResult,
        incomeResult,
        balanceResult,
      ] = await Promise.all([
        getDashboardKpi(),
        getSalesTrend(days),
        getTopProducts(days, 5),
        getTopCustomers(days, 5),
        getIncomeStatement({ date_from: dateFrom, date_to: dateTo }),
        getBalanceSheet({ as_of_date: dateTo }),
      ]);
      if (currentRequestId === requestId.current) {
        setKpi(kpiResult);
        setSalesPoints(trendResult.points);
        setProducts(productResult.items);
        setCustomers(customerResult.items);
        setIncome(incomeResult);
        setBalance(balanceResult);
      }
    } catch (err) {
      if (currentRequestId === requestId.current) {
        setError(err instanceof Error ? err.message : "دریافت گزارش‌ها ناموفق بود.");
      }
    } finally {
      if (currentRequestId === requestId.current) setLoading(false);
    }
  }, [dateFrom, dateTo]);

  useEffect(() => {
    const timeout = window.setTimeout(() => void loadData(), 0);
    return () => window.clearTimeout(timeout);
  }, [loadData]);

  const chartData = useMemo(() => aggregateSales(salesPoints), [salesPoints]);
  const totalSales = chartData.reduce((sum, point) => sum + point.sales, 0);
  const invoiceCount = chartData.reduce((sum, point) => sum + point.invoices, 0);
  const averageSale = invoiceCount ? totalSales / invoiceCount : 0;

  const setQuickRange = (days: number) => {
    const end = new Date();
    const start = new Date(end);
    start.setDate(start.getDate() - days + 1);
    setDateFrom(toIsoDate(start));
    setDateTo(toIsoDate(end));
    setSelectedRange(days);
  };

  const handleDateChange = (field: "from" | "to", value: string) => {
    if (field === "from") setDateFrom(value);
    else setDateTo(value);
    setSelectedRange(null);
  };

  const kpiCards = [
    {
      label: "فروش دوره",
      value: `${formatCurrency(totalSales)} ریال`,
      note: `${invoiceCount.toLocaleString("fa-IR")} فاکتور ثبت‌شده`,
      icon: <AttachMoneyOutlined />,
      color: "#C96F45",
      bg: "rgba(201,111,69,0.12)",
    },
    {
      label: "میانگین هر فاکتور",
      value: `${formatCurrency(averageSale)} ریال`,
      note: "میانگین مبلغ فروش در دوره",
      icon: <ReceiptLongOutlined />,
      color: "#73563F",
      bg: "rgba(115,86,63,0.12)",
    },
    {
      label: "خرید دوره",
      value: `${formatCurrency(income?.total_expense)} ریال`,
      note: "مجموع فاکتورهای خرید ثبت‌شده",
      icon: <LocalMallOutlined />,
      color: "#9E4B2D",
      bg: "rgba(158,75,45,0.12)",
    },
    {
      label: "ارزش موجودی",
      value: `${formatCurrency(kpi?.inventory_value)} ریال`,
      note: "ارزش لحظه‌ای موجودی انبار",
      icon: <Inventory2Outlined />,
      color: "#6D8B57",
      bg: "rgba(109,139,87,0.12)",
    },
    {
      label: "مطالبات",
      value: `${formatCurrency(kpi?.receivable_amount)} ریال`,
      note: "مانده دریافتنی مشتریان",
      icon: <AccountBalanceWalletOutlined />,
      color: "#D28250",
      bg: "rgba(210,130,80,0.12)",
    },
    {
      label: "مشتریان فعال",
      value: formatCurrency(kpi?.active_customers),
      note: `${formatCurrency(kpi?.total_products)} محصول در سامانه`,
      icon: <PeopleAltOutlined />,
      color: "#73563F",
      bg: "rgba(115,86,63,0.12)",
    },
  ];

  const exportCsv = () => {
    const rows = [
      ["گزارش مدیریتی نانوا", `${dateFrom} تا ${dateTo}`],
      ["تاریخ", "مبلغ فروش (ریال)", "تعداد فاکتور"],
      ...chartData.map((point) => [point.date, String(point.sales), String(point.invoices)]),
      [],
      ["پرفروش‌ترین محصولات", "مبلغ فروش (ریال)", "مقدار فروش"],
      ...products.map((product) => [
        product.product_name,
        product.total_amount,
        product.total_quantity,
      ]),
    ];
    const csv = `\uFEFF${rows.map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(",")).join("\r\n")}`;
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `nanva-management-report-${dateFrom}-${dateTo}.csv`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <Box sx={{ maxWidth: 1580, mx: "auto" }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: { xs: "stretch", md: "center" },
          flexDirection: { xs: "column", md: "row" },
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography sx={{ fontSize: 10, fontWeight: 800, letterSpacing: 1.5, color: "secondary.main" }}>
            نانوا ERP / REPORTS
          </Typography>
          <Typography component="h1" sx={{ mt: 0.7, fontSize: { xs: 25, md: 34 }, fontWeight: 900 }}>
            گزارش مدیریتی
          </Typography>
          <Typography sx={{ mt: 0.6, fontSize: 13, color: "text.secondary" }}>
            نمای یکپارچه فروش، خرید، مشتریان و وضعیت مالی کسب‌وکار
          </Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          <Button
            variant="outlined"
            startIcon={<DownloadRounded />}
            onClick={exportCsv}
            disabled={loading || chartData.length === 0}
            sx={{ minHeight: 42, borderColor: "divider", color: "text.primary" }}
          >
            خروجی CSV
          </Button>
          <Button
            variant="contained"
            startIcon={<RefreshRounded />}
            onClick={() => void loadData()}
            disabled={loading}
            sx={{ minHeight: 42 }}
          >
            بروزرسانی
          </Button>
        </Box>
      </Box>

      <Paper elevation={0} sx={{ ...PANEL_SX, p: { xs: 1.5, md: 2 }, mb: 2.5 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: { xs: "stretch", md: "center" }, flexDirection: { xs: "column", md: "row" }, gap: 2 }}>
          <Box>
            <Typography sx={{ mb: 1, fontSize: 12, fontWeight: 800 }}>بازه گزارش</Typography>
            <ToggleButtonGroup
              exclusive
              size="small"
              value={selectedRange}
              onChange={(_, value: number | null) => {
                if (value) setQuickRange(value);
              }}
              sx={{
                "& .MuiToggleButton-root": { px: 1.8, fontSize: 12, fontWeight: 700, borderColor: "divider" },
                "& .Mui-selected": { color: "secondary.dark !important", bgcolor: "rgba(201,111,69,0.12) !important" },
              }}
            >
              <ToggleButton value={7}>۷ روز</ToggleButton>
              <ToggleButton value={30}>۳۰ روز</ToggleButton>
              <ToggleButton value={90}>۹۰ روز</ToggleButton>
            </ToggleButtonGroup>
          </Box>
          <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
            <Box sx={{ width: { xs: "100%", sm: 190 } }}>
              <PersianDatePicker label="از تاریخ" value={dateFrom} onChange={(value) => handleDateChange("from", value)} fullWidth />
            </Box>
            <Box sx={{ width: { xs: "100%", sm: 190 } }}>
              <PersianDatePicker label="تا تاریخ" value={dateTo} onChange={(value) => handleDateChange("to", value)} fullWidth />
            </Box>
          </Box>
        </Box>
      </Paper>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2.5, borderRadius: "12px" }}
          action={<Button color="inherit" size="small" onClick={() => void loadData()}>تلاش مجدد</Button>}
        >
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ minHeight: 420, display: "grid", placeItems: "center" }}>
          <CircularProgress color="secondary" />
        </Box>
      ) : (
        <>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", lg: "repeat(3, 1fr)" }, gap: 1.7 }}>
            {kpiCards.map((card) => (
              <Paper
                key={card.label}
                elevation={0}
                sx={{
                  p: 2,
                  border: "1px solid",
                  borderColor: "divider",
                  borderRight: "4px solid",
                  borderRightColor: card.color,
                  borderRadius: "16px",
                  boxShadow: "0 6px 20px rgba(53,37,27,0.045)",
                }}
              >
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 1 }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontSize: 12, color: "text.secondary", fontWeight: 700 }}>{card.label}</Typography>
                    <Typography sx={{ mt: 1, fontSize: { xs: 16, md: 18 }, fontWeight: 900, lineHeight: 1.5, overflowWrap: "anywhere" }}>
                      {card.value}
                    </Typography>
                    <Typography sx={{ mt: 0.4, fontSize: 11, color: "text.secondary" }}>{card.note}</Typography>
                  </Box>
                  <Box sx={{ width: 40, height: 40, flex: "0 0 auto", borderRadius: "12px", bgcolor: card.bg, color: card.color, display: "grid", placeItems: "center" }}>
                    {card.icon}
                  </Box>
                </Box>
              </Paper>
            ))}
          </Box>

          <Box sx={{ mt: 2.5, display: "grid", gridTemplateColumns: { xs: "1fr", lg: "1.65fr 1fr" }, gap: 2 }}>
            <Paper elevation={0} sx={PANEL_SX}>
              <Box sx={{ p: 2, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 1 }}>
                <Box>
                  <Typography sx={{ fontSize: 15, fontWeight: 900 }}>روند فروش</Typography>
                  <Typography sx={{ mt: 0.4, fontSize: 11, color: "text.secondary" }}>مجموع فروش روزانه در بازه انتخاب‌شده</Typography>
                </Box>
                <TrendingUpRounded sx={{ color: "secondary.main" }} />
              </Box>
              <Divider />
              {chartData.length === 0 ? (
                <Typography sx={{ py: 8, textAlign: "center", color: "text.secondary", fontSize: 13 }}>
                  در این بازه فروشی ثبت نشده است.
                </Typography>
              ) : (
                <Box sx={{ width: "100%", height: 300, p: { xs: 1, sm: 2 }, direction: "ltr" }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ top: 14, right: 12, left: 8, bottom: 4 }}>
                      <CartesianGrid stroke="#EEE5DC" strokeDasharray="4 4" vertical={false} />
                      <XAxis dataKey="date" tickFormatter={formatShortDate} tick={{ fill: "#806E60", fontSize: 10 }} axisLine={false} tickLine={false} minTickGap={22} />
                      <YAxis tickFormatter={(value: number) => Number(value).toLocaleString("fa-IR")} tick={{ fill: "#806E60", fontSize: 10 }} axisLine={false} tickLine={false} width={66} />
                      <ChartTooltip
                        labelFormatter={(label) => formatShortDate(String(label))}
                        formatter={(value) => [`${formatCurrency(Number(value))} ریال`, "فروش"]}
                        contentStyle={{ direction: "rtl", borderRadius: 10, border: "1px solid #E9DDD1", fontSize: 12 }}
                      />
                      <Line type="monotone" dataKey="sales" name="فروش" stroke="#C96F45" strokeWidth={3} dot={{ r: 3, fill: "#C96F45", strokeWidth: 0 }} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </Paper>

            <Paper elevation={0} sx={PANEL_SX}>
              <Box sx={{ p: 2 }}>
                <Typography sx={{ fontSize: 15, fontWeight: 900 }}>محصولات پرفروش</Typography>
                <Typography sx={{ mt: 0.4, fontSize: 11, color: "text.secondary" }}>بر اساس مبلغ فروش دوره</Typography>
              </Box>
              <Divider />
              {products.length === 0 ? (
                <Typography sx={{ py: 8, textAlign: "center", color: "text.secondary", fontSize: 13 }}>داده‌ای برای نمایش نیست.</Typography>
              ) : (
                <Box sx={{ width: "100%", height: 300, p: 1, direction: "ltr" }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={products} layout="vertical" margin={{ top: 8, right: 18, left: 8, bottom: 8 }}>
                      <CartesianGrid stroke="#EEE5DC" strokeDasharray="4 4" horizontal={false} />
                      <XAxis type="number" tickFormatter={(value: number) => Number(value).toLocaleString("fa-IR")} tick={{ fill: "#806E60", fontSize: 9 }} axisLine={false} tickLine={false} />
                      <YAxis type="category" dataKey="product_name" width={94} tick={{ fill: "#554336", fontSize: 10 }} axisLine={false} tickLine={false} />
                      <ChartTooltip
                        formatter={(value) => [`${formatCurrency(Number(value))} ریال`, "مبلغ فروش"]}
                        contentStyle={{ direction: "rtl", borderRadius: 10, border: "1px solid #E9DDD1", fontSize: 12 }}
                      />
                      <Bar dataKey="total_amount" name="مبلغ فروش" radius={[0, 6, 6, 0]} barSize={22}>
                        {products.map((product, index) => <Cell key={product.product_id} fill={CHART_COLORS[index % CHART_COLORS.length]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </Paper>
          </Box>

          <Box sx={{ mt: 2.5, display: "grid", gridTemplateColumns: { xs: "1fr", lg: "1.1fr 1.4fr" }, gap: 2 }}>
            <Paper elevation={0} sx={PANEL_SX}>
              <Box sx={{ p: 2 }}>
                <Typography sx={{ fontSize: 15, fontWeight: 900 }}>مشتریان برتر</Typography>
                <Typography sx={{ mt: 0.4, fontSize: 11, color: "text.secondary" }}>مشتریان با بیشترین خرید در این بازه</Typography>
              </Box>
              <Divider />
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>مشتری</TableCell>
                      <TableCell align="center">تعداد فاکتور</TableCell>
                      <TableCell align="left">مبلغ خرید</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {customers.length === 0 ? (
                      <TableRow><TableCell colSpan={3} sx={{ py: 4, textAlign: "center", color: "text.secondary" }}>مشتری‌ای در این بازه ثبت نشده است.</TableCell></TableRow>
                    ) : customers.map((customer) => (
                      <TableRow key={customer.customer_id ?? customer.customer_name} hover>
                        <TableCell sx={{ fontWeight: 700 }}>{customer.customer_name}</TableCell>
                        <TableCell align="center">{customer.sales_count.toLocaleString("fa-IR")}</TableCell>
                        <TableCell align="left" sx={{ fontWeight: 800, whiteSpace: "nowrap" }}>{formatCurrency(customer.total_amount)} ریال</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>

            <Paper elevation={0} sx={PANEL_SX}>
              <Box sx={{ p: 2, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
                <Box>
                  <Typography sx={{ fontSize: 15, fontWeight: 900 }}>گزارش مالی</Typography>
                  <Typography sx={{ mt: 0.4, fontSize: 11, color: "text.secondary" }}>صورت درآمد و هزینه دوره و تراز وضعیت مالی</Typography>
                </Box>
                <Tabs
                  value={financialTab}
                  onChange={(_, value: number) => setFinancialTab(value)}
                  sx={{ minHeight: 38, "& .MuiTab-root": { minHeight: 38, minWidth: 86, px: 1.2, fontSize: 11, fontWeight: 800 } }}
                >
                  <Tab label="درآمد و هزینه" />
                  <Tab label="ترازنامه" />
                </Tabs>
              </Box>
              <Divider />
              {financialTab === 0 && income ? (
                <Box sx={{ p: 2 }}>
                  <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, gap: 1, mb: 2 }}>
                    {[
                      { label: "درآمد فروش", value: income.total_revenue, color: "success.main" },
                      { label: "خرید ثبت‌شده", value: income.total_expense, color: "error.main" },
                      { label: "مازاد فروش بر خرید", value: income.net_profit, color: Number(income.net_profit) >= 0 ? "success.main" : "error.main" },
                    ].map((item) => (
                      <Box key={item.label} sx={{ p: 1.3, borderRadius: "12px", bgcolor: "rgba(115,86,63,0.045)" }}>
                        <Typography sx={{ fontSize: 10, color: "text.secondary", fontWeight: 700 }}>{item.label}</Typography>
                        <Typography sx={{ mt: 0.5, fontSize: 14, fontWeight: 900, color: item.color, overflowWrap: "anywhere" }}>{formatCurrency(item.value)} ریال</Typography>
                      </Box>
                    ))}
                  </Box>
                  <Alert severity="info" icon={false} sx={{ mb: 1.5, py: 0, fontSize: 11, borderRadius: "10px" }}>
                    محاسبه بر اساس فروش منهای خریدهای ثبت‌شده است و هزینه‌های عملیاتی دیگر را شامل نمی‌شود.
                  </Alert>
                  <Typography sx={{ mb: 1, fontSize: 12, fontWeight: 900 }}>حساب‌های درآمد</Typography>
                  <TableContainer sx={{ maxHeight: 180, mb: 1.8 }}>
                    <Table size="small" stickyHeader>
                      <TableHead><TableRow><TableCell>کد</TableCell><TableCell>حساب</TableCell><TableCell align="left">مانده (ریال)</TableCell></TableRow></TableHead>
                      <TableBody><AccountRows items={income.revenues} /></TableBody>
                    </Table>
                  </TableContainer>
                  <Typography sx={{ mb: 1, fontSize: 12, fontWeight: 900 }}>حساب‌های هزینه</Typography>
                  <TableContainer sx={{ maxHeight: 180 }}>
                    <Table size="small" stickyHeader>
                      <TableHead><TableRow><TableCell>کد</TableCell><TableCell>حساب</TableCell><TableCell align="left">مانده (ریال)</TableCell></TableRow></TableHead>
                      <TableBody><AccountRows items={income.expenses} /></TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              ) : balance ? (
                <Box sx={{ p: 2 }}>
                  <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, gap: 1, mb: 2 }}>
                    {[
                      { label: "دارایی‌ها", value: balance.total_assets, color: "info.main" },
                      { label: "بدهی‌ها", value: balance.total_liabilities, color: "error.main" },
                      { label: "سرمایه", value: balance.total_equity, color: "secondary.main" },
                    ].map((item) => (
                      <Box key={item.label} sx={{ p: 1.3, borderRadius: "12px", bgcolor: "rgba(115,86,63,0.045)" }}>
                        <Typography sx={{ fontSize: 10, color: "text.secondary", fontWeight: 700 }}>جمع {item.label}</Typography>
                        <Typography sx={{ mt: 0.5, fontSize: 14, fontWeight: 900, color: item.color, overflowWrap: "anywhere" }}>{formatCurrency(item.value)} ریال</Typography>
                      </Box>
                    ))}
                  </Box>
                  {[
                    { title: "دارایی‌ها", items: balance.assets },
                    { title: "بدهی‌ها", items: balance.liabilities },
                    { title: "سرمایه", items: balance.equity },
                  ].map((section) => (
                    <Box key={section.title} sx={{ mb: 1.8 }}>
                      <Typography sx={{ mb: 0.7, fontSize: 12, fontWeight: 900 }}>{section.title}</Typography>
                      <TableContainer sx={{ maxHeight: 150 }}>
                        <Table size="small" stickyHeader>
                          <TableHead><TableRow><TableCell>کد</TableCell><TableCell>حساب</TableCell><TableCell align="left">مانده (ریال)</TableCell></TableRow></TableHead>
                          <TableBody><AccountRows items={section.items} /></TableBody>
                        </Table>
                      </TableContainer>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Box sx={{ py: 6, display: "grid", placeItems: "center" }}><CircularProgress size={24} /></Box>
              )}
            </Paper>
          </Box>
        </>
      )}
    </Box>
  );
}
