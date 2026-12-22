"use client";

import { Box, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Typography } from "@mui/material";
import { AccountTreeRounded, DashboardRounded, HistoryRounded, LogoutRounded, SyncAltRounded } from "@mui/icons-material";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";

export const SIDEBAR_WIDTH = 248;

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: <DashboardRounded /> },
  { label: "Migration", href: "/migration", icon: <AccountTreeRounded /> },
  { label: "Migration history", href: "/migration-history", icon: <HistoryRounded /> },
  { label: "Activity Log", href: "/activity-logs", icon: <HistoryRounded /> },
];

const itemSx = (selected) => ({
  borderRadius: 2,
  mb: 0.5,
  color: "#383838",
  fontWeight: selected ? 700 : 400,
  bgcolor: selected ? "rgba(56,189,248,0.10)" : "transparent",
  "&:hover": { bgcolor: "rgba(56,189,248,0.06)" },
});

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();
  const toast = useToast();

  return (
    <Drawer
      variant="permanent"
      sx={{
        "& .MuiDrawer-paper": {
          width: SIDEBAR_WIDTH, p: 2, bgcolor: "#fff", borderRight: "1px solid", borderColor: "divider",
        },
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, px: 1, mb: 4, color: "#383838" }}>
        <SyncAltRounded />
        <Typography fontWeight={700}>Pipedrive Migrate</Typography>
      </Box>

      <List disablePadding>
        {navItems.map((item) => (
          <ListItemButton key={item.href} component={Link} href={item.href} sx={itemSx(pathname === item.href)}>
            <ListItemIcon sx={{ color: "inherit", minWidth: 36 }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}
      </List>

      <Box sx={{ mt: "auto" }}>
        <ListItemButton
          onClick={() => { logout(); toast.info("You have been logged out"); router.replace("/"); }}
          sx={{ borderRadius: 2, color: "#383838", "&:hover": { bgcolor: "rgba(56,56,56,0.04)" } }}
        >
          <ListItemIcon sx={{ color: "inherit", minWidth: 36 }}><LogoutRounded /></ListItemIcon>
          <ListItemText primary="Log out" />
        </ListItemButton>
      </Box>
    </Drawer>
  );
}
