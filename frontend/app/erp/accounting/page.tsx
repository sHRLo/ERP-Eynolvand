"use client";

import { useCallback, useEffect, useState, Fragment } from "react";
import { useRouter } from "next/navigation";
import {
  RefreshRounded,
  ExpandMoreRounded,
  ExpandLessRounded,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Collapse,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { getJournalEntries } from "../../../src/services/accounting";
import PersianDatePicker from "../../../src/components/PersianDatePicker";
import type { JournalEntry } from "../../../src/types/accounting";

function formatCurrency(value: string | number): string {
  const n = Number(value);
  if (Number.isNaN(n) || n === 0) return "—";
  return n.toLocaleString("fa-IR");
}

function formatDate(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

export default function AccountingPage() {
  const router = useRouter();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);

  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const loadEntries = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getJournalEntries({
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
        skip: 0,
        limit: 100,
      });
      setEntries(res.items);
      setTotal(res.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در دریافت اسناد");
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }, [dateFrom, dateTo]);

  useEffect(() => {
    void loadEntries();
  }, [loadEntries]);

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2 }}>
        <Box>
          <Typography sx={{ fontSize: 9, fontWeight: 800, letterSpacing: 1.5, color: "secondary.main" }}>
            نانوا ERP / ACCOUNTING
          </Typography>
          <Typography component="h1" sx={{ mt: 0.7, fontSize: { xs: 24, md: 30 }, fontWeight: 800 }}>
            دفتر روزنامه
          </Typography>
          <Typography sx={{ mt: 0.6, fontSize: 12, color: "text.secondary" }}>
            اسناد حسابداری ثبت‌شده
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          <Button
            variant="outlined"
            onClick={() => router.push("/erp/accounting/accounts")}
            sx={{ minHeight: 44 }}
          >
            کدینگ حساب‌ها
          </Button>
          <Button
            onClick={() => void loadEntries()}
            variant="text"
            startIcon={<RefreshRounded />}
            sx={{ minHeight: 44 }}
          >
            بروزرسانی
          </Button>
        </Box>
      </Box>

      <Paper elevation={0} sx={{ mt: 2.5, p: 1.5, border: "1px solid", borderColor: "divider", borderRadius: 2 }}>
        <Box sx={{ display: "flex", gap: 1.2, flexWrap: "wrap", alignItems: "center" }}>
          <Box sx={{ minWidth: 180 }}>
            <PersianDatePicker label="از تاریخ" value={dateFrom} onChange={setDateFrom} fullWidth />
          </Box>
          <Box sx={{ minWidth: 180 }}>
            <PersianDatePicker label="تا تاریخ" value={dateTo} onChange={setDateTo} fullWidth />
          </Box>
        </Box>
      </Paper>

      <Paper elevation={0} sx={{ mt: 2, border: "1px solid", borderColor: "divider", borderRadius: 2, overflow: "hidden" }}>
        {loading ? (
          <Box sx={{ py: 6, display: "grid", placeItems: "center" }}>
            <CircularProgress size={26} />
          </Box>
        ) : error ? (
          <Alert severity="error" sx={{ m: 2, borderRadius: 2 }}>
            {error}
          </Alert>
        ) : entries.length === 0 ? (
          <Typography sx={{ fontSize: 12, textAlign: "center", py: 5, color: "text.secondary" }}>
            سندی ثبت نشده است.
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell width={40} />
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>شماره سند</TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>تاریخ</TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>شرح</TableCell>
                  <TableCell align="left" sx={{ fontSize: 10, fontWeight: 700 }}>بدهکار</TableCell>
                  <TableCell align="left" sx={{ fontSize: 10, fontWeight: 700 }}>بستانکار</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {entries.map((entry) => {
                  const totalDebit = entry.lines.reduce((s, l) => s + Number(l.debit), 0);
                  const totalCredit = entry.lines.reduce((s, l) => s + Number(l.credit), 0);
                  const isExpanded = expanded === entry.journal_entry_id;

                  return (
                    <Fragment key={entry.journal_entry_id}>
                      <TableRow
                        hover
                        sx={{ cursor: "pointer" }}
                        onClick={() => setExpanded(isExpanded ? null : entry.journal_entry_id)}
                      >
                        <TableCell>
                          <IconButton size="small">
                            {isExpanded ? <ExpandLessRounded /> : <ExpandMoreRounded />}
                          </IconButton>
                        </TableCell>
                        <TableCell sx={{ fontSize: 12, fontWeight: 700, direction: "ltr", textAlign: "right" }}>
                          JE-{entry.journal_entry_id}
                        </TableCell>
                        <TableCell sx={{ fontSize: 11 }}>
                          {formatDate(entry.entry_date)}
                        </TableCell>
                        <TableCell sx={{ fontSize: 11 }}>
                          {entry.description ?? "—"}
                        </TableCell>
                        <TableCell align="left" sx={{ fontSize: 11, fontWeight: 700 }}>
                          {formatCurrency(totalDebit)}
                        </TableCell>
                        <TableCell align="left" sx={{ fontSize: 11, fontWeight: 700 }}>
                          {formatCurrency(totalCredit)}
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell colSpan={6} sx={{ p: 0, border: 0 }}>
                          <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                            <Box sx={{ p: 2, bgcolor: "grey.50" }}>
                              <Table size="small">
                                <TableHead>
                                  <TableRow>
                                    <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>کد حساب</TableCell>
                                    <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>نام حساب</TableCell>
                                    <TableCell align="left" sx={{ fontSize: 10, fontWeight: 700 }}>بدهکار</TableCell>
                                    <TableCell align="left" sx={{ fontSize: 10, fontWeight: 700 }}>بستانکار</TableCell>
                                  </TableRow>
                                </TableHead>
                                <TableBody>
                                  {entry.lines.map((line) => (
                                    <TableRow key={line.journal_entry_item_id}>
                                      <TableCell sx={{ fontSize: 11, direction: "ltr" }}>
                                        {line.account_code ?? "—"}
                                      </TableCell>
                                      <TableCell sx={{ fontSize: 11 }}>
                                        {line.account_name ?? "—"}
                                      </TableCell>
                                      <TableCell align="left" sx={{ fontSize: 11 }}>
                                        {Number(line.debit) > 0 ? formatCurrency(line.debit) : "—"}
                                      </TableCell>
                                      <TableCell align="left" sx={{ fontSize: 11 }}>
                                        {Number(line.credit) > 0 ? formatCurrency(line.credit) : "—"}
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </Box>
                          </Collapse>
                        </TableCell>
                      </TableRow>
                    </Fragment>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      <Typography sx={{ mt: 1.5, fontSize: 11, color: "text.secondary" }}>
        {total.toLocaleString("fa-IR")} سند
      </Typography>
    </Box>
  );
}