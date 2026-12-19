"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronLeftRounded,
  ChevronRightRounded,
  LogoutOutlined,
  MenuOutlined,
  NotificationsNoneOutlined,
  PersonOutlined,
  SearchOutlined,
} from "@mui/icons-material";
import {
  Avatar,
  Badge,
  Box,
  Divider,
  IconButton,
  InputAdornment,
  Menu,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import { useAuth } from "../../contexts/AuthContext";

interface ERPTopbarProps {
  onMenuClick?: () => void;
  onSidebarToggle?: () => void;
  sidebarCollapsed?: boolean;
}

export default function ERPTopbar({
  onMenuClick,
  onSidebarToggle,
  sidebarCollapsed = false,
}: ERPTopbarProps) {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(
    null,
  );

  const handleOpen = (e: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(e.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    handleClose();
    await logout();
  };

  const fullName =
    [user?.first_name, user?.last_name]
      .filter(Boolean)
      .join(" ") || user?.username || "کاربر";

  const roleName = user?.role_name ?? "کاربر";

  return (
    <Box
      component="header"
      sx={{
        height: 78,
        px: { xs: 2, sm: 2.5, md: 3 },
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 2,
        borderBottom: "1px solid",
        borderColor: "divider",
        bgcolor: "background.paper",
        boxShadow: "0 1px 12px rgba(53,37,27,0.035)",
        position: "sticky",
        top: 0,
        zIndex: 10,
      }}
    >
      {/* Left: brand / mobile menu */}
      <Box
        sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
      >
        <IconButton
          onClick={onMenuClick}
          sx={{
            display: { xs: "inline-flex", md: "none" },
          }}
        >
          <MenuOutlined />
        </IconButton>

        <IconButton
          aria-label={
            sidebarCollapsed
              ? "باز کردن سایدبار"
              : "جمع کردن سایدبار"
          }
          onClick={onSidebarToggle}
          sx={{
            display: { xs: "none", md: "inline-flex" },
            width: 40,
            height: 40,
            bgcolor: "rgba(201,111,69,0.08)",
            color: "secondary.dark",
            border: "1px solid rgba(201,111,69,0.16)",
            borderRadius: "10px",
            transition: "background-color 160ms ease, border-color 160ms ease",
            "&:hover": {
              bgcolor: "rgba(201,111,69,0.14)",
              borderColor: "rgba(201,111,69,0.32)",
            },
          }}
        >
          {sidebarCollapsed ? (
            <ChevronRightRounded />
          ) : (
            <ChevronLeftRounded />
          )}
        </IconButton>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.2,
          }}
        >
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: 2,
              bgcolor: "secondary.main",
              color: "primary.contrastText",
              display: "grid",
              placeItems: "center",
              fontSize: 17,
              fontWeight: 900,
              letterSpacing: 1,
            }}
          >
            ن
          </Box>
          <Box>
            <Typography
              sx={{
                fontSize: 19,
                fontWeight: 900,
                color: "primary.main",
                lineHeight: 1,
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
        </Box>
      </Box>

      {/* Center: search */}
      <Box
        sx={{
          display: { xs: "none", md: "block" },
          flex: "0 1 460px",
          mx: 2,
        }}
      >
        <TextField
          size="small"
          fullWidth
          placeholder="جست‌وجو در نانوا..."
          sx={{
            "& .MuiInputBase-root": {
              bgcolor: "rgba(53,37,27,0.035)",
              borderRadius: 3,
              px: 1,
            },
          }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchOutlined fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
        />
      </Box>

      {/* Right: notifications + user */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <IconButton>
          <Badge badgeContent={3} color="secondary">
            <NotificationsNoneOutlined />
          </Badge>
        </IconButton>

        <Box
          onClick={handleOpen}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            cursor: "pointer",
            p: 0.5,
            borderRadius: 1.5,
            "&:hover": {
              bgcolor: "rgba(0,0,0,0.03)",
            },
          }}
        >
          <Avatar
            sx={{
              width: 38,
              height: 38,
              bgcolor: "primary.main",
              color: "primary.contrastText",
              fontSize: 14,
              fontWeight: 800,
            }}
          >
            {fullName.charAt(0)}
          </Avatar>
          <Box sx={{ display: { xs: "none", sm: "block" } }}>
            <Typography
              sx={{
                fontSize: 12,
                fontWeight: 800,
                lineHeight: 1.2,
              }}
            >
              {fullName}
            </Typography>
            <Typography
              sx={{
                fontSize: 10,
                color: "text.secondary",
                mt: 0.3,
              }}
            >
              {roleName}
            </Typography>
          </Box>
        </Box>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleClose}
          anchorOrigin={{
            vertical: "bottom",
            horizontal: "right",
          }}
          transformOrigin={{
            vertical: "top",
            horizontal: "right",
          }}
          slotProps={{
            paper: {
              sx: {
                minWidth: 200,
                mt: 1,
                borderRadius: 2,
              },
            },
          }}
        >
          <Box sx={{ px: 2, py: 1.2 }}>
            <Typography sx={{ fontSize: 12, fontWeight: 800 }}>
              {fullName}
            </Typography>
            <Typography
              sx={{ fontSize: 10, color: "text.secondary" }}
            >
              {user?.username}
            </Typography>
          </Box>
          <Divider />
          <MenuItem
            onClick={() => {
              handleClose();
              router.push("/erp/settings/profile");
            }}
            sx={{ fontSize: 12 }}
          >
            <PersonOutlined
              fontSize="small"
              sx={{ ml: 1, color: "text.secondary" }}
            />
            پروفایل کاربری
          </MenuItem>
          <MenuItem
            onClick={() => void handleLogout()}
            sx={{ fontSize: 12, color: "error.main" }}
          >
            <LogoutOutlined
              fontSize="small"
              sx={{ ml: 1 }}
            />
            خروج از حساب
          </MenuItem>
        </Menu>
      </Box>
    </Box>
  );
}