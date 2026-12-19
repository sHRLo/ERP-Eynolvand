"use client";

import {
  AssessmentOutlined,
  AssignmentOutlined,
  BusinessOutlined,
  DashboardOutlined,
  ExpandLessRounded,
  ExpandMoreRounded,
  Inventory2Outlined,
  LocalShippingOutlined,
  LogoutOutlined,
  PeopleAltOutlined,
  PeopleOutlineOutlined,
  PrecisionManufacturingOutlined,
  ReceiptLongOutlined,
  ScienceOutlined,
  SettingsOutlined,
  ShoppingBagOutlined,
  ShoppingCartOutlined,
  StorefrontOutlined,
  SupervisorAccountOutlined,
  VpnKeyOutlined,
} from "@mui/icons-material";
import {
  Box,
  Collapse,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Tooltip,
} from "@mui/material";
import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "../Link";
import { useAuth } from "../../contexts/AuthContext";
import { WarehouseOutlined } from "@mui/icons-material";

interface SidebarItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  permission?: string;
}

interface SidebarGroup {
  label: string;
  icon: React.ReactNode;
  permission?: string;
  children: SidebarItem[];
}

const mainItems: SidebarItem[] = [
  {
    label: "داشبورد",
    href: "/erp",
    icon: <DashboardOutlined />,
    permission: "dashboard.view",
  },
  {
    label: "پیش فاکتور",
    href: "/erp/orders",
    icon: <AssignmentOutlined />,
    permission: "orders.view",
  },
  {
    label: "فروش",
    href: "/erp/sales",
    icon: <ShoppingCartOutlined />,
    permission: "sales.view",
  },
  {
    label: "سفارش‌های آنلاین",
    href: "/erp/online-orders",
    icon: <ShoppingBagOutlined />,
    permission: "sales.view",
  },

  {
    label: "مشتریان",
    href: "/erp/customers",
    icon: <PeopleAltOutlined />,
    permission: "customers.view",
  },
  {
    label: "تأمین‌کنندگان",
    href: "/erp/suppliers",
    icon: <SupervisorAccountOutlined />,
    permission: "suppliers.view",
  },
  {
    label: "محصولات",
    href: "/erp/products",
    icon: <StorefrontOutlined />,
    permission: "products.view",
  },
  {
    label: "انبار",
    href: "/erp/inventory",
    icon: <Inventory2Outlined />,
    permission: "inventory.view",
  },
  {
    label: "خرید و تأمین",
    href: "/erp/purchasing",
    icon: <LocalShippingOutlined />,
    permission: "purchases.view",
  },
  {
    label: "تولید",
    href: "/erp/production",
    icon: <PrecisionManufacturingOutlined />,
    permission: "production.view",
  },
  {
    label: "رسپی‌ها",
    href: "/erp/recipes",
    icon: <ScienceOutlined />,
    permission: "recipes.view",
  },
];

const managementItems: SidebarItem[] = [
  {
    label: "حسابداری",
    href: "/erp/accounting",
    icon: <ReceiptLongOutlined />,
    permission: "accounting.view",
  },
  {
    label: "مدیریت انبارها",
    href: "/erp/warehouses",
    icon: <WarehouseOutlined />,
    permission: "inventory.warehouses",
  },
  {
    label: "منابع انسانی",
    href: "/erp/hr",
    icon: <BusinessOutlined />,
  },
  {
    label: "گزارش‌ها و BI",
    href: "/erp/reports",
    icon: <AssessmentOutlined />,
    permission: "reports.view",
  },
];

const settingsGroup: SidebarGroup = {
  label: "تنظیمات",
  icon: <SettingsOutlined />,
  permission: "settings.view",
  children: [
    {
      label: "کاربران سیستم",
      href: "/erp/settings/users",
      icon: <PeopleOutlineOutlined />,
      permission: "settings.users",
    },
    {
      label: "نقش‌ها و دسترسی‌ها",
      href: "/erp/settings/roles",
      icon: <VpnKeyOutlined />,
      permission: "settings.users",
    },
  ],
};

interface ERPSidebarProps {
  mobile?: boolean;
  onNavigate?: () => void;
  collapsed?: boolean;
}

export default function ERPSidebar({
  mobile = false,
  onNavigate,
  collapsed = false,
}: ERPSidebarProps) {
  const pathname = usePathname();
  const { hasPermission, logout } = useAuth();
  const [settingsOpen, setSettingsOpen] = useState(
    pathname.startsWith("/erp/settings"),
  );

  const isActive = (href: string) => {
    if (href === "/erp") {
      return pathname === "/erp";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const filterItems = (items: SidebarItem[]) =>
    items.filter((item) => {
      if (!item.permission) return true;
      return hasPermission(item.permission);
    });

  const renderItem = (item: SidebarItem) => {
    const active = isActive(item.href);
    const button = (
      <ListItem key={item.href} disablePadding sx={{ mb: 0.5 }}>
        <ListItemButton
          component={Link}
          href={item.href}
          onClick={onNavigate}
          selected={active}
          sx={{
            minHeight: 46,
            px: collapsed ? 0 : 1.5,
            justifyContent: collapsed ? "center" : "flex-start",
            borderRadius: 1.5,
            color: active ? "primary.main" : "text.secondary",
            bgcolor: active ? "rgba(201,111,69,0.13)" : "transparent",
            "&.Mui-selected": {
              bgcolor: "rgba(201,111,69,0.13)",
            },
            "&.Mui-selected:hover": {
              bgcolor: "rgba(201,111,69,0.18)",
            },
            "&:hover": {
              bgcolor: "rgba(201,111,69,0.07)",
            },
          }}
        >
          <ListItemIcon
            sx={{
              minWidth: collapsed ? 0 : 32,
              color: "inherit",
            }}
          >
            {item.icon}
          </ListItemIcon>
          {!collapsed && (
            <ListItemText
              primary={item.label}
              slotProps={{
                primary: {
                  sx: {
                    fontSize: 13,
                    fontWeight: active ? 750 : 600,
                  },
                },
              }}
            />
          )}
        </ListItemButton>
      </ListItem>
    );

    return collapsed ? (
      <Tooltip key={item.href} title={item.label} placement="left">
        {button}
      </Tooltip>
    ) : (
      button
    );
  };

  const renderItems = (items: SidebarItem[]) =>
    filterItems(items).map(renderItem);

  const filteredMain = filterItems(mainItems);
  const filteredMgmt = filterItems(managementItems);

  const filteredSettingsChildren = settingsGroup.children.filter((c) => {
    if (!c.permission) return true;
    return hasPermission(c.permission);
  });

  const showSettings =
    filteredSettingsChildren.length > 0 && hasPermission("settings.view");

  return (
    <Box
      component="aside"
      sx={{
        width: mobile ? "100%" : collapsed ? 88 : 272,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        bgcolor: "background.paper",
      }}
    >
      {/* Brand */}
      <Box
        sx={{
          height: 78,
          px: collapsed ? 1.5 : 2.5,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Box
          component={Link}
          href="/erp"
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.2,
            color: "inherit",
          }}
        >
          <Box
            aria-hidden="true"
            sx={{
              width: 38,
              height: 38,
              display: "grid",
              placeItems: "center",
              borderRadius: 1.5,
              bgcolor: "primary.main",
              color: "primary.contrastText",
              fontSize: 17,
              fontWeight: 900,
              letterSpacing: 1,
            }}
          >
            ن
          </Box>
          {!collapsed && (
            <Box>
              <Typography
                sx={{
                  fontSize: 19,
                  fontWeight: 900,
                  lineHeight: 1,
                  color: "primary.main",
                  letterSpacing: 1,
                }}
              >
                نانوا
              </Typography>
              <Typography
                sx={{
                  mt: 0.45,
                  fontSize: 8,
                  fontWeight: 700,
                  letterSpacing: 1.4,
                  color: "text.secondary",
                }}
              >
                سیستم مدیریت نانوا
              </Typography>
            </Box>
          )}
        </Box>

        {mobile ? (
          <IconButton aria-label="بستن منوی ERP" onClick={onNavigate}>
            <span style={{ fontSize: 20, lineHeight: 1 }}>×</span>
          </IconButton>
        ) : null}
      </Box>

      <Divider />

      {/* Navigation */}
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          px: 1.5,
          py: 2,
        }}
      >
        {filteredMain.length > 0 && (
          <>
            {!collapsed && (
              <Typography
                sx={{
                  px: 1,
                  mb: 1,
                  fontSize: 9,
                  fontWeight: 800,
                  letterSpacing: 1.6,
                  color: "text.secondary",
                }}
              >
                اصلی
              </Typography>
            )}
            <List disablePadding>{renderItems(mainItems)}</List>
          </>
        )}

        {filteredMgmt.length > 0 && (
          <>
            {!collapsed && (
              <Typography
                sx={{
                  px: 1,
                  mt: 3,
                  mb: 1,
                  fontSize: 9,
                  fontWeight: 800,
                  letterSpacing: 1.6,
                  color: "text.secondary",
                }}
              >
                مدیریت
              </Typography>
            )}
            <List disablePadding>{renderItems(managementItems)}</List>
          </>
        )}

        {showSettings && (
          <>
            {!collapsed && (
              <Typography
                sx={{
                  px: 1,
                  mt: 3,
                  mb: 1,
                  fontSize: 9,
                  fontWeight: 800,
                  letterSpacing: 1.6,
                  color: "text.secondary",
                }}
              >
                سیستم
              </Typography>
            )}
            <List disablePadding>
              <ListItem disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => setSettingsOpen((v) => !v)}
                  sx={{
                    minHeight: 46,
                    px: collapsed ? 0 : 1.5,
                    justifyContent: collapsed ? "center" : "flex-start",
                    borderRadius: 1.5,
                    color: pathname.startsWith("/erp/settings")
                      ? "primary.main"
                      : "text.secondary",
                    bgcolor: pathname.startsWith("/erp/settings")
                      ? "rgba(201,111,69,0.13)"
                      : "transparent",
                    "&:hover": {
                      bgcolor: "rgba(201,111,69,0.07)",
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: collapsed ? 0 : 32,
                      color: "inherit",
                    }}
                  >
                    {settingsGroup.icon}
                  </ListItemIcon>
                  {!collapsed && (
                    <ListItemText
                      primary={settingsGroup.label}
                      slotProps={{
                        primary: {
                          sx: { fontSize: 13, fontWeight: 600 },
                        },
                      }}
                    />
                  )}
                  {!collapsed &&
                    (settingsOpen ? (
                      <ExpandLessRounded fontSize="small" />
                    ) : (
                      <ExpandMoreRounded fontSize="small" />
                    ))}
                </ListItemButton>
              </ListItem>

              {!collapsed && (
                <Collapse in={settingsOpen} timeout="auto" unmountOnExit>
                  <List disablePadding sx={{ pr: 2 }}>
                    {filteredSettingsChildren.map((c) => renderItem(c))}
                  </List>
                </Collapse>
              )}
            </List>
          </>
        )}
      </Box>

      <Divider />

      {/* Bottom actions */}
      <Box sx={{ p: 1.5 }}>
        <List disablePadding>
          <ListItem disablePadding>
            <ListItemButton
              onClick={() => {
                if (onNavigate) onNavigate();
                void logout();
              }}
              sx={{
                minHeight: 46,
                px: collapsed ? 0 : 1.5,
                justifyContent: collapsed ? "center" : "flex-start",
                borderRadius: 1.5,
                color: "error.main",
                "&:hover": {
                  bgcolor: "rgba(211,47,47,0.055)",
                },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: collapsed ? 0 : 32,
                  color: "inherit",
                }}
              >
                <LogoutOutlined />
              </ListItemIcon>
              {!collapsed && (
                <ListItemText
                  primary="خروج از حساب"
                  slotProps={{
                    primary: {
                      sx: { fontSize: 13, fontWeight: 600 },
                    },
                  }}
                />
              )}
            </ListItemButton>
          </ListItem>
        </List>
      </Box>
    </Box>
  );
}
