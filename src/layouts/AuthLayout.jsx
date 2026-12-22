"use client";

import { Box, Paper, Typography } from "@mui/material";
import { SyncAltRounded } from "@mui/icons-material";

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        p: 2,
        background: "linear-gradient(135deg, #f7fcff 0%, #ffffff 50%, #e0f2fe 100%)",
      }}
    >
      <Paper sx={{ width: "100%", maxWidth: 420, p: { xs: 3, sm: 5 }, borderRadius: 4 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3, color: "#383838" }}>
          <SyncAltRounded />
          <Typography fontWeight={700}>Pipedrive Migrate</Typography>
        </Box>
        <Typography variant="h5">{title}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>{subtitle}</Typography>
        {children}
      </Paper>
    </Box>
  );
}
