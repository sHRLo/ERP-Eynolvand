"use client";

import { Box, Container, Typography } from "@mui/material";
import Link from "../Link";

export default function Footer() {
  return (
    <Box component="footer" sx={{ bgcolor: "#21140D", color: "white" }}>
      <Container maxWidth="xl">
        <Box sx={{ py: 7, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1.4fr repeat(2,1fr)" }, gap: 5 }}>
          <Box>
            <Typography sx={{ fontSize: 26, fontWeight: 900 }}>نانوا</Typography>
            <Typography sx={{ mt: 1.5, maxWidth: 360, color: "rgba(255,255,255,.62)", lineHeight: 2 }}>نان تازه، پخت روزانه و ارسال سریع برای خانواده‌ها و کسب‌وکارها.</Typography>
          </Box>
          <Box>
            <Typography sx={{ fontWeight: 900, mb: 2 }}>فروشگاه</Typography>
            {[["انواع نان", "/shop"], ["پیگیری سفارش", "/shop/track"], ["سفارش عمده", "/shop"]].map(([label, href]) => (
              <Typography key={label} component={Link} href={href} sx={{ display: "block", mb: 1.2, color: "rgba(255,255,255,.62)", textDecoration: "none" }}>{label}</Typography>
            ))}
          </Box>
          <Box>
            <Typography sx={{ fontWeight: 900, mb: 2 }}>نانوا</Typography>
            {[["دسته‌بندی‌ها", "#categories"], ["داستان ما", "#about"], ["فروشگاه", "/shop"]].map(([label, href]) => (
              <Typography key={label} component={Link} href={href} sx={{ display: "block", mb: 1.2, color: "rgba(255,255,255,.62)", textDecoration: "none" }}>{label}</Typography>
            ))}
          </Box>
        </Box>
        <Box sx={{ py: 2.5, borderTop: "1px solid rgba(255,255,255,.10)", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 1, color: "rgba(255,255,255,.45)", fontSize: 11 }}>
          <Typography>© {new Date().getFullYear()} نانوا</Typography>
          <Typography>نان تازه، هر روز</Typography>
        </Box>
      </Container>
    </Box>
  );
}
