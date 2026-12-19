"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  RefreshRounded,
  VpnKeyOutlined,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Paper,
  Typography,
} from "@mui/material";
import {
  getPermissions,
  getRole,
  getRoles,
} from "../../../../src/services/staff_users";
import type {
  Permission,
  Role,
  RoleWithPermissions,
} from "../../../../src/types/staff_user";

const ROLE_STYLES: Record<
  string,
  { bg: string; color: string }
> = {
  superadmin: {
    bg: "rgba(198, 40, 40, 0.10)",
    color: "error.main",
  },
  admin: {
    bg: "rgba(23, 59, 108, 0.10)",
    color: "primary.main",
  },
  seller: {
    bg: "rgba(46, 125, 50, 0.10)",
    color: "success.main",
  },
  warehouse: {
    bg: "rgba(2, 119, 189, 0.10)",
    color: "info.main",
  },
  accountant: {
    bg: "rgba(239, 108, 0, 0.10)",
    color: "warning.main",
  },
  production: {
    bg: "rgba(106, 27, 154, 0.10)",
    color: "secondary.main",
  },
};

const MODULE_LABELS: Record<string, string> = {
  dashboard: "داشبورد",
  sales: "فروش",
  sales_orders: "سفارش‌ها",
  customers: "مشتریان",
  products: "محصولات",
  inventory: "انبار",
  suppliers: "تأمین‌کنندگان",
  purchases: "خرید",
  recipes: "رسپی‌ها",
  production: "تولید",
  accounting: "حسابداری",
  reports: "گزارشات",
  settings: "تنظیمات",
};

export default function RolesPage() {
  const router = useRouter();

  const [roles, setRoles] = useState<Role[]>([]);
  const [selectedRole, setSelectedRole] =
    useState<RoleWithPermissions | null>(null);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [rolesRes, permsRes] = await Promise.all([
        getRoles(),
        getPermissions(),
      ]);

      setRoles(rolesRes);
      setPermissions(permsRes.items);

      if (rolesRes.length > 0) {
        await loadRoleDetail(rolesRes[0].role_id);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "دریافت نقش‌ها ناموفق بود.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const loadRoleDetail = async (roleId: number) => {
    try {
      setDetailLoading(true);
      const detail = await getRole(roleId);
      setSelectedRole(detail);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "دریافت جزئیات نقش ناموفق بود.",
      );
    } finally {
      setDetailLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, [loadData]);

  if (loading) {
    return (
      <Box sx={{ minHeight: 300, display: "grid", placeItems: "center" }}>
        <CircularProgress size={28} color="secondary" />
      </Box>
    );
  }

  // Group permissions by module
  const permissionsByModule: Record<string, Permission[]> = {};
  for (const p of permissions) {
    permissionsByModule[p.module] =
      permissionsByModule[p.module] || [];
    permissionsByModule[p.module].push(p);
  }

  const selectedPermissionsSet = new Set(
    selectedRole?.permissions ?? [],
  );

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
            نانوا ERP / SETTINGS / ROLES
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
            نقش‌ها و دسترسی‌ها
          </Typography>
          <Typography
            sx={{ mt: 0.6, fontSize: 12, color: "text.secondary" }}
          >
            مشاهده نقش‌ها و مجوزهای هر کدام
          </Typography>
        </Box>

        <Button
          onClick={() => void loadData()}
          variant="text"
          startIcon={<RefreshRounded />}
          sx={{ minHeight: 44 }}
        >
          بروزرسانی
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      <Box
        sx={{
          mt: 2.5,
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            md: "320px 1fr",
          },
          gap: 2,
        }}
      >
        {/* Roles List */}
        <Paper
          elevation={0}
          sx={{
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
            overflow: "hidden",
            height: "fit-content",
          }}
        >
          <Box sx={{ p: 1.8 }}>
            <Typography sx={{ fontSize: 12, fontWeight: 800 }}>
              نقش‌ها
            </Typography>
          </Box>
          <Divider />
          {roles.map((r) => {
            const active = selectedRole?.role_id === r.role_id;
            const style =
              ROLE_STYLES[r.role_code] ?? ROLE_STYLES.admin;

            return (
              <Box
                key={r.role_id}
                onClick={() => void loadRoleDetail(r.role_id)}
                sx={{
                  px: 1.8,
                  py: 1.4,
                  cursor: "pointer",
                  borderBottom: "1px solid",
                  borderColor: "divider",
                  bgcolor: active
                    ? "rgba(23,59,108,0.04)"
                    : "transparent",
                  borderRight: "3px solid",
                  borderRightColor: active
                    ? "primary.main"
                    : "transparent",
                  "&:last-child": { borderBottom: 0 },
                  "&:hover": {
                    bgcolor: "rgba(0,0,0,0.02)",
                  },
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    mb: 0.4,
                  }}
                >
                  <VpnKeyOutlined
                    sx={{
                      fontSize: 16,
                      color: style.color,
                    }}
                  />
                  <Typography
                    sx={{ fontSize: 12.5, fontWeight: 700 }}
                  >
                    {r.role_name}
                  </Typography>
                  {r.is_superadmin && (
                    <Chip
                      label="دسترسی کامل"
                      size="small"
                      sx={{
                        height: 18,
                        fontSize: 9,
                        bgcolor: style.bg,
                        color: style.color,
                        fontWeight: 700,
                      }}
                    />
                  )}
                </Box>
                <Typography
                  sx={{
                    fontSize: 10.5,
                    color: "text.secondary",
                    direction: "ltr",
                    textAlign: "right",
                  }}
                >
                  {r.role_code}
                </Typography>
              </Box>
            );
          })}
        </Paper>

        {/* Role Detail */}
        <Paper
          elevation={0}
          sx={{
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
            overflow: "hidden",
          }}
        >
          {detailLoading || !selectedRole ? (
            <Box sx={{ py: 8, display: "grid", placeItems: "center" }}>
              <CircularProgress size={26} color="secondary" />
            </Box>
          ) : (
            <>
              <Box sx={{ p: 2 }}>
                <Typography
                  sx={{ fontSize: 14, fontWeight: 800, mb: 0.4 }}
                >
                  {selectedRole.role_name}
                </Typography>
                <Typography
                  sx={{
                    fontSize: 11,
                    color: "text.secondary",
                    mb: 1,
                  }}
                >
                  {selectedRole.description ?? "—"}
                </Typography>
                <Chip
                  label={`${selectedRole.permissions.length.toLocaleString("fa-IR")} مجوز`}
                  size="small"
                  sx={{
                    fontSize: 10,
                    height: 20,
                    bgcolor: "rgba(46, 125, 50, 0.10)",
                    color: "success.main",
                    fontWeight: 700,
                  }}
                />
              </Box>
              <Divider />

              <Box sx={{ p: 2 }}>
                {Object.keys(permissionsByModule).length === 0 ? (
                  <Typography
                    sx={{
                      fontSize: 12,
                      color: "text.secondary",
                      textAlign: "center",
                      py: 3,
                    }}
                  >
                    مجوزی یافت نشد.
                  </Typography>
                ) : (
                  Object.entries(permissionsByModule).map(
                    ([module, perms]) => {
                      const has = perms.some((p) =>
                        selectedPermissionsSet.has(
                          p.permission_code,
                        ),
                      );

                      return (
                        <Box key={module} sx={{ mb: 2.5 }}>
                          <Typography
                            sx={{
                              fontSize: 11,
                              fontWeight: 800,
                              mb: 1,
                              color: has
                                ? "primary.main"
                                : "text.secondary",
                            }}
                          >
                            {MODULE_LABELS[module] ?? module}
                          </Typography>
                          <Box
                            sx={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: 0.8,
                            }}
                          >
                            {perms.map((p) => {
                              const enabled =
                                selectedPermissionsSet.has(
                                  p.permission_code,
                                );
                              return (
                                <Chip
                                  key={p.permission_id}
                                  label={p.permission_name}
                                  size="small"
                                  sx={{
                                    fontSize: 10,
                                    height: 22,
                                    bgcolor: enabled
                                      ? "rgba(46, 125, 50, 0.10)"
                                      : "rgba(0,0,0,0.04)",
                                    color: enabled
                                      ? "success.main"
                                      : "text.disabled",
                                    fontWeight: enabled
                                      ? 700
                                      : 500,
                                    "& .MuiChip-label": {
                                      px: 1,
                                    },
                                  }}
                                />
                              );
                            })}
                          </Box>
                        </Box>
                      );
                    },
                  )
                )}
              </Box>
            </>
          )}
        </Paper>
      </Box>
    </Box>
  );
}