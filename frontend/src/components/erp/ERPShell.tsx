"use client";

import { useState } from "react";
import { Box, Drawer } from "@mui/material";
import ERPSidebar from "./ERPSidebar";
import ERPTopbar from "./ERPTopbar";

interface ERPShellProps {
  children: React.ReactNode;
}

export default function ERPShell({
  children,
}: ERPShellProps) {
  const [mobileSidebarOpen, setMobileSidebarOpen] =
    useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] =
    useState(true);

  const closeMobileSidebar = () => {
    setMobileSidebarOpen(false);
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        bgcolor: "background.default",
        direction: "rtl",
      }}
    >
      {/* Desktop Sidebar */}
      <Box
        sx={{
          display: {
            xs: "none",
            md: "block",
          },
          width: sidebarCollapsed ? 88 : 272,
          flexShrink: 0,
          transition: "width 220ms ease",
          borderLeft: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
        }}
      >
        <Box
          sx={{
            position: "sticky",
            top: 0,
            height: "100vh",
          }}
        >
          <ERPSidebar collapsed={sidebarCollapsed} />
        </Box>
      </Box>

      {/* Mobile Sidebar */}
      <Drawer
        anchor="right"
        open={mobileSidebarOpen}
        onClose={closeMobileSidebar}
        ModalProps={{
          keepMounted: true,
        }}
        slotProps={{
          paper: {
            sx: {
              width: 272,
              maxWidth: "84vw",
              bgcolor: "background.paper",
            },
          },
        }}
      >
        <ERPSidebar
          mobile
          onNavigate={closeMobileSidebar}
        />
      </Drawer>

      {/* Main Application */}
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <ERPTopbar
          onMenuClick={() => setMobileSidebarOpen(true)}
          onSidebarToggle={() =>
            setSidebarCollapsed((value) => !value)
          }
          sidebarCollapsed={sidebarCollapsed}
        />

        <Box
          component="main"
          sx={{
            flex: 1,
            minWidth: 0,
            p: {
              xs: 2,
              sm: 2.5,
              md: 3,
              lg: 3,
            },
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}