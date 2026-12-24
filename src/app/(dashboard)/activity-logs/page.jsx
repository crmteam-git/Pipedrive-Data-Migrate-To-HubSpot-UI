"use client";

import { useCallback, useEffect, useState } from "react";
import { Box, Chip, IconButton, MenuItem, TextField, Tooltip, Typography } from "@mui/material";
import { RefreshRounded } from "@mui/icons-material";
import DataTable from "@/components/DataTable";
import ProviderChip from "@/components/ProviderChip";
import { getActivityLogs } from "@/services/activityService";
import { errorMessage } from "@/services/api";
import { useToast } from "@/context/ToastContext";

const ACTIONS = {
  connected: { label: "Connected", color: "success" },
  reconnected: { label: "Reconnected", color: "info" },
  disconnected: { label: "Disconnected", color: "warning" },
  connect_failed: { label: "Connect failed", color: "error" },
  migration_started: { label: "Migration started", color: "info" },
  migration_completed: { label: "Migration completed", color: "success" },
  migration_failed: { label: "Migration failed", color: "error" },
  migration_cancelled: { label: "Migration stopped", color: "warning" },
  object_mapping_added: { label: "Object mapping added", color: "success" },
  object_mapping_updated: { label: "Object mapping updated", color: "info" },
  object_mapping_removed: { label: "Object mapping deleted", color: "warning" },
  field_mapping_added: { label: "Field mapping added", color: "success" },
  field_mapping_updated: { label: "Field mapping updated", color: "info" },
  field_mapping_removed: { label: "Field mapping deleted", color: "warning" },
  mapping_reset: { label: "Mapping reset", color: "warning" },
};

const formatLocalDateTime = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
};

const columns = [
  { field: "createdAt", label: "Date & time", render: (r) => formatLocalDateTime(r.createdAt), searchValue: (r) => formatLocalDateTime(r.createdAt) },
  { field: "provider", label: "CRM", render: (r) => <ProviderChip provider={r.provider} />, searchValue: (r) => `${r.provider || ""} ${r.provider === "hubspot" ? "HubSpot" : r.provider === "pipedrive" ? "Pipedrive" : r.provider === "mapping" ? "Mapping" : "Migration"}` },
  {
    field: "action",
    label: "Action",
    render: (r) => <Chip size="small" variant="outlined" label={ACTIONS[r.action]?.label || r.action} color={ACTIONS[r.action]?.color} />,
    searchValue: (r) => `${r.action || ""} ${ACTIONS[r.action]?.label || ""}`,
  },
  { field: "accountId", label: "Portal / Company ID" },
  { field: "accountName", label: "Account" },
  { field: "message", label: "Details", render: (r) => r.message || "—" },
  { field: "accountUser", label: "User" },
];

export default function ActivityLogsPage() {
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ provider: "", action: "" });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      const res = await getActivityLogs(params);
      setRows(res.data.data);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters, toast]);

  useEffect(() => { load(); }, [load]);

  const count = (action) => rows.filter((r) => r.action === action).length;

  return (
    <Box>
      <Typography variant="h5">Activity Log</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>Account connections, mapping changes and migrations</Typography>

      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 2 }}>
        {Object.entries(ACTIONS).map(([key, a]) => (
          <Chip key={key} color={a.color} variant="outlined" label={`${a.label}: ${count(key)}`} />
        ))}
      </Box>

      <DataTable
        title="Connection history"
        columns={columns}
        searchPlaceholder="Search date, CRM, action, account, ID, or user..."
        rows={rows}
        loading={loading}
        emptyText="No activity yet. Connect an account from the dashboard."
        toolbar={
          <>
            <TextField select label="CRM" value={filters.provider} onChange={(e) => setFilters({ ...filters, provider: e.target.value })} slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }} sx={{ width: 140 }}>
              <MenuItem value="">All</MenuItem>
              <MenuItem value="hubspot">HubSpot</MenuItem>
              <MenuItem value="pipedrive">Pipedrive</MenuItem>
              <MenuItem value="migration">Migration</MenuItem>
              <MenuItem value="mapping">Mapping</MenuItem>
            </TextField>
            <TextField select label="Action" value={filters.action} onChange={(e) => setFilters({ ...filters, action: e.target.value })} slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }} sx={{ width: 170 }}>
              <MenuItem value="">All</MenuItem>
              {Object.entries(ACTIONS).map(([key, a]) => <MenuItem key={key} value={key}>{a.label}</MenuItem>)}
            </TextField>
            <Tooltip title="Refresh"><IconButton onClick={load}><RefreshRounded /></IconButton></Tooltip>
          </>
        }
      />
    </Box>
  );
}
