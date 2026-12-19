"use client";

import { AutoAwesomeOutlined, LocalShippingOutlined, SpaOutlined } from "@mui/icons-material";
import { Box, Container, Typography } from "@mui/material";

const items = [
  { icon: <SpaOutlined />, title: "خمیر طبیعی", text: "آرد انتخابی و زمان تخمیر مناسب." },
  { icon: <LocalShippingOutlined />, title: "ارسال تازه", text: "تحویل همان روز و در زمان دلخواه." },
  { icon: <AutoAwesomeOutlined />, title: "پخت روزانه", text: "هر نان تازه و در همان روز پخته می‌شود." },
];

export default function TrustSection() {
  return (
    <Box id="about" component="section" sx={{ py: { xs: 8, md: 12 }, bgcolor: "background.paper" }}>
      <Container maxWidth="xl">
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "0.8fr 1.2fr" }, gap: 6 }}>
          <Box>
            <Typography sx={{ color: "secondary.dark", fontWeight: 900, fontSize: 12 }}>چرا نانوا؟</Typography>
            <Typography component="h2" sx={{ mt: 1.5, fontSize: { xs: 34, md: 48 }, lineHeight: 1.35, fontWeight: 900 }}>از تنور تا در خانه شما</Typography>
          </Box>
          <Box className="home-stagger-grid" sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3,1fr)" }, gap: 2 }}>
            {items.map((item) => (
              <Box key={item.title} className="home-benefit-card" sx={{ p: 3, borderRadius: 4, bgcolor: "#FBF7F1", border: "1px solid", borderColor: "divider" }}>
                <Box sx={{ width: 48, height: 48, borderRadius: 3, bgcolor: "secondary.main", color: "white", display: "grid", placeItems: "center" }}>{item.icon}</Box>
                <Typography sx={{ mt: 2.5, fontWeight: 900, fontSize: 18 }}>{item.title}</Typography>
                <Typography sx={{ mt: 1, color: "text.secondary", lineHeight: 2, fontSize: 13 }}>{item.text}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
