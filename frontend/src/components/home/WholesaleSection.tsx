"use client";

import { ArrowBackRounded, StorefrontOutlined } from "@mui/icons-material";
import { Box, Button, Container, Typography } from "@mui/material";
import Link from "../Link";

export default function WholesaleSection() {
  return (
    <Box id="wholesale" component="section" sx={{ py: { xs: 8, md: 12 }, bgcolor: "#F6E8D7" }}>
      <Container maxWidth="xl">
        <Box sx={{ p: { xs: 3, md: 6 }, borderRadius: 5, bgcolor: "#35251B", color: "primary.contrastText", display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 0.8fr" }, gap: 5, alignItems: "center", overflow: "hidden", position: "relative" }}>
          <Box>
            <Typography sx={{ color: "#F0B991", fontWeight: 900, fontSize: 12 }}>نانوا برای کسب‌وکار</Typography>
            <Typography component="h2" sx={{ mt: 2, fontSize: { xs: 34, md: 52 }, lineHeight: 1.35, fontWeight: 900 }}>نان تازه برای کافه، رستوران و فروشگاه</Typography>
            <Typography sx={{ mt: 2.5, maxWidth: 620, color: "rgba(255,255,255,.72)", lineHeight: 2.1 }}>برنامه‌ریزی سفارش، ارسال منظم و تنوع نان برای کسب‌وکارهای غذایی.</Typography>
            <Button component={Link} href="/shop" variant="contained" color="secondary" endIcon={<ArrowBackRounded />} sx={{ mt: 3.5, minHeight: 52, px: 3 }}>مشاهده فروشگاه</Button>
          </Box>
          <Box className="home-wholesale-art" sx={{ minHeight: 300, borderRadius: "50% 50% 40% 60%", bgcolor: "#C96F45", display: "grid", placeItems: "center", transform: "rotate(5deg)" }}>
            <StorefrontOutlined sx={{ fontSize: 110, color: "#FFFDFC", transform: "rotate(-5deg)" }} />
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
