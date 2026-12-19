"use client";

import { AppBar, Toolbar, Typography, Button, Box } from "@mui/material";
import { ShoppingCart, Home, ReceiptLong } from "@mui/icons-material";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function ShopHeader() {
  const router = useRouter();

  return (
    <AppBar position="sticky" color="default" elevation={1} sx={{ bgcolor: "background.paper" }}>
      <Toolbar>
        <Typography
          variant="h6"
          component={Link}
          href="/shop"
          sx={{ textDecoration: "none", color: "primary.main", fontWeight: 900, flexGrow: 1, letterSpacing: 1 }}
        >
          نانوا فروشگاه
        </Typography>

        <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
          <Button component={Link} href="/shop" startIcon={<Home />} color="inherit">
            خانه
          </Button>
          <Button component={Link} href="/shop/track" startIcon={<ReceiptLong />} color="inherit">
            پیگیری سفارش
          </Button>
          <Button
            variant="contained"
            startIcon={<ShoppingCart />}
            onClick={() => router.push("/shop")}
          >
            سبد خرید
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}