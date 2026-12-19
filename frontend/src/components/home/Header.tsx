"use client";

import { useState } from "react";
import {
  Close,
  MenuRounded,
  ReceiptLongOutlined,
  ShoppingBagOutlined,
} from "@mui/icons-material";
import {
  Box,
  Button,
  Container,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  Typography,
} from "@mui/material";
import Link from "../Link";

const links = [
  { label: "نان‌های تازه", href: "#products" },
  { label: "دسته‌بندی‌ها", href: "#categories" },
  { label: "برای کسب‌وکار", href: "#wholesale" },
  { label: "داستان نانوا", href: "#about" },
];

export default function Header() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Box component="header" className="home-header-enter" sx={{ position: "absolute", insetInline: 0, top: 0, zIndex: 20 }}>
        <Container maxWidth="xl">
          <Box sx={{ height: { xs: 74, md: 86 }, display: "flex", alignItems: "center", gap: 2 }}>
            <Box component={Link} href="/" sx={{ display: "flex", alignItems: "center", gap: 1.2, color: "inherit", textDecoration: "none" }}>
              <Box sx={{ width: 42, height: 42, borderRadius: "50%", bgcolor: "primary.main", color: "primary.contrastText", display: "grid", placeItems: "center", fontWeight: 900 }}>ن</Box>
              <Box>
                <Typography sx={{ fontWeight: 900, fontSize: 22, lineHeight: 1 }}>نانوا</Typography>
                <Typography sx={{ mt: 0.4, color: "text.secondary", fontSize: 9 }}>نان تازه، هر روز</Typography>
              </Box>
            </Box>

            <Box component="nav" sx={{ display: { xs: "none", lg: "flex" }, gap: 0.5, mr: 3 }}>
              {links.map((link) => (
                <Button key={link.href} component={Link} href={link.href} sx={{ color: "text.primary", fontSize: 13 }}>{link.label}</Button>
              ))}
            </Box>

            <Box sx={{ flex: 1 }} />
            <Button component={Link} href="/shop/track" startIcon={<ReceiptLongOutlined />} sx={{ display: { xs: "none", sm: "inline-flex" }, color: "text.primary" }}>پیگیری سفارش</Button>
            <Button component={Link} href="/shop" variant="contained" startIcon={<ShoppingBagOutlined />} sx={{ display: { xs: "none", sm: "inline-flex" }, px: 2.5, color: "primary.contrastText" }}>فروشگاه</Button>
            <IconButton aria-label="منوی سایت" onClick={() => setOpen(true)} sx={{ display: { xs: "inline-flex", lg: "none" } }}>
              <MenuRounded />
            </IconButton>
          </Box>
        </Container>
      </Box>

      <Drawer anchor="right" open={open} onClose={() => setOpen(false)} slotProps={{ paper: { sx: { width: 320, p: 2 } } }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
          <Typography sx={{ fontWeight: 900, fontSize: 22 }}>نانوا</Typography>
          <IconButton aria-label="بستن منو" onClick={() => setOpen(false)}><Close /></IconButton>
        </Box>
        <List>
          {links.map((link) => (
            <ListItemButton key={link.href} component={Link} href={link.href} onClick={() => setOpen(false)} sx={{ borderRadius: 2, mb: 0.5 }}>
              {link.label}
            </ListItemButton>
          ))}
          <ListItemButton component={Link} href="/shop" onClick={() => setOpen(false)} sx={{ borderRadius: 2, bgcolor: "primary.main", color: "primary.contrastText", mt: 2 }}>
            ورود به فروشگاه
          </ListItemButton>
        </List>
      </Drawer>
    </>
  );
}
