"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Box, Button, CircularProgress, Container, Grid, Paper, TextField, Typography } from "@mui/material";
import { AddRounded, ShoppingBagOutlined } from "@mui/icons-material";
import { getProducts } from "../../src/services/products";
import { submitCheckout } from "../../src/services/checkout";
import type { Product } from "../../src/types/product";

export default function ShopPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<Record<number, number>>({});
  const [checkout, setCheckout] = useState(false);
  const [form, setForm] = useState({ customer_name: "", mobile: "", shipping_address: "", referral_source: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getProducts({ active_only: true, product_type: "finished_good", limit: 100 })
      .then((res) => setProducts(res.items))
      .catch(() => setError("خطا در دریافت نان‌ها"))
      .finally(() => setLoading(false));
  }, []);

  const add = (id: number) => setCart((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  const total = Object.entries(cart).reduce((sum, [id, qty]) => {
    const product = products.find((p) => p.product_id === Number(id));
    return sum + (product ? Number(product.computed_sale_price || product.sale_price) * qty : 0);
  }, 0);

  const submit = async () => {
    if (!form.customer_name || !form.mobile || !form.shipping_address) {
      setError("نام، موبایل و آدرس الزامی است.");
      return;
    }
    const items = Object.entries(cart).map(([id, quantity]) => ({ product_id: Number(id), quantity }));
    if (!items.length) return;
    try {
      setSubmitting(true);
      setError(null);
      const res = await submitCheckout({ ...form, items });
      router.push(`/shop/track?order=${res.order_number}&mobile=${form.mobile}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "ثبت سفارش ناموفق بود.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Box sx={{ py: 12, textAlign: "center" }}><CircularProgress /></Box>;

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 5, md: 8 } }}>
      <Box sx={{ mb: 5, p: { xs: 3, md: 5 }, borderRadius: 5, bgcolor: "#F6E8D7", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 3 }}>
        <Box>
          <Typography sx={{ color: "secondary.dark", fontWeight: 900, fontSize: 12 }}>فروشگاه نانوا</Typography>
          <Typography component="h1" sx={{ mt: 1, fontSize: { xs: 34, md: 52 }, fontWeight: 900 }}>نان تازه، انتخاب شما</Typography>
          <Typography sx={{ mt: 1.5, color: "text.secondary" }}>نان‌های روزانه و ویژه؛ آماده برای ارسال امروز.</Typography>
        </Box>
        {Object.keys(cart).length > 0 && <Button variant="contained" startIcon={<ShoppingBagOutlined />} onClick={() => setCheckout(true)}>سبد خرید · {Object.values(cart).reduce((a, b) => a + b, 0)} عدد</Button>}
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {checkout ? (
        <Paper elevation={0} sx={{ maxWidth: 620, mx: "auto", p: { xs: 3, md: 4 }, border: "1px solid", borderColor: "divider", borderRadius: 4 }}>
          <Typography component="h2" sx={{ fontSize: 26, fontWeight: 900, mb: 3 }}>تکمیل سفارش</Typography>
          <Box sx={{ display: "grid", gap: 2 }}>
            <TextField label="نام و نام خانوادگی" value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} />
            <TextField label="شماره موبایل" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} dir="ltr" />
            <TextField label="آدرس کامل" multiline rows={3} value={form.shipping_address} onChange={(e) => setForm({ ...form, shipping_address: e.target.value })} />
            <TextField label="چگونه ما را شناختید؟" value={form.referral_source} onChange={(e) => setForm({ ...form, referral_source: e.target.value })} />
            <Button variant="contained" size="large" disabled={submitting} onClick={submit}>{submitting ? "در حال ثبت..." : `ثبت سفارش · ${total.toLocaleString("fa-IR")} ریال`}</Button>
            <Button onClick={() => setCheckout(false)}>بازگشت به فروشگاه</Button>
          </Box>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {products.map((product, index) => (
            <Grid key={product.product_id} size={{ xs: 12, sm: 6, md: 4 }}>
              <Paper elevation={0} sx={{ height: "100%", p: 2.5, border: "1px solid", borderColor: "divider", borderRadius: 4, overflow: "hidden" }}>
                <Box sx={{ height: 210, borderRadius: 3, bgcolor: ["#F6E8D7", "#EBCDAA", "#DCA374"][index % 3], display: "grid", placeItems: "center" }}>
                  <Box sx={{ width: 160, height: 95, borderRadius: "50%", bgcolor: "rgba(255,255,255,.45)", border: "8px solid rgba(255,255,255,.22)", transform: "rotate(-8deg)" }} />
                </Box>
                <Typography sx={{ mt: 2.5, fontSize: 20, fontWeight: 900 }}>{product.product_name}</Typography>
                <Typography sx={{ mt: 0.6, color: "text.secondary", fontSize: 12 }}>{product.product_group_name}</Typography>
                <Box sx={{ mt: 2.5, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2 }}>
                  <Typography sx={{ fontWeight: 900 }}>{Number(product.computed_sale_price || product.sale_price).toLocaleString("fa-IR")} ریال</Typography>
                  <Button variant="outlined" startIcon={<AddRounded />} onClick={() => add(product.product_id)}>افزودن</Button>
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
}
