"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Button,
  CircularProgress,
  InputAdornment,
  Paper,
  TextField,
  Typography,
  Alert,
  IconButton,
} from "@mui/material";
import {
  ArrowForwardRounded,
  LockOutlined,
  PersonOutlined,
  VisibilityOffOutlined,
  VisibilityOutlined,
} from "@mui/icons-material";
import Link from "../../src/components/Link";
import { useAuth } from "../../src/contexts/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { login, isAuthenticated, isLoading } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/erp");
    }
  }, [isAuthenticated, isLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !password.trim()) {
      setError("نام کاربری و رمز عبور الزامی است.");
      return;
    }

    try {
      setSubmitting(true);
      await login(username.trim(), password);
      router.replace("/erp");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ورود ناموفق بود.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        position: "relative",
        overflow: "hidden",
        background:
          "radial-gradient(circle at 15% 15%, rgba(201,111,69,0.20), transparent 32%), radial-gradient(circle at 85% 85%, rgba(240,185,145,0.24), transparent 30%), #FBF7F1",
        p: { xs: 2, md: 4 },
        direction: "rtl",
      }}
    >
      <Box
        aria-hidden="true"
        sx={{
          position: "absolute",
          width: { xs: 260, md: 460 },
          height: { xs: 260, md: 460 },
          borderRadius: "50%",
          bgcolor: "rgba(201,111,69,0.12)",
          top: { xs: -130, md: -220 },
          left: { xs: -100, md: -150 },
        }}
      />
      <Box
        aria-hidden="true"
        sx={{
          position: "absolute",
          width: { xs: 180, md: 320 },
          height: { xs: 180, md: 320 },
          borderRadius: "50%",
          border: "1px solid rgba(0,34,61,0.10)",
          bottom: { xs: -90, md: -140 },
          right: { xs: -70, md: -100 },
        }}
      />

      <Paper
        elevation={0}
        sx={{
          p: { xs: 3, sm: 4 },
          width: "100%",
          maxWidth: 430,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 4,
          boxShadow: "0 24px 70px rgba(15,23,42,0.12)",
          position: "relative",
          zIndex: 1,
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            mb: 3,
          }}
        >
          <Box
            sx={{
              width: 54,
              height: 54,
              borderRadius: 2,
              bgcolor: "primary.main",
              color: "primary.contrastText",
              display: "grid",
              placeItems: "center",
              fontSize: 24,
              fontWeight: 900,
              mb: 2,
            }}
          >
            ن
          </Box>
          <Typography
            sx={{
              fontSize: 22,
              fontWeight: 900,
              color: "primary.main",
              letterSpacing: 1,
            }}
          >
            نانوا
          </Typography>
          <Typography
            sx={{
              fontSize: 9,
              fontWeight: 700,
              letterSpacing: 1.4,
              color: "text.secondary",
              mt: 0.5,
            }}
          >
            نان تازه، هر روز
          </Typography>
        </Box>

        <Typography
          sx={{
            fontSize: 14,
            fontWeight: 800,
            mb: 0.4,
            textAlign: "center",
          }}
        >
          ورود به سیستم
        </Typography>
        <Typography
          sx={{
            fontSize: 11,
            color: "text.secondary",
            mb: 3,
            textAlign: "center",
          }}
        >
          نام کاربری و رمز عبور خود را وارد کنید
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          <TextField
            label="نام کاربری"
            name="username"
            autoComplete="username"
            size="small"
            fullWidth
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoFocus
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonOutlined fontSize="small" />
                  </InputAdornment>
                ),
              },
            }}
          />

          <TextField
            label="رمز عبور"
            name="password"
            autoComplete="current-password"
            size="small"
            fullWidth
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlined fontSize="small" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      aria-label={
                        showPassword
                          ? "پنهان کردن رمز عبور"
                          : "نمایش رمز عبور"
                      }
                      onClick={() =>
                        setShowPassword((v) => !v)
                      }
                    >
                      {showPassword ? (
                        <VisibilityOffOutlined fontSize="small" />
                      ) : (
                        <VisibilityOutlined fontSize="small" />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={submitting}
            sx={{ minHeight: 44, mt: 1 }}
            startIcon={
              submitting ? (
                <CircularProgress size={16} color="inherit" />
              ) : null
            }
          >
            {submitting ? "در حال ورود..." : "ورود"}
          </Button>
        </Box>

        <Button
          component={Link}
          href="/"
          startIcon={<ArrowForwardRounded />}
          sx={{
            mt: 2,
            width: "100%",
            color: "text.secondary",
          }}
        >
          بازگشت به صفحه اصلی
        </Button>
      </Paper>
    </Box>
  );
}