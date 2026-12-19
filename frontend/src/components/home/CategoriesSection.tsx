"use client";

import { ArrowBackRounded } from "@mui/icons-material";
import { Box, Container, Skeleton, Typography } from "@mui/material";
import Link from "../Link";
import type { Category } from "../../types/home";

export default function CategoriesSection({ categories, loading, error }: { categories: Category[]; loading: boolean; error: string | null }) {
  return (
    <Box id="categories" component="section" sx={{ py: { xs: 8, md: 12 }, bgcolor: "background.paper" }}>
      <Container maxWidth="xl">
        <Box sx={{ display: "flex", alignItems: "end", justifyContent: "space-between", gap: 3, mb: 5 }}>
          <Box>
            <Typography sx={{ color: "secondary.dark", fontWeight: 900, fontSize: 12 }}>دسته‌بندی نان‌ها</Typography>
            <Typography component="h2" sx={{ mt: 1, fontSize: { xs: 34, md: 48 }, fontWeight: 900, lineHeight: 1.25 }}>برای هر میز، یک نان مناسب</Typography>
          </Box>
          <Typography sx={{ maxWidth: 440, color: "text.secondary", lineHeight: 2, display: { xs: "none", md: "block" } }}>از نان‌های روزمره تا نان‌های مخصوص؛ همه با آردهای انتخابی و پخت تازه.</Typography>
        </Box>

        {loading ? (
          <Box className="home-stagger-grid" sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(3,1fr)" }, gap: 2 }}>
            {[1, 2, 3].map((x) => <Skeleton key={x} variant="rounded" height={220} />)}
          </Box>
        ) : error ? (
          <Typography color="error">{error}</Typography>
        ) : (
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(3,1fr)" }, gap: 2 }}>
            {categories.map((category, index) => (
              <Box key={category.number} component={Link} href="/shop" className="home-category-card" sx={{ minHeight: 220, p: 3, borderRadius: 4, bgcolor: index % 2 === 0 ? "#F6E8D7" : "#F8F1E8", color: "inherit", textDecoration: "none", display: "flex", flexDirection: "column" }}>
                <Typography sx={{ fontSize: 12, fontWeight: 900, color: "secondary.dark" }}>{category.number}</Typography>
                <Box sx={{ flex: 1 }} />
                <Typography component="h3" sx={{ fontSize: 24, fontWeight: 900 }}>{category.title}</Typography>
                <Typography sx={{ mt: 1, color: "text.secondary", fontSize: 13 }}>{category.description}</Typography>
                <ArrowBackRounded sx={{ mt: 2, alignSelf: "end", color: "secondary.main" }} />
              </Box>
            ))}
          </Box>
        )}
      </Container>
    </Box>
  );
}
