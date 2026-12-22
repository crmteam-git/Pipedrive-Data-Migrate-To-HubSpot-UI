"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Alert, Box, Button, Chip, CircularProgress, Link, MenuItem, Paper, Stack, Table, TableBody, TableCell, TableHead,
  TableRow, TextField, Typography,
} from "@mui/material";
import { ArrowBackRounded, AutoAwesomeRounded, OpenInNewRounded } from "@mui/icons-material";
import DataTable from "@/components/DataTable";
import { JOB_STATUS } from "@/components/migration/RunStep";
import { getMigration, getMigrationRecords } from "@/services/migrationService";
import { errorMessage } from "@/services/api";

const ACTION = {
  created: { label: "Created", color: "success" },
  updated: { label: "Updated", color: "info" },
  skipped: { label: "Skipped", color: "default" },
};

// HubSpot object type ids for record links; custom objects already use their "2-..." id
const HS_TYPE = { contacts: "0-1", companies: "0-2", deals: "0-3", tickets: "0-5", products: "0-7", line_items: "0-8" };
const hubspotUrl = (portalId, object, id) => {
  const type = HS_TYPE[object] || (/^2-\d+$/.test(object) ? object : null);
  return type && portalId ? `https://app.hubspot.com/contacts/${portalId}/record/${type}/${id}` : null;
};

export default function MigrationDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [job, setJob] = useState(null);
  const [records, setRecords] = useState({ rows: [], portalId: null, loading: true });
  const [error, setError] = useState("");
  const [filter, setFilter] = useState({ object: "", action: "" });

  useEffect(() => {
    (async () => {
      try {
        const [j, r] = await Promise.all([getMigration(id), getMigrationRecords(id)]);
        setJob(j.data.data);
        setRecords({ rows: r.data.data, portalId: r.data.portalId, loading: false });
      } catch (err) {
        setError(errorMessage(err));
        setRecords((x) => ({ ...x, loading: false }));
      }
    })();
  }, [id]);

  const labels = useMemo(
    () => Object.fromEntries((job?.progress || []).map((p) => [p.pipedriveObject, `${p.pipedriveLabel} → ${p.hubspotLabel}`])),
    [job]
  );
  const rows = useMemo(
    () => records.rows.filter(
      (r) => (!filter.object || r.pipedriveObject === filter.object) && (!filter.action || r.lastAction === filter.action)
    ),
    [records.rows, filter]
  );

  const columns = [
    { field: "pipedriveObject", label: "Object", render: (r) => labels[r.pipedriveObject] || r.pipedriveObject, searchValue: (r) => labels[r.pipedriveObject] || r.pipedriveObject },
    { field: "pipedriveId", label: "Pipedrive ID" },
    {
      field: "hubspotId", label: "HubSpot ID",
      render: (r) => {
        const url = hubspotUrl(records.portalId, r.hubspotObject, r.hubspotId);
        return url
          ? <Link href={url} target="_blank" rel="noopener" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}>{r.hubspotId}<OpenInNewRounded sx={{ fontSize: 14 }} /></Link>
          : r.hubspotId;
      },
    },
    {
      field: "lastAction", label: "Result",
      render: (r) => <Chip size="small" variant="outlined" label={ACTION[r.lastAction]?.label || "Migrated"} color={ACTION[r.lastAction]?.color || "default"} />,
      searchValue: (r) => ACTION[r.lastAction]?.label || "",
    },
    { field: "updatedAt", label: "Time", render: (r) => new Date(r.updatedAt).toLocaleString() },
  ];

  if (error) {
    return (
      <Box>
        <Button startIcon={<ArrowBackRounded />} onClick={() => router.push("/migration-history")} sx={{ mb: 2 }}>Migration history</Button>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }
  if (!job) return <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}><CircularProgress /></Box>;

  const sum = (k) => job.progress.reduce((n, p) => n + (p[k] || 0), 0);

  return (
    <Stack spacing={3}>
      <Box>
        <Button startIcon={<ArrowBackRounded />} onClick={() => router.push("/migration-history")} sx={{ mb: 1 }}>Migration history</Button>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", flexWrap: "wrap" }}>
          <Typography variant="h4">Migration details</Typography>
          <Chip label={JOB_STATUS[job.status]?.label || job.status} color={JOB_STATUS[job.status]?.color || "default"} />
        </Stack>
        <Typography color="text.secondary">
          Started {new Date(job.createdAt).toLocaleString()}
          {job.finishedAt ? ` · finished ${new Date(job.finishedAt).toLocaleString()}` : ""}
        </Typography>
      </Box>

      {job.message && <Alert severity={job.status === "failed" ? "error" : "info"}>{job.message}</Alert>}

      <Paper sx={{ p: 2.5 }}>
        <Stack direction="row" spacing={1.5} useFlexGap sx={{ flexWrap: "wrap", mb: 2 }}>
          {[["Created", "created", "success.main"], ["Updated", "updated", "info.main"], ["Unchanged", "unchanged", "text.secondary"],
            ["Skipped", "skipped", "text.secondary"], ["Failed", "failed", "error.main"], ["Associations", "associations"]].map(([label, k, color]) => (
            <Box key={k} sx={{ flex: 1, minWidth: 110, p: 1.5, border: 1, borderColor: "divider", borderRadius: 1 }}>
              <Typography variant="h5" sx={{ color, fontWeight: 600 }}>{sum(k)}</Typography>
              <Typography variant="body2">{label}</Typography>
            </Box>
          ))}
        </Stack>
        <Box sx={{ overflowX: "auto" }}>
          <Table size="small">
            <TableHead><TableRow>
              <TableCell>Object</TableCell><TableCell align="right">Processed</TableCell><TableCell align="right">Created</TableCell>
              <TableCell align="right">Updated</TableCell><TableCell align="right">Unchanged</TableCell><TableCell align="right">Skipped</TableCell>
              <TableCell align="right">Failed</TableCell>
            </TableRow></TableHead>
            <TableBody>{job.progress.map((p) => (
              <TableRow key={p.pipedriveObject}>
                <TableCell>{p.pipedriveLabel} → {p.hubspotLabel}</TableCell>
                <TableCell align="right">{p.processed} / {p.total}</TableCell>
                <TableCell align="right">{p.created}</TableCell><TableCell align="right">{p.updated}</TableCell>
                <TableCell align="right">{p.unchanged || 0}</TableCell><TableCell align="right">{p.skipped || 0}</TableCell>
                <TableCell align="right" sx={{ color: p.failed ? "error.main" : undefined }}>{p.failed}</TableCell>
              </TableRow>
            ))}</TableBody>
          </Table>
        </Box>
      </Paper>

      <DataTable
        title={`Migrated records (${rows.length})`}
        columns={columns}
        rows={rows}
        loading={records.loading}
        searchPlaceholder="Search object, ID or result..."
        emptyText="No records were created or updated in this run. Unchanged records are counted above but not listed."
        toolbar={
          <>
            <TextField select label="Object" value={filter.object} onChange={(e) => setFilter({ ...filter, object: e.target.value })} sx={{ width: 220 }}>
              <MenuItem value="">All</MenuItem>
              {job.progress.map((p) => <MenuItem key={p.pipedriveObject} value={p.pipedriveObject}>{labels[p.pipedriveObject]}</MenuItem>)}
            </TextField>
            <TextField select label="Result" value={filter.action} onChange={(e) => setFilter({ ...filter, action: e.target.value })} sx={{ width: 140 }}>
              <MenuItem value="">All</MenuItem>
              {Object.entries(ACTION).map(([k, a]) => <MenuItem key={k} value={k}>{a.label}</MenuItem>)}
            </TextField>
          </>
        }
      />

      {(job.errors || []).length > 0 && (
        <Paper sx={{ p: 2.5 }}>
          <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 1 }}>
            <Typography variant="h6">Record errors ({job.errors.length})</Typography>
            <Button startIcon={<AutoAwesomeRounded />} onClick={() => router.push(`/migration-history/${id}/ai-explanation`)}>AI explanation</Button>
          </Stack>
          <Box sx={{ overflowX: "auto" }}>
            <Table size="small">
              <TableHead><TableRow><TableCell>Object</TableCell><TableCell>Pipedrive ID</TableCell><TableCell>Error</TableCell></TableRow></TableHead>
              <TableBody>{job.errors.map((e, i) => (
                <TableRow key={`${e.pipedriveObject}-${e.pipedriveId}-${i}`}>
                  <TableCell>{labels[e.pipedriveObject] || e.pipedriveObject}</TableCell>
                  <TableCell>{e.pipedriveId}</TableCell>
                  <TableCell sx={{ wordBreak: "break-word" }}>{e.message}</TableCell>
                </TableRow>
              ))}</TableBody>
            </Table>
          </Box>
        </Paper>
      )}
    </Stack>
  );
}
