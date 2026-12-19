"use client";

import { Box, Button, Container, Typography } from "@mui/material";
import { ReceiptLongOutlined, ShoppingBagOutlined } from "@mui/icons-material";
import Link from "next/link";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#FBF7F1" }}>
      <Box component="header" sx={{ position: "sticky", top: 0, zIndex: 20, bgcolor: "rgba(255,253,252,.92)", backdropFilter: "blur(16px)", borderBottom: "1px solid", borderColor: "divider" }}>
        <Container maxWidth="xl">
          <Box sx={{ height: 76, display: "flex", alignItems: "center", gap: 2 }}>
            <Typography component={Link} href="/" sx={{ fontWeight: 900, fontSize: 24, color: "primary.main", textDecoration: "none" }}>نانوا</Typography>
            <Box sx={{ flex: 1 }} />
            <Button component={Link} href="/shop/track" startIcon={<ReceiptLongOutlined />} sx={{ color: "text.primary" }}>پیگیری سفارش</Button>
            <Button component={Link} href="/shop" variant="contained" startIcon={<ShoppingBagOutlined />}>فروشگاه</Button>
          </Box>
        </Container>
      </Box>
      <Box component="main">{children}</Box>
    </Box>
  );
}
