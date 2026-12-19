"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Alert, Box, Button, CircularProgress, Container, Paper, Step, StepLabel, Stepper, TextField, Typography } from "@mui/material";
import { SearchRounded } from "@mui/icons-material";
import { trackCheckout, type TrackOrder } from "../../../src/services/checkout";

const steps = [
  { key: "pending", label: "ثبت سفارش" },
  { key: "confirmed", label: "آماده‌سازی" },
  { key: "shipped", label: "ارسال" },
  { key: "delivered", label: "تحویل" },
];

function TrackContent() {
  const params = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(params.get("order") || "");
  const [mobile, setMobile] = useState(params.get("mobile") || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orders, setOrders] = useState<TrackOrder[]>([]);
  const initial = useRef({ mobile, orderNumber });
  const hasTracked = useRef(false);

  const track = useCallback(async () => {
    if (!mobile) {
      setError("شماره موبایل الزامی است.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setOrders(await trackCheckout({ mobile, order_number: orderNumber.trim() || null }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "سفارش یافت نشد.");
    } finally {
      setLoading(false);
    }
  }, [mobile, orderNumber]);

  useEffect(() => {
    if (initial.current.mobile && initial.current.orderNumber && !hasTracked.current) {
      hasTracked.current = true;
      const timeout = window.setTimeout(() => void track(), 0);
      return () => window.clearTimeout(timeout);
    }
  }, [track]);

  return (
    <Container maxWidth="md" sx={{ py: { xs: 5, md: 8 } }}>
      <Paper elevation={0} sx={{ p: { xs: 3, md: 4 }, border: "1px solid", borderColor: "divider", borderRadius: 4 }}>
        <Typography component="h1" sx={{ textAlign: "center", fontSize: { xs: 30, md: 38 }, fontWeight: 900 }}>پیگیری سفارش نان</Typography>
        <Typography sx={{ mt: 1, mb: 4, textAlign: "center", color: "text.secondary" }}>شماره موبایل و شماره سفارش خود را وارد کنید.</Typography>
        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr auto" }, gap: 2 }}>
          <TextField label="شماره موبایل" value={mobile} onChange={(e) => setMobile(e.target.value)} dir="ltr" />
          <TextField label="شماره سفارش" value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} dir="ltr" />
          <Button variant="contained" onClick={track} disabled={loading} startIcon={loading ? <CircularProgress size={18} /> : <SearchRounded />}>جستجو</Button>
        </Box>
        {orders.map((order) => (
          <Box key={order.order_number} sx={{ mt: 4, p: 3, borderRadius: 3, bgcolor: "#FBF7F1" }}>
            <Typography sx={{ fontWeight: 900 }}>سفارش {order.order_number}</Typography>
            {order.status !== "cancelled" && <Stepper activeStep={Math.max(0, steps.findIndex((x) => x.key === order.status))} alternativeLabel sx={{ mt: 3 }}>{steps.map((step) => <Step key={step.key}><StepLabel>{step.label}</StepLabel></Step>)}</Stepper>}
            {order.items.map((item) => <Box key={item.order_item_id} sx={{ mt: 2, display: "flex", justifyContent: "space-between" }}><Typography>{item.product_name} × {item.quantity}</Typography><Typography>{Number(item.line_total).toLocaleString("fa-IR")} ریال</Typography></Box>)}
          </Box>
        ))}
      </Paper>
    </Container>
  );
}

export default function TrackPage() {
  return <Suspense fallback={<Box sx={{ py: 10, textAlign: "center" }}><CircularProgress /></Box>}><TrackContent /></Suspense>;
}
