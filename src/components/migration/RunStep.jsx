"use client";

import {
  Alert, Button, Chip, CircularProgress, LinearProgress, Paper, Stack, Table, TableBody, TableCell, TableHead,
  TableRow, Typography,
} from "@mui/material";
import { PlayArrowRounded, StopRounded, VisibilityRounded } from "@mui/icons-material";
import { useRouter } from "next/navigation";

export const JOB_STATUS = {
  queued: { label: "Queued", color: "default" },
  running: { label: "Running", color: "info" },
  completed: { label: "Completed", color: "success" },
  completed_with_errors: { label: "Completed with errors", color: "warning" },
  failed: { label: "Failed", color: "error" },
  cancelled: { label: "Cancelled", color: "default" },
};

/** Step 4: start the migration and follow its progress. */
export default function RunStep({ job, summary, starting, onStart, onCancel }) {
  const router = useRouter();
  const running = job && ["queued", "running"].includes(job.status);

  if (!job) {
    return (
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 1 }}>Ready to migrate</Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>{summary}</Typography>
        <Alert severity="info" sx={{ mb: 2 }}>
          Pipedrive data is copied into HubSpot; the source records stay in Pipedrive. Contacts match by email, companies by domain (or name when no domain is available), and deals are created on the first run. Pipedrive IDs are saved on HubSpot contacts, companies, and deals so later runs update the linked records. Your overwrite/skip choices above apply when an email or company match is found.
        </Alert>
        <Button variant="contained" size="large" startIcon={starting ? <CircularProgress size={18} color="inherit" /> : <PlayArrowRounded />}
          onClick={onStart} disabled={starting}>
          {starting ? "Starting..." : "Start migration"}
        </Button>
      </Paper>
    );
  }

  const totals = job.progress.reduce((t, p) => ({
    total: t.total + p.total, processed: t.processed + p.processed, created: t.created + p.created,
    updated: t.updated + p.updated, skipped: t.skipped + (p.skipped || 0), unchanged: t.unchanged + (p.unchanged || 0), failed: t.failed + p.failed, assoc: t.assoc + p.associations,
  }), { total: 0, processed: 0, created: 0, updated: 0, skipped: 0, unchanged: 0, failed: 0, assoc: 0 });
  const pct = totals.total ? Math.round((totals.processed / totals.total) * 100) : running ? 0 : 100;

  return (
    <Stack spacing={3}>
      <Paper sx={{ p: 3 }}>
        <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 2, flexWrap: "wrap", gap: 1 }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
            <Typography variant="h6">Migration</Typography>
            <Chip label={JOB_STATUS[job.status]?.label} color={JOB_STATUS[job.status]?.color} />
          </Stack>
          {!running && (
            <Button variant="contained" startIcon={<VisibilityRounded />} onClick={() => router.push(`/migration-history/${job._id}`)}>
              View records
            </Button>
          )}
          {running && (
            <Button color="error" variant="outlined" startIcon={<StopRounded />} onClick={onCancel} disabled={job.cancelRequested}>
              {job.cancelRequested ? "Stopping..." : "Stop"}
            </Button>
          )}
        </Stack>

        <LinearProgress variant={running && !totals.total ? "indeterminate" : "determinate"} value={pct} sx={{ height: 10, borderRadius: 5, mb: 1 }} />
        <Typography variant="body2" color="text.secondary">
          {totals.processed} of {totals.total} records · {totals.created} created · {totals.updated} updated · {totals.unchanged} unchanged · {totals.skipped} skipped · {totals.failed} failed · {totals.assoc} associations
          {job.warnings ? ` · ${job.warnings} values skipped` : ""}
        </Typography>
        {job.message && <Alert severity={job.status === "failed" ? "error" : "info"} sx={{ mt: 2 }}>{job.message}</Alert>}

        <Table size="small" sx={{ mt: 2 }}>
          <TableHead>
            <TableRow>
              <TableCell>Pipedrive → HubSpot</TableCell>
              <TableCell>Status</TableCell>
              <TableCell sx={{ width: 200 }}>Progress</TableCell>
              <TableCell align="right">Created</TableCell>
              <TableCell align="right">Updated</TableCell>
              <TableCell align="right">Unchanged</TableCell>
              <TableCell align="right">Skipped</TableCell>
              <TableCell align="right">Failed</TableCell>
              <TableCell align="right">Associations</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {job.progress.map((p) => (
              <TableRow key={p.pipedriveObject}>
                <TableCell>{p.pipedriveLabel} → {p.hubspotLabel}</TableCell>
                <TableCell><Chip size="small" variant="outlined" label={p.status} color={p.status === "done" ? "success" : p.status === "failed" ? "error" : p.status === "running" ? "info" : "default"} /></TableCell>
                <TableCell>
                  <LinearProgress variant="determinate" value={p.total ? (p.processed / p.total) * 100 : p.status === "done" ? 100 : 0} sx={{ height: 6, borderRadius: 3 }} />
                  <Typography variant="caption" color="text.secondary">{p.processed}/{p.total}</Typography>
                </TableCell>
                <TableCell align="right">{p.created}</TableCell>
                <TableCell align="right">{p.updated}</TableCell>
                <TableCell align="right">{p.unchanged || 0}</TableCell>
                <TableCell align="right">{p.skipped || 0}</TableCell>
                <TableCell align="right" sx={{ color: p.failed ? "error.main" : undefined }}>{p.failed}</TableCell>
                <TableCell align="right">{p.associations}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

    </Stack>
  );
}
