"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AddRounded,
  RefreshRounded,
  SearchRounded,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  InputAdornment,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import {
  getRoles,
  getStaffUsers,
} from "../../../../src/services/staff_users";
import type {
  Role,
  StaffUser,
} from "../../../../src/types/staff_user";

function formatDateTime(
  value: string | null,
): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function StaffUsersPage() {
  const router = useRouter();

  const [users, setUsers] = useState<StaffUser[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<number | "">("");
  const [activeOnly, setActiveOnly] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [usersRes, rolesRes] = await Promise.all([
        getStaffUsers({
          search: search.trim() || undefined,
          role_id:
            roleFilter === ""
              ? undefined
              : Number(roleFilter),
          active_only: activeOnly || undefined,
          skip: 0,
          limit: 200,
        }),
        getRoles(),
      ]);

      setUsers(usersRes.items);
      setTotal(usersRes.total);
      setRoles(rolesRes);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "دریافت کاربران ناموفق بود.",
      );
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, activeOnly]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void loadData();
  };

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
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
            نانوا ERP / SETTINGS / USERS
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
            کاربران سیستم
          </Typography>
          <Typography
            sx={{ mt: 0.6, fontSize: 12, color: "text.secondary" }}
          >
            مدیریت کاربران و نقش‌ها
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            onClick={() => void loadData()}
            variant="text"
            startIcon={<RefreshRounded />}
            sx={{ minHeight: 44 }}
          >
            بروزرسانی
          </Button>
          <Button
            variant="contained"
            startIcon={<AddRounded />}
            onClick={() =>
              router.push("/erp/settings/users/new")
            }
            sx={{ minHeight: 44, px: 2.2 }}
          >
            کاربر جدید
          </Button>
        </Box>
      </Box>

      <Paper
        elevation={0}
        sx={{
          mt: 2.5,
          p: 1.5,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
        }}
      >
        <Box
          component="form"
          onSubmit={handleSearchSubmit}
          sx={{
            display: "flex",
            gap: 1.2,
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <TextField
            placeholder="جستجو بر اساس نام، نام کاربری، ایمیل یا موبایل"
            size="small"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ flex: "1 1 300px", minWidth: 240 }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRounded fontSize="small" />
                  </InputAdornment>
                ),
              },
            }}
          />
          <TextField
            select
            size="small"
            value={
              roleFilter === ""
                ? ""
                : String(roleFilter)
            }
            onChange={(e) =>
              setRoleFilter(
                e.target.value === ""
                  ? ""
                  : Number(e.target.value),
              )
            }
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="">همه نقش‌ها</MenuItem>
            {roles.map((r) => (
              <MenuItem
                key={r.role_id}
                value={String(r.role_id)}
              >
                {r.role_name}
              </MenuItem>
            ))}
          </TextField>
          <Chip
            label="فقط فعال"
            onClick={() => setActiveOnly((v) => !v)}
            variant={activeOnly ? "filled" : "outlined"}
            sx={{ fontSize: 11, cursor: "pointer" }}
          />
          <Button type="submit" variant="outlined" sx={{ minHeight: 40 }}>
            جستجو
          </Button>
        </Box>
      </Paper>

      <Paper
        elevation={0}
        sx={{
          mt: 2,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
          overflow: "hidden",
        }}
      >
        {loading ? (
          <Box sx={{ py: 6, display: "grid", placeItems: "center" }}>
            <CircularProgress size={26} color="secondary" />
          </Box>
        ) : error ? (
          <Alert severity="error" sx={{ m: 2, borderRadius: 2 }}>
            {error}
          </Alert>
        ) : users.length === 0 ? (
          <Typography
            sx={{
              fontSize: 12,
              color: "text.secondary",
              textAlign: "center",
              py: 5,
            }}
          >
            کاربری یافت نشد.
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    نام
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    نام کاربری
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    نقش
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    موبایل
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    ایمیل
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    آخرین ورود
                  </TableCell>
                  <TableCell sx={{ fontSize: 10, fontWeight: 700 }}>
                    وضعیت
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((u) => {
                  const fullName =
                    [u.first_name, u.last_name]
                      .filter(Boolean)
                      .join(" ") || "—";

                  return (
                    <TableRow
                      key={u.user_id}
                      hover
                      onClick={() =>
                        router.push(
                          `/erp/settings/users/${u.user_id}`,
                        )
                      }
                      sx={{
                        cursor: "pointer",
                        "&:last-child td": { borderBottom: 0 },
                      }}
                    >
                      <TableCell
                        sx={{ fontSize: 12, fontWeight: 700 }}
                      >
                        {fullName}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 11,
                          direction: "ltr",
                          textAlign: "right",
                          color: "text.secondary",
                        }}
                      >
                        {u.username}
                      </TableCell>
                      <TableCell sx={{ fontSize: 11 }}>
                        {u.role_name ?? "—"}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 11,
                          direction: "ltr",
                          textAlign: "right",
                        }}
                      >
                        {u.mobile ?? "—"}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 11,
                          direction: "ltr",
                          textAlign: "right",
                        }}
                      >
                        {u.email ?? "—"}
                      </TableCell>
                      <TableCell
                        sx={{ fontSize: 10.5, color: "text.secondary" }}
                      >
                        {formatDateTime(u.last_login_at)}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={u.is_active ? "فعال" : "غیرفعال"}
                          size="small"
                          sx={{
                            fontSize: 9.5,
                            height: 20,
                            bgcolor: u.is_active
                              ? "rgba(46, 125, 50, 0.10)"
                              : "rgba(211, 47, 47, 0.10)",
                            color: u.is_active
                              ? "success.main"
                              : "error.main",
                            fontWeight: 700,
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      <Typography sx={{ mt: 1.5, fontSize: 11, color: "text.secondary" }}>
        {total.toLocaleString("fa-IR")} کاربر
      </Typography>
    </Box>
  );
}