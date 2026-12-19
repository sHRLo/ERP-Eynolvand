"use client";

import { ArrowBackRounded, LocalFireDepartmentOutlined } from "@mui/icons-material";
import { Box, Button, Container, Typography } from "@mui/material";
import Link from "../Link";

export default function HeroSection() {
  return (
    <Box component="section" sx={{ minHeight: { xs: "auto", md: 820 }, pt: { xs: 12, md: 14 }, pb: { xs: 8, md: 10 }, overflow: "hidden", bgcolor: "#F6E8D7" }}>
      <Container maxWidth="xl">
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, alignItems: "center", gap: { xs: 6, md: 8 } }}>
          <Box className="home-hero-copy" sx={{ position: "relative", zIndex: 1 }}>
            <Box sx={{ display: "inline-flex", alignItems: "center", gap: 1, px: 1.8, py: 0.8, borderRadius: 99, bgcolor: "rgba(255,255,255,0.72)", color: "secondary.dark", fontSize: 12, fontWeight: 800 }}>
              <LocalFireDepartmentOutlined fontSize="small" />
              پخت تازه، هر روز از ساعت ۵ صبح
            </Box>
            <Typography component="h1" sx={{ mt: 3, maxWidth: 690, fontSize: { xs: 48, sm: 66, md: 78 }, lineHeight: 1.08, fontWeight: 900, letterSpacing: -2, color: "primary.main" }}>
              نان تازه،<br />
              <Box component="span" sx={{ color: "secondary.main" }}>طعم خانه.</Box>
            </Typography>
            <Typography sx={{ mt: 3, maxWidth: 560, color: "text.secondary", fontSize: { xs: 15, md: 17 }, lineHeight: 2.1 }}>
              از آردهای انتخابی و خمیر طبیعی؛ نان‌هایی که صبح تازه پخته می‌شوند و تا دم در خانه شما می‌رسند.
            </Typography>
            <Box sx={{ mt: 4, display: "flex", flexWrap: "wrap", gap: 1.5 }}>
              <Button component={Link} href="/shop" variant="contained" size="large" endIcon={<ArrowBackRounded />} sx={{ minHeight: 52, px: 3.5 }}>سفارش نان تازه</Button>
              <Button component={Link} href="#categories" variant="outlined" size="large" sx={{ minHeight: 52, px: 3 }}>مشاهده انواع نان</Button>
            </Box>
            <Box sx={{ mt: 5, display: "flex", gap: 4, flexWrap: "wrap" }}>
              {[["۱۲+", "نوع نان"], ["۲۴ ساعت", "سفارش آنلاین"], ["هر روز", "پخت تازه"]].map(([value, label]) => (
                <Box key={label}>
                  <Typography sx={{ fontSize: 22, fontWeight: 900, color: "primary.main" }}>{value}</Typography>
                  <Typography sx={{ mt: 0.3, color: "text.secondary", fontSize: 12 }}>{label}</Typography>
                </Box>
              ))}
            </Box>
          </Box>

          <Box className="home-hero-art" sx={{ position: "relative", minHeight: { xs: 420, sm: 520, md: 610 }, display: "grid", placeItems: "center" }}>
            <Box className="home-hero-orb" sx={{ position: "absolute", width: { xs: 330, sm: 420, md: 520 }, height: { xs: 330, sm: 420, md: 520 }, borderRadius: "50%", bgcolor: "#DDA568", opacity: 0.4 }} />
            <Box className="home-bread-float" sx={{ position: "relative", width: { xs: 290, sm: 370, md: 460 }, height: { xs: 390, sm: 480, md: 560 }, borderRadius: "48% 52% 44% 56% / 37% 40% 60% 63%", bgcolor: "#C96F45", boxShadow: "0 38px 90px rgba(83,47,26,0.22)", transform: "rotate(-7deg)" }}>
              <Box sx={{ position: "absolute", inset: "11% 14% 14%", borderRadius: "50% 50% 42% 58% / 36% 38% 62% 64%", bgcolor: "#F3C27A", boxShadow: "inset 0 0 0 18px rgba(255,255,255,0.13)" }} />
              {[24, 42, 60].map((top) => (
                <Box key={top} sx={{ position: "absolute", top: `${top}%`, right: "28%", width: "44%", height: 9, borderRadius: 99, bgcolor: "#9E4B2D", transform: `rotate(${top - 42}deg)`, opacity: 0.65 }} />
              ))}
            </Box>
            <Box className="home-fresh-card" sx={{ position: "absolute", bottom: 24, right: { xs: 10, md: 30 }, px: 2.5, py: 1.8, borderRadius: 3, bgcolor: "rgba(255,253,252,0.92)", boxShadow: "0 18px 45px rgba(53,37,27,0.12)" }}>
              <Typography sx={{ fontWeight: 900 }}>پخت امروز</Typography>
              <Typography sx={{ mt: 0.4, fontSize: 12, color: "text.secondary" }}>تازه‌ترین نان‌ها آماده‌اند</Typography>
            </Box>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
