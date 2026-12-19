"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowForwardRounded, RefreshRounded } from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { getChartOfAccounts } from "../../../../src/services/accounting";
import type { ChartOfAccount } from "../../../../src/types/accounting";

const TYPE_LABELS: Record<string, { label: string; bg: string; color: string }> = {
  asset: { label: "دارایی", bg: "rgba(25, 118, 210, 0.10)", color: "info.main" },
  liability: { label: "بدهی", bg: "rgba(211, 47, 47, 0.10)", color: "error.main" },
  equity: { label: "سرمایه", bg: "rgba(106, 27, 154, 0.10)", color: "secondary.main" },
  revenue: { label: "درآمد", bg: "rgba(46, 125, 50, 0.10)", color: "success.main" },
  expense: { label: "هزینه", bg: "rgba(237, 108, 2, 0.10)", color: "warning.main" },
};

export default function AccountsPage() {
  const router = useRouter();
  const [accounts, setAccounts] = useState<ChartOfAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAccounts = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getChartOfAccounts();
      setAccounts(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در دریافت حساب‌ها");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAccounts();
  }, []);

  return (
    <Box>
      <Button
        onClick={() => router.push("/erp/accounting")}
        startIcon={<ArrowForwardRounded />}
        variant="text"
        sx={{ fontSize: 11, px: 0.5, color: "text.secondary" }}
      >
        بازگشت به دفتر روزنامه
      </Button>

      <Box sx={{ mt: 1, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2 }}>
        <Box>
          <Typography sx={{ fontSize: 9, fontWeight: 800, letterSpacing: 1.5, color: "secondary.main" }}>
            نانوا ERP / ACCOUNTING / ACCOUNTS
          </Typography>
          <Typography component="h1" sx={{ mt: 0.7, fontSize: { xs: 24, md: 30 }, fontWeight: 800 }}>
            کدینگ حساب‌ها
          </Typography>
        </Box>
        <Button onClick={() => void loadAccounts()} variant="text" startIcon={<RefreshRounded />}>
          بروزرسانی
        </Button>
      </Box>

      <Paper elevation={0} sx={{ mt: 2.5, border: "1px solid", borderColor: "divider", borderRadius: 2, overflow: "hidden" }}>
        {loading ? (
          <Box sx={{ py: 6, display: "grid", placeItems: "center" }}>
            <CircularProgress size={26} />
          </Box>
        ) : error ? (
          <Alert severity="error" sx={{ m: 2, borderRadius: 2 }}>{error}</Alert>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>کد حساب</TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>نام حساب</TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>نوع</TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>ماهیت</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {accounts.map((a) => {
                  const typeStyle = TYPE_LABELS[a.account_type] ?? { label: a.account_type, bg: "rgba(0,0,0,0.05)", color: "text.secondary" };
                  return (
                    <TableRow
                      key={a.account_id}
                      hover
                      onClick={() => router.push(`/erp/accounting/accounts/${a.account_id}`)}
                      sx={{ cursor: "pointer" }}
                    >
                      <TableCell sx={{ fontSize: 11, direction: "ltr", fontWeight: 700 }}>
                        {a.account_code}
                      </TableCell>
                      <TableCell sx={{ fontSize: 12 }}>{a.account_name}</TableCell>
                      <TableCell>
                        <Chip label={typeStyle.label} size="small" sx={{ fontSize: 9.5, height: 20, bgcolor: typeStyle.bg, color: typeStyle.color, fontWeight: 700 }} />
                      </TableCell>
                      <TableCell sx={{ fontSize: 11, color: "text.secondary" }}>
                        {a.normal_balance === "debit" ? "بدهکار" : "بستانکار"}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>
    </Box>
  );
}