"use client";

import { useEffect, useState } from "react";
import {
  Box, Button, Checkbox, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,
  List, ListItemButton, ListItemIcon, ListItemText, Typography,
} from "@mui/material";
import { ArrowForwardRounded, AutoAwesomeRounded } from "@mui/icons-material";

const confidenceColor = (c) => (c >= 0.8 ? "success" : c >= 0.5 ? "warning" : "default");

/** Shows AI field suggestions; the user picks which ones to add. */
export default function AiSuggestDialog({ open, loading, suggestions, onClose, onAccept }) {
  const [picked, setPicked] = useState(new Set());

  useEffect(() => {
    // Pre-select the confident ones
    setPicked(new Set(suggestions.filter((s) => s.confidence >= 0.7).map((s) => s.pipedriveField)));
  }, [suggestions]);

  const toggle = (name) => {
    const next = new Set(picked);
    next.has(name) ? next.delete(name) : next.add(name);
    setPicked(next);
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <AutoAwesomeRounded color="primary" /> AI mapping suggestions
      </DialogTitle>
      <DialogContent dividers>
        {loading ? (
          <Box sx={{ textAlign: "center", py: 6 }}>
            <CircularProgress />
            <Typography color="text.secondary" sx={{ mt: 2 }}>Comparing Pipedrive fields with HubSpot properties...</Typography>
          </Box>
        ) : suggestions.length === 0 ? (
          <Typography color="text.secondary" sx={{ py: 4, textAlign: "center" }}>
            No more good matches found. The remaining fields can be mapped manually.
          </Typography>
        ) : (
          <List dense>
            {suggestions.map((s) => (
              <ListItemButton key={s.pipedriveField} onClick={() => toggle(s.pipedriveField)} sx={{ borderRadius: 2 }}>
                <ListItemIcon><Checkbox edge="start" checked={picked.has(s.pipedriveField)} tabIndex={-1} /></ListItemIcon>
                <ListItemText
                  slotProps={{ primary: { component: "div" } }}
                  primary={
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                      <b>{s.pipedriveLabel}</b>
                      <ArrowForwardRounded fontSize="small" color="primary" />
                      <b>{s.hubspotLabel}</b>
                      <Chip size="small" label={`${Math.round(s.confidence * 100)}%`} color={confidenceColor(s.confidence)} variant="outlined" />
                    </Box>
                  }
                  secondary={`${s.pipedriveField} → ${s.hubspotProperty} · ${s.reason}`}
                />
              </ListItemButton>
            ))}
          </List>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button color="inherit" onClick={onClose}>Cancel</Button>
        <Button variant="contained" disabled={loading || !picked.size}
          onClick={() => onAccept(suggestions.filter((s) => picked.has(s.pipedriveField)))}>
          Add {picked.size || ""} selected
        </Button>
      </DialogActions>
    </Dialog>
  );
}
