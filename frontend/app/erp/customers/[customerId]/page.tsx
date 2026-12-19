"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowForwardRounded,
  EditRounded,
  ToggleOffRounded,
  ToggleOnRounded,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  FormControlLabel,
  Paper,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import {
  activateCustomer,
  deactivateCustomer,
  getCustomerDetail,
  getCustomerLoyalty,
  getCustomerReferrals,
  getCustomerAccount,
  updateCustomerAccount,
} from "../../../../src/services/customers";
import { getCustomer360 } from "../../../../src/services/customer360";
import type { Customer, CustomerAccount } from "../../../../src/types/customer";
import type { Customer360 } from "../../../../src/types/customer360";

function formatCurrency(
  value: string | number | null | undefined,
): string {
  if (value === null || value === undefined) return "—";
  const numeric = Number(value);
  if (Number.isNaN(numeric)) return "—";
  return `${numeric.toLocaleString("fa-IR")} ریال`;
}

function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

function Field({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  return (
    <Box>
      <Typography
        sx={{
          fontSize: 10,
          fontWeight: 700,
          color: "text.secondary",
          mb: 0.4,
        }}
      >
        {label}
      </Typography>
      <Typography sx={{ fontSize: 12.5 }}>
        {value && value.length > 0 ? value : "—"}
      </Typography>
    </Box>
  );
}

export default function CustomerDetailPage() {
  const params = useParams<{ customerId: string }>();
  const router = useRouter();
  const customerId = Number(params.customerId);

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [data360, setData360] = useState<Customer360 | null>(null);
  const [loyaltyData, setLoyaltyData] = useState<any>(null);
  const [referralsData, setReferralsData] = useState<any[]>([]);
  const [account, setAccount] = useState<CustomerAccount | null>(null);
  const [creditLimitEdit, setCreditLimitEdit] = useState<string>("");
  const [accountSaving, setAccountSaving] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toggling, setToggling] = useState(false);
  const [tab, setTab] = useState(0);

  const loadCustomer = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [detail, d360, loyalty, referrals, acc] = await Promise.all([
        getCustomerDetail(customerId),
        getCustomer360(customerId).catch(() => null),
        getCustomerLoyalty(customerId).catch(() => null),
        getCustomerReferrals(customerId).catch(() => []),
        getCustomerAccount(customerId).catch(() => null),
      ]);

      setCustomer(detail);
      setData360(d360);
      setLoyaltyData(loyalty);
      setReferralsData(referrals);
      setAccount(acc);

      if (acc) {
        setCreditLimitEdit(String(acc.credit_limit));
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "دریافت اطلاعات مشتری ناموفق بود.";
      setError(message);
      setCustomer(null);
    } finally {
      setLoading(false);
    }
  }, [customerId]);

  useEffect(() => {
    if (!Number.isNaN(customerId)) {
      void loadCustomer();
    }
  }, [customerId, loadCustomer]);

  const handleToggleActive = async () => {
    if (!customer) return;

    try {
      setToggling(true);
      const updated = customer.is_active
        ? await deactivateCustomer(customerId)
        : await activateCustomer(customerId);
      setCustomer(updated);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تغییر وضعیت ناموفق بود.";
      setError(message);
    } finally {
      setToggling(false);
    }
  };

  if (Number.isNaN(customerId)) {
    return (
      <Alert severity="error" sx={{ borderRadius: 2 }}>
        شناسه مشتری نامعتبر است.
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

  if (error || !customer) {
    return (
      <Alert
        severity="error"
        sx={{ borderRadius: 2 }}
        action={
          <Button
            color="inherit"
            size="small"
            onClick={() => void loadCustomer()}
          >
            تلاش مجدد
          </Button>
        }
      >
        {error ?? "مشتری یافت نشد."}
      </Alert>
    );
  }

  return (
    <Box>
      <Button
        onClick={() => router.push("/erp/customers")}
        startIcon={<ArrowForwardRounded />}
        variant="text"
        sx={{ fontSize: 11, px: 0.5, color: "text.secondary" }}
      >
        بازگشت به فهرست مشتریان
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
            نانوا ERP / CUSTOMERS / #{customer.customer_id}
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
            {customer.customer_name}
          </Typography>
          <Typography sx={{ mt: 0.4, fontSize: 12, color: "text.secondary" }}>
            {customer.mobile ?? "—"} ·{" "}
            {customer.customer_type_name ?? "بدون نوع"}
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Chip
            label={customer.is_active ? "فعال" : "غیرفعال"}
            sx={{
              fontSize: 11,
              fontWeight: 700,
              bgcolor: customer.is_active
                ? "rgba(46, 125, 50, 0.10)"
                : "rgba(211, 47, 47, 0.10)",
              color: customer.is_active
                ? "success.main"
                : "error.main",
            }}
          />

          <Button
            onClick={() =>
              router.push(`/erp/customers/${customerId}/edit`)
            }
            variant="outlined"
            startIcon={<EditRounded />}
            sx={{ minHeight: 38, px: 1.5 }}
          >
            ویرایش
          </Button>

          <Button
            onClick={() => void handleToggleActive()}
            disabled={toggling}
            variant="outlined"
            color={customer.is_active ? "error" : "success"}
            startIcon={
              toggling ? (
                <CircularProgress size={16} color="inherit" />
              ) : customer.is_active ? (
                <ToggleOffRounded />
              ) : (
                <ToggleOnRounded />
              )
            }
            sx={{ minHeight: 38, px: 1.5 }}
          >
            {customer.is_active ? "غیرفعال کردن" : "فعال کردن"}
          </Button>
        </Box>
      </Box>

      {data360 && (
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
              label: "تعداد سفارش",
              value: data360.summary.total_orders.toLocaleString("fa-IR"),
            },
            {
              label: "مجموع خرید",
              value: formatCurrency(
                data360.summary.total_purchase_amount,
              ),
            },
            {
              label: "مجموع پرداخت",
              value: formatCurrency(
                data360.summary.total_paid_amount,
              ),
            },
            {
              label: "میانگین سفارش",
              value: formatCurrency(
                data360.summary.average_order_value,
              ),
            },
            {
              label: "امتیاز فعلی",
              value: data360.summary.current_points.toLocaleString(
                "fa-IR",
              ),
            },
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
              <Typography sx={{ mt: 0.6, fontSize: 15, fontWeight: 800 }}>
                {kpi.value}
              </Typography>
            </Paper>
          ))}
        </Box>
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
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          sx={{
            borderBottom: "1px solid",
            borderColor: "divider",
            "& .MuiTab-root": {
              fontSize: 12,
              fontWeight: 700,
              minHeight: 46,
            },
          }}
        >
          <Tab label="اطلاعات پایه" />
          <Tab label="وفاداری" />
          <Tab label="معرفی‌ها" />
        </Tabs>

        <Box sx={{ p: 2 }}>
          {tab === 0 && (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "1fr 1fr",
                  md: "1fr 1fr 1fr",
                },
                gap: 2,
              }}
            >
              <Field label="نام" value={customer.customer_name} />
              <Field label="موبایل" value={customer.mobile} />
              <Field label="تلفن" value={customer.phone} />
              <Field label="ایمیل" value={customer.email} />
              <Field label="کد ملی" value={customer.national_id} />
              <Field
                label="نوع مشتری"
                value={customer.customer_type_name}
              />
              <Field
                label="منبع آشنایی"
                value={customer.referral_source}
              />
              <Field
                label="تاریخ عضویت"
                value={formatDateTime(customer.created_at)}
              />
              <Field label="آدرس" value={customer.address} />
              <Field label="توضیحات" value={customer.description} />

              {account && (
                <Paper
                  elevation={0}
                  sx={{
                    p: 2,
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 2,
                    gridColumn: "1 / -1",
                    mt: 1,
                  }}
                >
                  <Typography sx={{ fontSize: 13, fontWeight: 800, mb: 2 }}>
                    حساب اعتباری مشتری
                  </Typography>

                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr 1fr" },
                      gap: 2,
                      alignItems: "center",
                    }}
                  >
                    <Box>
                      <Typography
                        sx={{ fontSize: 10, color: "text.secondary", fontWeight: 700, mb: 0.4 }}
                      >
                        مانده بدهی (اعتبار استفاده‌شده)
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: 16,
                          fontWeight: 800,
                          color: Number(account.current_balance) > 0 ? "error.main" : "success.main",
                        }}
                      >
                        {Number(account.current_balance).toLocaleString("fa-IR")} ریال
                      </Typography>
                    </Box>

                    <Box>
                      <Typography
                        sx={{ fontSize: 10, color: "text.secondary", fontWeight: 700, mb: 0.4 }}
                      >
                        سقف اعتبار (ریال)
                      </Typography>
                      <Box sx={{ display: "flex", gap: 1 }}>
                        <TextField
                          size="small"
                          value={creditLimitEdit}
                          onChange={(e) => setCreditLimitEdit(e.target.value)}
                          sx={{ width: 140 }}
                          slotProps={{ htmlInput: { inputMode: "decimal", dir: "ltr" } }}
                        />
                        <Button
                          size="small"
                          variant="outlined"
                          disabled={accountSaving}
                          onClick={async () => {
                            try {
                              setAccountSaving(true);
                              const res = await updateCustomerAccount(customerId, {
                                credit_limit: Number(creditLimitEdit) || 0,
                              });
                              setAccount(res);
                            } catch (err) {
                              setError(err instanceof Error ? err.message : "خطا در ذخیره سقف اعتبار");
                            } finally {
                              setAccountSaving(false);
                            }
                          }}
                        >
                          ذخیره
                        </Button>
                      </Box>
                    </Box>

                    <Box>
                      <Typography
                        sx={{ fontSize: 10, color: "text.secondary", fontWeight: 700, mb: 0.4 }}
                      >
                        فروش نسیه
                      </Typography>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={account.is_credit_enabled}
                            onChange={async (e) => {
                              try {
                                setAccountSaving(true);
                                const res = await updateCustomerAccount(customerId, {
                                  is_credit_enabled: e.target.checked,
                                });
                                setAccount(res);
                              } catch (err) {
                                setError(err instanceof Error ? err.message : "خطا در تغییر وضعیت");
                              } finally {
                                setAccountSaving(false);
                              }
                            }}
                            disabled={accountSaving}
                          />
                        }
                        label={
                          <Typography sx={{ fontSize: 11 }}>
                            {account.is_credit_enabled ? "فعال" : "غیرفعال"}
                          </Typography>
                        }
                      />
                    </Box>
                  </Box>
                </Paper>
              )}
            </Box>
          )}

          {tab === 1 && (
            <Box>
              {loyaltyData ? (
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr 1fr" },
                    gap: 2,
                  }}
                >
                  <Paper elevation={0} sx={{ p: 2, border: "1px solid", borderColor: "divider", borderRadius: 2 }}>
                    <Typography sx={{ fontSize: 11, color: "text.secondary", mb: 0.5 }}>امتیاز فعلی</Typography>
                    <Typography sx={{ fontSize: 18, fontWeight: 800, color: "primary.main" }}>{loyaltyData.current_points.toLocaleString("fa-IR")}</Typography>
                  </Paper>
                  <Paper elevation={0} sx={{ p: 2, border: "1px solid", borderColor: "divider", borderRadius: 2 }}>
                    <Typography sx={{ fontSize: 11, color: "text.secondary", mb: 0.5 }}>کل امتیاز کسب‌شده</Typography>
                    <Typography sx={{ fontSize: 18, fontWeight: 800 }}>{loyaltyData.total_earned_points.toLocaleString("fa-IR")}</Typography>
                  </Paper>
                  <Paper elevation={0} sx={{ p: 2, border: "1px solid", borderColor: "divider", borderRadius: 2 }}>
                    <Typography sx={{ fontSize: 11, color: "text.secondary", mb: 0.5 }}>کل امتیاز مصرف‌شده</Typography>
                    <Typography sx={{ fontSize: 18, fontWeight: 800, color: "error.main" }}>{loyaltyData.total_redeemed_points.toLocaleString("fa-IR")}</Typography>
                  </Paper>
                  <Paper elevation={0} sx={{ p: 2, border: "1px solid", borderColor: "divider", borderRadius: 2 }}>
                    <Typography sx={{ fontSize: 11, color: "text.secondary", mb: 0.5 }}>مجموع خرید</Typography>
                    <Typography sx={{ fontSize: 16, fontWeight: 800 }}>{Number(loyaltyData.total_purchase_amount).toLocaleString("fa-IR")} ریال</Typography>
                  </Paper>
                  <Paper elevation={0} sx={{ p: 2, border: "1px solid", borderColor: "divider", borderRadius: 2 }}>
                    <Typography sx={{ fontSize: 11, color: "text.secondary", mb: 0.5 }}>آخرین خرید</Typography>
                    <Typography sx={{ fontSize: 14, fontWeight: 700 }}>{loyaltyData.last_purchase_at ? formatDateTime(loyaltyData.last_purchase_at) : "—"}</Typography>
                  </Paper>
                </Box>
              ) : (
                <Typography sx={{ fontSize: 12, color: "text.secondary", textAlign: "center", py: 3 }}>
                  اطلاعات وفاداری برای این مشتری ثبت نشده است.
                </Typography>
              )}
            </Box>
          )}

          {tab === 2 && (
            <Box>
              {referralsData && referralsData.length > 0 ? (
                <>
                  {referralsData.filter((r: any) => r.direction === "incoming").length > 0 && (
                    <>
                      <Typography sx={{ fontSize: 12, fontWeight: 800, mb: 1 }}>
                        معرفی‌شده توسط
                      </Typography>
                      <TableContainer sx={{ mb: 3 }}>
                        <Table size="small">
                          <TableHead>
                            <TableRow>
                              <TableCell sx={{ fontSize: 11, fontWeight: 700 }}>نام معرف</TableCell>
                              <TableCell sx={{ fontSize: 11, fontWeight: 700 }}>تاریخ</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {referralsData
                              .filter((r: any) => r.direction === "incoming")
                              .map((r: any) => (
                                <TableRow key={r.referral_id}>
                                  <TableCell sx={{ fontSize: 12 }}>{r.referrer_customer_name || "—"}</TableCell>
                                  <TableCell sx={{ fontSize: 11, color: "text.secondary" }}>
                                    {formatDateTime(r.created_at)}
                                  </TableCell>
                                </TableRow>
                              ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </>
                  )}

                  {referralsData.filter((r: any) => r.direction === "outgoing").length > 0 && (
                    <>
                      <Typography sx={{ fontSize: 12, fontWeight: 800, mb: 1 }}>
                        افرادی که این مشتری معرفی کرده
                      </Typography>
                      <TableContainer>
                        <Table size="small">
                          <TableHead>
                            <TableRow>
                              <TableCell sx={{ fontSize: 11, fontWeight: 700 }}>نام معرفی‌شده</TableCell>
                              <TableCell sx={{ fontSize: 11, fontWeight: 700 }}>منبع</TableCell>
                              <TableCell sx={{ fontSize: 11, fontWeight: 700 }}>تاریخ</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {referralsData
                              .filter((r: any) => r.direction === "outgoing")
                              .map((r: any) => (
                                <TableRow key={r.referral_id}>
                                  <TableCell sx={{ fontSize: 12 }}>{r.referred_customer_name || "—"}</TableCell>
                                  <TableCell sx={{ fontSize: 11 }}>{r.referral_source || "—"}</TableCell>
                                  <TableCell sx={{ fontSize: 11, color: "text.secondary" }}>
                                    {formatDateTime(r.created_at)}
                                  </TableCell>
                                </TableRow>
                              ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </>
                  )}
                </>
              ) : (
                <Typography sx={{ fontSize: 12, color: "text.secondary", textAlign: "center", py: 3 }}>
                  معرفی‌ای ثبت نشده است.
                </Typography>
              )}
            </Box>
          )}
        </Box>
      </Paper>
    </Box>
  );
}