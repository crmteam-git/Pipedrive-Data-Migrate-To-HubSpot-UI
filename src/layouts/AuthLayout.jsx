"use client";

import { Box, Paper, Typography } from "@mui/material";
import { ArrowForwardRounded, SyncAltRounded } from "@mui/icons-material";
import BrandLogo from "@/components/BrandLogo";

const muted = "#64748b";

// Shared look for every auth form (login, signup, forgot/reset password)
const formStyles = {
  "& .MuiOutlinedInput-root": { borderRadius: "10px" },
  "& .MuiOutlinedInput-input": { py: "12px" },
  "& .MuiInputLabel-root:not(.MuiInputLabel-shrink)": { transform: "translate(14px, 12px) scale(1)" },
  "& .MuiInputLabel-root:not(.Mui-focused):not(.Mui-error), & .MuiFormHelperText-root:not(.Mui-error)": { color: muted },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#d5e3ea" },
  "& .MuiButton-contained": { minHeight: 48, fontSize: 16 },
  "& .MuiButton-contained:not(.Mui-disabled)": { background: "linear-gradient(135deg, #1b8a99, #167b88)" },
  "& .MuiButton-contained:not(.Mui-disabled):hover": { background: "#126671" },
  "& .MuiLink-root": { color: "primary.dark", fontWeight: 600, textDecoration: "none" },
  "& .MuiLink-root:hover, & .MuiLink-root:focus-visible": { textDecoration: "underline" },
};

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        p: 2,
        background: "linear-gradient(135deg, #f0f9ff 0%, #ffffff 50%, #e0f2fe 100%)",
      }}
    >
      <Paper
        sx={{
          width: "100%",
          maxWidth: { xs: 440, md: 920 },
          minHeight: { md: 560 },
          display: "grid",
          gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "1fr 1fr" },
          borderRadius: "20px",
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            display: { xs: "none", md: "flex" },
            flexDirection: "column",
            justifyContent: "center",
            p: 6,
            color: "#fff",
            background: "linear-gradient(150deg, #1b8a99 0%, #0f5661 100%)",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 4 }}>
            <BrandLogo provider="pipedrive" size={60} />
            <ArrowForwardRounded />
            <BrandLogo provider="hubspot" size={60} />
          </Box>
          <Typography component="p" sx={{ fontSize: 28, fontWeight: 700, lineHeight: 1.25, mb: 1.5 }}>
            Move from Pipedrive to HubSpot
          </Typography>
          <Typography sx={{ color: "rgba(255,255,255,0.85)" }}>
            Connect your accounts, map your fields and run your migration in one place.
          </Typography>
        </Box>

        <Box sx={{ p: { xs: 3, sm: 5 }, display: "flex", flexDirection: "column", justifyContent: "center", ...formStyles }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 4 }}>
            <SyncAltRounded sx={{ color: "primary.main" }} />
            <Typography sx={{ fontWeight: 700 }}>Pipedrive Migrate</Typography>
          </Box>
          <Typography variant="h5" component="h1">{title}</Typography>
          <Typography variant="body2" sx={{ mt: 0.5, mb: 3, color: muted }}>{subtitle}</Typography>
          {children}
        </Box>
      </Paper>
    </Box>
  );
}
