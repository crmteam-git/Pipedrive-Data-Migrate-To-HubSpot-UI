"use client";

import { Chip } from "@mui/material";

const PROVIDERS = {
  hubspot: { label: "HubSpot", color: "#ff7a59" },
  pipedrive: { label: "Pipedrive", color: "#383838" },
  migration: { label: "Migration", color: "#20a0b1" },
  mapping: { label: "Mapping", color: "#7c4dff" },
};

export default function ProviderChip({ provider }) {
  const p = PROVIDERS[provider] || { label: provider, color: "#64748b" };
  return (
    <Chip
      size="small"
      label={p.label}
      sx={{ fontWeight: 600, color: p.color, bgcolor: `${p.color}12`, border: `1px solid ${p.color}33` }}
    />
  );
}
