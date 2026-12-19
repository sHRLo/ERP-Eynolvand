"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowForwardRounded,
  SaveRounded,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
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
  createStaffUser,
  getRoles,
} from "../../../../../src/services/staff_users";
import LtrTextField from "../../../../../src/components/LtrTextField";
import type {
  Role,
  StaffUserCreatePayload,
} from "../../../../../src/types/staff_user";

export default function NewStaffUserPage() {
  const router = useRouter();

  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [roleId, setRoleId] = useState<number | "">("");
  const [isActive, setIsActive] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await getRoles();
        if (cancelled) return;
        setRoles(res);
        if (res.length > 0) {
          setRoleId(res[0].role_id);
        }
      } catch {
        // silent
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async () => {
    setError(null);

    if (!username.trim()) {
      setError("نام کاربری الزامی است.");
      return;
    }
    if (password.length < 4) {
      setError("رمز عبور باید حداقل ۴ کاراکتر باشد.");
      return;
    }
    if (roleId === "") {
      setError("نقش را انتخاب کنید.");
      return;
    }

    const payload: StaffUserCreatePayload = {
      username: username.trim().toLowerCase(),
      password,
      first_name: firstName.trim() || null,
      last_name: lastName.trim() || null,
      email: email.trim() || null,
      mobile: mobile.trim() || null,
      role_id: Number(roleId),
      is_active: isActive,
    };

    try {
      setSubmitting(true);
      const created = await createStaffUser(payload);
      router.push(`/erp/settings/users/${created.user_id}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ثبت کاربر ناموفق بود.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ minHeight: 300, display: "grid", placeItems: "center" }}>
        <CircularProgress size={28} color="secondary" />
      </Box>
    );
  }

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

      <Typography
        sx={{
          mt: 1,
          fontSize: 9,
          fontWeight: 800,
          letterSpacing: 1.5,
          color: "secondary.main",
        }}
      >
        نانوا ERP / SETTINGS / USERS / NEW
      </Typography>
      <Typography
        component="h1"
        sx={{
          mt: 0.7,
          fontSize: { xs: 24, md: 30 },
          fontWeight: 800,
          color: "text.primary",
        }}
      >
        کاربر جدید
      </Typography>
      <Typography
        sx={{ mt: 0.4, mb: 3, fontSize: 12, color: "text.secondary" }}
      >
        اطلاعات کاربر و نقش او را وارد کنید
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
        }}
      >
        <Typography sx={{ fontSize: 12, fontWeight: 800, mb: 2 }}>
          اطلاعات پایه
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
            gap: 2,
          }}
        >
          <LtrTextField
            label="نام کاربری *"
            size="small"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            helperText="حروف کوچک انگلیسی، بدون فاصله"
          />
          <LtrTextField
            label="رمز عبور *"
            size="small"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            helperText="حداقل ۴ کاراکتر"
          />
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

        <Typography sx={{ fontSize: 12, fontWeight: 800, mb: 2 }}>
          نقش و وضعیت
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
            gap: 2,
          }}
        >
          <FormControl size="small" fullWidth>
            <InputLabel id="role-label">نقش *</InputLabel>
            <Select
              labelId="role-label"
              label="نقش *"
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

          <FormControl size="small" fullWidth>
            <InputLabel id="status-label">وضعیت</InputLabel>
            <Select
              labelId="status-label"
              label="وضعیت"
              value={isActive ? "active" : "inactive"}
              onChange={(e) =>
                setIsActive(e.target.value === "active")
              }
            >
              <MenuItem value="active">فعال</MenuItem>
              <MenuItem value="inactive">غیرفعال</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Paper>

      <Box
        sx={{ mt: 3, display: "flex", justifyContent: "flex-end", gap: 1.2 }}
      >
        <Button
          variant="text"
          onClick={() => router.push("/erp/settings/users")}
          disabled={submitting}
        >
          انصراف
        </Button>
        <Button
          variant="contained"
          onClick={() => void handleSubmit()}
          disabled={submitting}
          startIcon={
            submitting ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              <SaveRounded />
            )
          }
        >
          {submitting ? "در حال ثبت..." : "ثبت کاربر"}
        </Button>
      </Box>
    </Box>
  );
}