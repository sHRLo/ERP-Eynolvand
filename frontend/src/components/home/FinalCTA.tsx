"use client";

import { ArrowBackRounded } from "@mui/icons-material";
import { Box, Button, Container, Typography } from "@mui/material";
import Link from "../Link";

export default function FinalCTA() {
  return (
    <Box component="section" sx={{ py: { xs: 8, md: 11 }, bgcolor: "#C96F45" }}>
      <Container maxWidth="lg">
        <Box sx={{ textAlign: "center", color: "white" }}>
          <Typography sx={{ fontSize: 12, fontWeight: 900, opacity: 0.8 }}>نان تازه منتظر شماست</Typography>
          <Typography component="h2" sx={{ mt: 2, fontSize: { xs: 38, md: 58 }, lineHeight: 1.35, fontWeight: 900 }}>امروز چه نانی می‌خورید؟</Typography>
          <Button component={Link} href="/shop" variant="contained" size="large" endIcon={<ArrowBackRounded />} sx={{ mt: 4, minHeight: 54, px: 4, bgcolor: "#35251B", color: "white" }}>انتخاب نان و سفارش</Button>
        </Box>
      </Container>
    </Box>
  );
}
