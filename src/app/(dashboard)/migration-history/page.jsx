"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert, Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,
  Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography,
} from "@mui/material";
import { AutoAwesomeRounded, HistoryRounded, OpenInNewRounded } from "@mui/icons-material";
import { getMigration, listMigrations } from "@/services/migrationService";
import { errorMessage } from "@/services/api";

const JOB_STATUS = {
  queued: { label: "Queued", color: "default" }, running: { label: "Running", color: "info" },
  completed: { label: "Completed", color: "success" }, completed_with_errors: { label: "Completed with errors", color: "warning" },
  failed: { label: "Failed", color: "error" }, cancelled: { label: "Cancelled", color: "default" },
};

export default function MigrationHistoryPage() {
  const router = useRouter();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await listMigrations();
      setJobs(res.data.data || []);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const viewErrors = async (job) => {
    setSelected(job);
    setDetailLoading(true);
    try {
      const res = await getMigration(job._id);
      setSelected(res.data.data);
    } catch (err) {
      setSelected({ ...job, detailError: errorMessage(err) });
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <Box>
      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", mb: 1 }}>
        <Stack sx={{ alignItems: "center" }} direction="row" spacing={1.5}>
          <HistoryRounded color="primary" />
          <Typography variant="h4">Migration history</Typography>
        </Stack>
        <Button onClick={load} disabled={loading}>Refresh</Button>
      </Stack>
      <Typography color="text.secondary" sx={{ mb: 3 }}>Review past migration runs and inspect records that need attention.</Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Paper sx={{ overflow: "hidden" }}>
        {loading ? <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}><CircularProgress /></Box> : jobs.length === 0 ? (
          <Box sx={{ textAlign: "center", py: 8, px: 2 }}>
            <HistoryRounded sx={{ color: "text.disabled", fontSize: 40, mb: 1 }} />
            <Typography variant="h6">No migrations yet</Typography>
            <Typography color="text.secondary" sx={{ mb: 2 }}>Your completed and active runs will appear here.</Typography>
            <Button variant="contained" onClick={() => router.push("/migration")}>Start a migration</Button>
          </Box>
        ) : (
          <Table>
            <TableHead><TableRow>
              <TableCell>Started</TableCell><TableCell>Objects</TableCell><TableCell>Records</TableCell><TableCell>Status</TableCell><TableCell align="right">Details</TableCell>
            </TableRow></TableHead>
            <TableBody>{jobs.map((job) => {
              const migrated = (job.progress || []).reduce((n, p) => n + (p.created || 0) + (p.updated || 0), 0);
              const failed = (job.progress || []).reduce((n, p) => n + (p.failed || 0), 0);
              return <TableRow key={job._id} hover>
                <TableCell>{job.createdAt ? new Date(job.createdAt).toLocaleString() : "—"}</TableCell>
                <TableCell>{(job.progress || []).map((p) => p.pipedriveLabel).filter(Boolean).join(", ") || "—"}</TableCell>
                <TableCell>{migrated} migrated{failed ? ` · ${failed} failed` : ""}</TableCell>
                <TableCell><Chip size="small" label={JOB_STATUS[job.status]?.label || job.status} color={JOB_STATUS[job.status]?.color || "default"} /></TableCell>
                <TableCell align="right"><Button size="small" endIcon={<OpenInNewRounded />} onClick={() => router.push(`/migration-history/${job._id}`)}>View</Button></TableCell>
              </TableRow>;
            })}</TableBody>
          </Table>
        )}
      </Paper>

      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} fullWidth maxWidth="md">
        <DialogTitle>Migration details</DialogTitle>
        <DialogContent dividers>
          {detailLoading ? <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}><CircularProgress /></Box> : selected && <>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 2 }}>
              <Chip size="small" label={JOB_STATUS[selected.status]?.label || selected.status} color={JOB_STATUS[selected.status]?.color || "default"} />
              <Typography variant="body2" color="text.secondary">{selected.createdAt ? new Date(selected.createdAt).toLocaleString() : ""}</Typography>
            </Stack>
            {selected.detailError && <Alert severity="error" sx={{ mb: 2 }}>{selected.detailError}</Alert>}
            {selected.message && <Alert severity={selected.status === "failed" ? "error" : "info"} sx={{ mb: 2 }}>{selected.message}</Alert>}
            <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1 }}>Results by object</Typography>
            {(selected.progress || []).length ? <Box sx={{ overflowX: "auto", mb: 3 }}><Table size="small">
              <TableHead><TableRow>
                <TableCell>Object</TableCell><TableCell>Status</TableCell><TableCell align="right">Processed</TableCell>
                <TableCell align="right">Created</TableCell><TableCell align="right">Updated</TableCell><TableCell align="right">Failed</TableCell><TableCell align="right">Associations</TableCell>
              </TableRow></TableHead>
              <TableBody>{selected.progress.map((p) => <TableRow key={p.pipedriveObject}>
                <TableCell>{p.pipedriveLabel || p.pipedriveObject}{p.hubspotLabel ? ` → ${p.hubspotLabel}` : ""}</TableCell>
                <TableCell>{p.status || "—"}</TableCell><TableCell align="right">{p.processed ?? 0} / {p.total ?? 0}</TableCell>
                <TableCell align="right">{p.created ?? 0}</TableCell><TableCell align="right">{p.updated ?? 0}</TableCell>
                <TableCell align="right" sx={{ color: p.failed ? "error.main" : undefined }}>{p.failed ?? 0}</TableCell>
                <TableCell align="right">{p.associations ?? 0}</TableCell>
              </TableRow>)}</TableBody>
            </Table></Box> : <Alert severity="info" sx={{ mb: 2 }}>This run has no object-level results.</Alert>}
            {(selected.errors || []).length > 0 && <>
              <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1 }}>Record errors ({selected.errors.length})</Typography>
              <Box sx={{ overflowX: "auto" }}><Table size="small">
              <TableHead><TableRow><TableCell>Object</TableCell><TableCell>Record ID</TableCell><TableCell>Error</TableCell></TableRow></TableHead>
              <TableBody>{selected.errors.map((item, i) => <TableRow key={`${item.pipedriveObject}-${item.pipedriveId}-${i}`}>
                <TableCell>{item.pipedriveObject}</TableCell><TableCell>{item.pipedriveId}</TableCell><TableCell sx={{ wordBreak: "break-word" }}>{item.message}</TableCell>
              </TableRow>)}</TableBody>
              </Table></Box>
            </>}
            {!selected.errors?.length && !selected.detailError && <Alert severity="success">No record errors were reported for this migration.</Alert>}
          </>}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          {selected && !detailLoading && <Button startIcon={<AutoAwesomeRounded />} onClick={() => router.push(`/migration-history/${selected._id}/ai-explanation`)} disabled={!(selected.errors?.length || selected.status === "failed")}>AI explanation</Button>}
          <Button onClick={() => setSelected(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
