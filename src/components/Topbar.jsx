"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AppBar, Avatar, Box, ButtonBase, Divider, ListItemIcon, Menu, MenuItem, Toolbar, Typography,
} from "@mui/material";
import { KeyboardArrowDownRounded, LockResetRounded, LogoutRounded, PersonOutlineRounded } from "@mui/icons-material";
import { useAuth } from "@/context/AuthContext";
import ProfileDialog from "@/components/ProfileDialog";
import ChangePasswordDialog from "@/components/ChangePasswordDialog";
import { useToast } from "@/context/ToastContext";

export default function Topbar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const [anchor, setAnchor] = useState(null);
  const [dialog, setDialog] = useState(null); // "profile" | "password"

  const open = (name) => { setAnchor(null); setDialog(name); };
  const close = () => setDialog(null);

  return (
    <AppBar
      position="sticky"
      color="inherit"
      sx={{ bgcolor: "rgba(255,255,255,0.92)", backdropFilter: "blur(8px)", borderBottom: "1px solid", borderColor: "divider" }}
    >
      <Toolbar sx={{ justifyContent: "space-between" }}>
        <Typography variant="h6">Hello, {user?.name?.split(" ")[0]}</Typography>

        <ButtonBase onClick={(e) => setAnchor(e.currentTarget)} sx={{ borderRadius: 3, px: 1, py: 0.5, gap: 1.5 }}>
          <Box sx={{ textAlign: "right", display: { xs: "none", sm: "block" } }}>
            <Typography variant="subtitle2">{user?.name}</Typography>
            <Typography variant="caption" color="text.secondary">{user?.email}</Typography>
          </Box>
          <Avatar sx={{ bgcolor: "primary.main", width: 36, height: 36 }}>{user?.name?.charAt(0).toUpperCase()}</Avatar>
          <KeyboardArrowDownRounded fontSize="small" color="action" />
        </ButtonBase>
        <Menu
          anchorEl={anchor}
          open={!!anchor}
          onClose={() => setAnchor(null)}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          transformOrigin={{ vertical: "top", horizontal: "right" }}
          slotProps={{ paper: { sx: { mt: 1, minWidth: 200 } } }}
        >
          <MenuItem onClick={() => open("profile")}>
            <ListItemIcon><PersonOutlineRounded fontSize="small" /></ListItemIcon>Update profile
          </MenuItem>
          <MenuItem onClick={() => open("password")}>
            <ListItemIcon><LockResetRounded fontSize="small" /></ListItemIcon>Change password
          </MenuItem>
          <Divider />
          <MenuItem onClick={() => { logout(); toast.info("You have been logged out"); router.replace("/"); }} sx={{ color: "error.main" }}>
            <ListItemIcon sx={{ color: "inherit" }}><LogoutRounded fontSize="small" /></ListItemIcon>Log out
          </MenuItem>
        </Menu>
      </Toolbar>

      <ProfileDialog open={dialog === "profile"} onClose={close} />
      <ChangePasswordDialog open={dialog === "password"} onClose={close} />

    </AppBar>
  );
}
