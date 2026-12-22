"use client";

import { Box, Chip, Stack, Typography } from "@mui/material";

// One row in a field picker: label, API name, type and a "Custom" tag
export default function FieldOption({ field }) {
  return (
    <Box sx={{ display: "flex", justifyContent: "space-between", width: "100%", gap: 1 }}>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body2" noWrap>{field.label}</Typography>
        <Typography variant="caption" color="text.secondary" noWrap>{field.name}</Typography>
      </Box>
      <Stack direction="row" spacing={0.5} sx={{ alignItems: "center", flexShrink: 0 }}>
        {field.custom && <Chip size="small" label="Custom" variant="outlined" />}
        <Chip size="small" label={field.type} />
      </Stack>
    </Box>
  );
}
