import type { Metadata } from "next";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v15-appRouter";
import AppTheme from "../src/components/AppTheme";
import { AuthProvider } from "../src/contexts/AuthContext";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "نانوا",
    template: "%s | نانوا",
  },
  description:
    "نانوا؛ سفارش آنلاین نان تازه، نان‌های روزانه و نان‌های ویژه",
  applicationName: "نانوا",
  keywords: ["نانوا", "نان تازه", "فروش نان", "نان سنگک", "نان بربری", "نان شیرمال"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <AppRouterCacheProvider options={{ enableCssLayer: true }}>
          <AppTheme>
            <AuthProvider>{children}</AuthProvider>
          </AppTheme>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
