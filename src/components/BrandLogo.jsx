"use client";

import { Box } from "@mui/material";

// Brand marks: HubSpot sprocket (simple-icons, CC0) and the Pipedrive "p" from its wordmark (Iconify logos set).
const LOGOS = {
  hubspot: {
    bg: "#fff4f0",
    viewBox: "0 0 24 24",
    path: (
      <path
        fill="#ff7a59"
        d="M18.164 7.93V5.084a2.198 2.198 0 001.267-1.978v-.067A2.2 2.2 0 0017.238.845h-.067a2.2 2.2 0 00-2.193 2.193v.067a2.196 2.196 0 001.252 1.973l.013.006v2.852a6.22 6.22 0 00-2.969 1.31l.012-.01-7.828-6.095A2.497 2.497 0 104.3 4.656l-.012.006 7.697 5.991a6.176 6.176 0 00-1.038 3.446c0 1.343.425 2.588 1.147 3.607l-.013-.02-2.342 2.343a1.968 1.968 0 00-.58-.095h-.002a2.033 2.033 0 102.033 2.033 1.978 1.978 0 00-.1-.595l.005.014 2.317-2.317a6.247 6.247 0 104.782-11.134l-.036-.005zm-.964 9.378a3.206 3.206 0 113.215-3.207v.002a3.206 3.206 0 01-3.207 3.207z"
      />
    ),
  },
  pipedrive: {
    bg: "#017737",
    viewBox: "-12 18 98 104",
    path: (
      <path
        fill="#fff"
        d="M44.138 23.65c-10.288 0-16.238 4.616-19.108 7.805c-.341-2.748-2.154-6.313-9.227-6.313H.443V41.22h6.295c1.065 0 1.408.34 1.408 1.403v73.412h18.31V88.482c0-.744-.015-1.439-.034-2.061c2.86 2.627 8.322 6.243 16.854 6.243c17.896 0 30.408-14.186 30.408-34.504c0-20.64-11.88-34.51-29.546-34.51m-3.72 53.066c-9.857 0-14.335-9.438-14.335-18.182c0-13.773 7.532-18.682 14.58-18.682c8.643 0 14.456 7.452 14.456 18.553c0 12.659-7.39 18.311-14.7 18.311"
      />
    ),
  },
};

/** Square brand logo tile for a CRM ("hubspot" | "pipedrive"). */
export default function BrandLogo({ provider, size = 48 }) {
  const logo = LOGOS[provider];
  if (!logo) return null;
  return (
    <Box
      sx={{
        width: size, height: size, flexShrink: 0, borderRadius: 2, bgcolor: logo.bg,
        display: "flex", alignItems: "center", justifyContent: "center",
        border: provider === "hubspot" ? "1px solid #ffd9cc" : "none",
      }}
    >
      <Box component="svg" viewBox={logo.viewBox} role="img" aria-label={provider} sx={{ width: "62%", height: "62%" }}>
        {logo.path}
      </Box>
    </Box>
  );
}
