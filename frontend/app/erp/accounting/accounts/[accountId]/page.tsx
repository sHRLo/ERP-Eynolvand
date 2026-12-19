"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowForwardRounded, RefreshRounded } from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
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
import { getAccountLedger } from "../../../../../src/services/accounting";
import type { AccountLedger } from "../../../../../src/types/accounting";

function formatCurrency(value: string | number): string {
  const n = Number(value);
  if (Number.isNaN(n) || n === 0) return "—";
  return n.toLocaleString("fa-IR");
}

function formatDate(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("fa-IR");
}

export default function AccountLedgerPage() {
  const params = useParams<{ accountId: string }>();
  const router = useRouter();
  const accountId = Number(params.accountId);

  const [ledger, setLedger] = useState<AccountLedger | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLedger = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getAccountLedger(accountId);
      setLedger(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در دریافت کاردکس");
    } finally {
      setLoading(false);
    }
  }, [accountId]);

  useEffect(() => {
    if (!Number.isNaN(accountId)) void loadLedger();
  }, [accountId, loadLedger]);

  if (Number.isNaN(accountId)) {
    return <Alert severity="error">شناسه حساب نامعتبر است</Alert>;
  }

  if (loading) {
    return <Box sx={{ py: 10, textAlign: "center" }}><CircularProgress /></Box>;
  }

  if (error || !ledger) {
    return <Alert severity="error">{error ?? "حساب یافت نشد"}</Alert>;
  }

  return (
    <Box>
      <Button onClick={() => router.push("/erp/accounting/accounts")} startIcon={<ArrowForwardRounded />} variant="text" sx={{ fontSize: 11, color: "text.secondary" }}>
        بازگشت به کدینگ حساب‌ها
      </Button>

      <Box sx={{ mt: 1, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2 }}>
        <Box>
          <Typography sx={{ fontSize: 9, fontWeight: 800, letterSpacing: 1.5, color: "secondary.main" }}>
            نانوا ERP / ACCOUNTING / LEDGER
          </Typography>
          <Typography component="h1" sx={{ mt: 0.7, fontSize: { xs: 22, md: 28 }, fontWeight: 800 }}>
            {ledger.account_name}
          </Typography>
          <Typography sx={{ mt: 0.4, fontSize: 12, color: "text.secondary", direction: "ltr" }}>
            کد: {ledger.account_code} · ماهیت: {ledger.normal_balance === "debit" ? "بدهکار" : "بستانکار"}
          </Typography>
        </Box>
        <Button onClick={() => void loadLedger()} variant="text" startIcon={<RefreshRounded />}>بروزرسانی</Button>
      </Box>

      <Box sx={{ mt: 2.5, display: "flex", gap: 1.5, flexWrap: "wrap" }}>
        {[
          { label: "جمع بدهکار", value: ledger.total_debit, color: "info.main" },
          { label: "جمع بستانکار", value: ledger.total_credit, color: "warning.main" },
          { label: "مانده", value: ledger.closing_balance, color: "success.main" },
        ].map((kpi) => (
          <Paper key={kpi.label} elevation={0} sx={{ p: 2, border: "1px solid", borderColor: "divider", borderRadius: 2, minWidth: 160, flex: "1 1 160px" }}>
            <Typography sx={{ fontSize: 10, color: "text.secondary", fontWeight: 700 }}>{kpi.label}</Typography>
            <Typography sx={{ mt: 0.6, fontSize: 16, fontWeight: 800, color: kpi.color }}>
              {formatCurrency(kpi.value)} ریال
            </Typography>
          </Paper>
        ))}
      </Box>

      <Paper elevation={0} sx={{ mt: 2.5, border: "1px solid", borderColor: "divider", borderRadius: 2, overflow: "hidden" }}>
        <Typography sx={{ p: 1.5, fontSize: 12, fontWeight: 800 }}>کاردکس حساب</Typography>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>تاریخ</TableCell>
                <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>شرح</TableCell>
                <TableCell align="left" sx={{ fontSize: 10, fontWeight: 700 }}>بدهکار</TableCell>
                <TableCell align="left" sx={{ fontSize: 10, fontWeight: 700 }}>بستانکار</TableCell>
                <TableCell align="left" sx={{ fontSize: 10, fontWeight: 700 }}>مانده</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {ledger.lines.length === 0 ? (
                <TableRow><TableCell colSpan={5} sx={{ textAlign: "center", py: 4, color: "text.secondary", fontSize: 12 }}>گردشی برای این حساب ثبت نشده است.</TableCell></TableRow>
              ) : (
                ledger.lines.map((line, idx) => (
                  <TableRow key={idx}>
                    <TableCell sx={{ fontSize: 11 }}>{formatDate(line.entry_date)}</TableCell>
                    <TableCell sx={{ fontSize: 11 }}>{line.description ?? "—"}</TableCell>
                    <TableCell align="left" sx={{ fontSize: 11 }}>{formatCurrency(line.debit)}</TableCell>
                    <TableCell align="left" sx={{ fontSize: 11 }}>{formatCurrency(line.credit)}</TableCell>
                    <TableCell align="left" sx={{ fontSize: 11, fontWeight: 700 }}>{formatCurrency(line.balance)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}