"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowForwardRounded,
  KeyRounded,
  SaveRounded,
  ToggleOffRounded,
  ToggleOnRounded,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import {
  activateStaffUser,
  changeStaffPassword,
  deactivateStaffUser,
  getRoles,
  getStaffUser,
  updateStaffUser,
} from "../../../../../src/services/staff_users";
import LtrTextField from "../../../../../src/components/LtrTextField";
import type {
  Role,
  StaffUser,
} from "../../../../../src/types/staff_user";

function formatDateTime(v: string | null): string {
  if (!v) return "—";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function StaffUserDetailPage() {
  const params = useParams<{ userId: string }>();
  const router = useRouter();
  const userId = Number(params.userId);

  const [user, setUser] = useState<StaffUser | null>(null);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [roleId, setRoleId] = useState<number | "">("");

  const [pwDialogOpen, setPwDialogOpen] = useState(false);
  const [newPw, setNewPw] = useState("");
  const [pwSubmitting, setPwSubmitting] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [u, r] = await Promise.all([
        getStaffUser(userId),
        getRoles(),
      ]);
      setUser(u);
      setRoles(r);
      setFirstName(u.first_name ?? "");
      setLastName(u.last_name ?? "");
      setEmail(u.email ?? "");
      setMobile(u.mobile ?? "");
      setRoleId(u.role_id ?? "");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "دریافت کاربر ناموفق بود.",
      );
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!Number.isNaN(userId)) {
      void loadData();
    }
  }, [userId, loadData]);

  const handleSave = async () => {
    if (!user) return;
    setError(null);

    if (roleId === "") {
      setError("نقش را انتخاب کنید.");
      return;
    }

    try {
      setSaving(true);
      const updated = await updateStaffUser(userId, {
        first_name: firstName.trim() || null,
        last_name: lastName.trim() || null,
        email: email.trim() || null,
        mobile: mobile.trim() || null,
        role_id: Number(roleId),
      });
      setUser(updated);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ذخیره تغییرات ناموفق بود.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async () => {
    if (!user) return;
    try {
      setToggling(true);
      const updated = user.is_active
        ? await deactivateStaffUser(userId)
        : await activateStaffUser(userId);
      setUser(updated);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تغییر وضعیت ناموفق بود.",
      );
    } finally {
      setToggling(false);
    }
  };

  const handleChangePassword = async () => {
    setPwError(null);
    if (newPw.length < 4) {
      setPwError("رمز باید حداقل ۴ کاراکتر باشد.");
      return;
    }
    try {
      setPwSubmitting(true);
      await changeStaffPassword(userId, newPw);
      setPwDialogOpen(false);
      setNewPw("");
    } catch (err) {
      setPwError(
        err instanceof Error
          ? err.message
          : "تغییر رمز ناموفق بود.",
      );
    } finally {
      setPwSubmitting(false);
    }
  };

  if (Number.isNaN(userId)) {
    return (
      <Alert severity="error" sx={{ borderRadius: 2 }}>
        شناسه کاربر نامعتبر است.
      </Alert>
    );
  }

  if (loading) {
    return (
      <Box sx={{ minHeight: 300, display: "grid", placeItems: "center" }}>
        <CircularProgress size={28} color="secondary" />
      </Box>
    );
  }

  if (error || !user) {
    return (
      <Alert
        severity="error"
        sx={{ borderRadius: 2 }}
        action={
          <Button
            color="inherit"
            size="small"
            onClick={() => void loadData()}
          >
            تلاش مجدد
          </Button>
        }
      >
        {error ?? "کاربر یافت نشد."}
      </Alert>
    );
  }

  const fullName =
    [user.first_name, user.last_name]
      .filter(Boolean)
      .join(" ") || user.username;

  return (
    <Box>
      <Button
        onClick={() => router.push("/erp/settings/users")}
        startIcon={<ArrowForwardRounded />}
        variant="text"
        sx={{ fontSize: 11, px: 0.5, color: "text.secondary" }}
      >
        بازگشت به کاربران
      </Button>

      <Box
        sx={{
          mt: 1,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Box>
          <Typography
            sx={{
              fontSize: 9,
              fontWeight: 800,
              letterSpacing: 1.5,
              color: "secondary.main",
            }}
          >
            نانوا ERP / SETTINGS / USERS / #{user.user_id}
          </Typography>
          <Typography
            component="h1"
            sx={{
              mt: 0.7,
              fontSize: { xs: 22, md: 28 },
              fontWeight: 800,
              color: "text.primary",
            }}
          >
            {fullName}
          </Typography>
          <Typography
            sx={{
              mt: 0.4,
              fontSize: 11,
              color: "text.secondary",
              direction: "ltr",
            }}
          >
            {user.username} · {user.role_name ?? "—"}
          </Typography>
        </Box>

        <Box
          sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}
        >
          <Chip
            label={user.is_active ? "فعال" : "غیرفعال"}
            sx={{
              fontSize: 11,
              fontWeight: 700,
              bgcolor: user.is_active
                ? "rgba(46, 125, 50, 0.10)"
                : "rgba(211, 47, 47, 0.10)",
              color: user.is_active
                ? "success.main"
                : "error.main",
            }}
          />

          <Button
            variant="outlined"
            startIcon={<KeyRounded />}
            onClick={() => {
              setNewPw("");
              setPwError(null);
              setPwDialogOpen(true);
            }}
            sx={{ minHeight: 38, px: 1.5 }}
          >
            تغییر رمز
          </Button>

          <Button
            onClick={() => void handleToggleActive()}
            disabled={toggling}
            variant="outlined"
            color={user.is_active ? "error" : "success"}
            startIcon={
              toggling ? (
                <CircularProgress size={16} color="inherit" />
              ) : user.is_active ? (
                <ToggleOffRounded />
              ) : (
                <ToggleOnRounded />
              )
            }
            sx={{ minHeight: 38, px: 1.5 }}
          >
            {user.is_active ? "غیرفعال کردن" : "فعال کردن"}
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      <Paper
        elevation={0}
        sx={{
          mt: 2.5,
          p: 2.5,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
        }}
      >
        <Typography sx={{ fontSize: 12, fontWeight: 800, mb: 2 }}>
          اطلاعات کاربر
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
            gap: 2,
          }}
        >
          <TextField
            label="نام"
            size="small"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />
          <TextField
            label="نام خانوادگی"
            size="small"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
          <LtrTextField
            label="موبایل"
            size="small"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
          />
          <LtrTextField
            label="ایمیل"
            size="small"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Box>

        <Divider sx={{ my: 2.5 }} />

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
            gap: 2,
          }}
        >
          <FormControl size="small" fullWidth>
            <InputLabel id="role-label">نقش</InputLabel>
            <Select
              labelId="role-label"
              label="نقش"
              value={roleId === "" ? "" : String(roleId)}
              onChange={(e) =>
                setRoleId(
                  e.target.value === ""
                    ? ""
                    : Number(e.target.value),
                )
              }
            >
              {roles.map((r) => (
                <MenuItem
                  key={r.role_id}
                  value={String(r.role_id)}
                >
                  {r.role_name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Box>
            <Typography
              sx={{
                fontSize: 10,
                fontWeight: 700,
                color: "text.secondary",
                mb: 0.6,
              }}
            >
              آخرین ورود
            </Typography>
            <Typography sx={{ fontSize: 12.5 }}>
              {formatDateTime(user.last_login_at)}
            </Typography>
          </Box>
        </Box>
      </Paper>

      <Box
        sx={{ mt: 3, display: "flex", justifyContent: "flex-end", gap: 1.2 }}
      >
        <Button
          variant="contained"
          onClick={() => void handleSave()}
          disabled={saving}
          startIcon={
            saving ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              <SaveRounded />
            )
          }
        >
          {saving ? "در حال ذخیره..." : "ذخیره تغییرات"}
        </Button>
      </Box>

      <Dialog
        open={pwDialogOpen}
        onClose={() => !pwSubmitting && setPwDialogOpen(false)}
        fullWidth
        maxWidth="xs"
        dir="rtl"
      >
        <DialogTitle sx={{ fontSize: 14, fontWeight: 800 }}>
          تغییر رمز عبور
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 1 }}>
            <LtrTextField
              label="رمز عبور جدید"
              size="small"
              type="password"
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              fullWidth
            />
            {pwError && (
              <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>
                {pwError}
              </Alert>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() => setPwDialogOpen(false)}
            disabled={pwSubmitting}
          >
            انصراف
          </Button>
          <Button
            variant="contained"
            onClick={() => void handleChangePassword()}
            disabled={pwSubmitting}
            startIcon={
              pwSubmitting ? (
                <CircularProgress size={16} color="inherit" />
              ) : null
            }
          >
            {pwSubmitting ? "در حال تغییر..." : "تغییر رمز"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}