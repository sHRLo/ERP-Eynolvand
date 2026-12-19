"use client";

import { ArrowBackRounded, ShoppingBagOutlined } from "@mui/icons-material";
import { Box, Button, Container, Skeleton, Typography } from "@mui/material";
import Link from "../Link";
import type { Product } from "../../types/home";

const colors = ["#F1C58B", "#E6A369", "#C96F45"];

export default function ProductsSection({ products, loading, error }: { products: Product[]; loading: boolean; error: string | null }) {
  return (
    <Box id="products" component="section" sx={{ py: { xs: 8, md: 12 }, bgcolor: "primary.main", color: "primary.contrastText" }}>
      <Container maxWidth="xl">
        <Box sx={{ display: "flex", alignItems: "end", justifyContent: "space-between", gap: 3, mb: 5 }}>
          <Box>
            <Typography sx={{ color: "#F0B991", fontWeight: 900, fontSize: 12 }}>پرفروش‌های نانوا</Typography>
            <Typography component="h2" sx={{ mt: 1, fontSize: { xs: 34, md: 48 }, fontWeight: 900, lineHeight: 1.25 }}>نان‌هایی که هر روز دیده می‌شوند</Typography>
          </Box>
          <Button component={Link} href="/shop" variant="outlined" endIcon={<ArrowBackRounded />} sx={{ color: "inherit", borderColor: "rgba(255,255,255,.35)" }}>همه نان‌ها</Button>
        </Box>

        {error ? <Typography color="error">{error}</Typography> : (
          <Box className="home-stagger-grid" sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(3,1fr)" }, gap: 2.5 }}>
            {loading ? [1, 2, 3].map((x) => <Skeleton key={x} variant="rounded" height={430} sx={{ bgcolor: "rgba(255,255,255,.12)" }} />) : products.map((product, index) => (
              <Box key={product.id} component={Link} href="/shop" className="home-product-card" sx={{ position: "relative", minHeight: 430, p: 3, borderRadius: 4, overflow: "hidden", bgcolor: colors[index % colors.length], color: index === 2 ? "#fff" : "primary.main", textDecoration: "none", display: "flex", flexDirection: "column" }}>
                <Typography sx={{ fontSize: 12, fontWeight: 900, opacity: 0.8 }}>{product.category}</Typography>
                <Box sx={{ flex: 1, display: "grid", placeItems: "center" }}>
                  <Box sx={{ width: 210, height: 130, borderRadius: "50%", bgcolor: "rgba(255,255,255,.28)", border: "10px solid rgba(255,255,255,.20)", transform: "rotate(-8deg)", boxShadow: "inset 0 0 0 8px rgba(53,37,27,.10)" }} />
                </Box>
                <Typography component="h3" sx={{ fontSize: 28, fontWeight: 900 }}>{product.name}</Typography>
                <Box sx={{ mt: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <Typography sx={{ fontWeight: 800 }}>{product.priceLabel}</Typography>
                  <ShoppingBagOutlined />
                </Box>
              </Box>
            ))}
          </Box>
        )}
      </Container>
    </Box>
  );
}
