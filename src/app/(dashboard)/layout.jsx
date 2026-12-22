"use client";

import { Box } from "@mui/material";
import AuthGuard from "@/components/AuthGuard";
import Sidebar, { SIDEBAR_WIDTH } from "@/components/Sidebar";
import Topbar from "@/components/Topbar";

export default function DashboardLayout({ children }) {
  return (
    <AuthGuard requireAuth>
      <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
        <Sidebar />
        <Box component="main" sx={{ flexGrow: 1, minWidth: 0, ml: `${SIDEBAR_WIDTH}px` }}>
          <Topbar />
          <Box sx={{ p: 3, maxWidth: 1280, mx: "auto" }}>{children}</Box>
        </Box>
      </Box>
    </AuthGuard>
  );
}
