"use client";

import {
  Alert, AlertTitle, Box, Button, Checkbox, Chip, CircularProgress, FormControlLabel, Paper, Radio, RadioGroup, Stack,
  Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography,
} from "@mui/material";
import { SearchRounded } from "@mui/icons-material";

// Open the browser's date picker on a click anywhere in the field, not only on the calendar icon
const openPicker = (e) => { try { e.currentTarget.querySelector("input")?.showPicker?.(); } catch { /* unsupported */ } };
const dateInputSx = { cursor: "pointer", "& input": { cursor: "pointer" } };

const sum = (preview, key) => preview.reduce((n, p) => n + (p[key] || 0), 0);

function Stat({ label, value, color, hint }) {
  return (
    <Box sx={{ flex: 1, minWidth: 120, p: 1.5, borderRadius: 1, border: 1, borderColor: "divider" }}>
      <Typography variant="h5" sx={{ color, fontWeight: 600 }}>{value}</Typography>
      <Typography variant="body2" sx={{ fontWeight: 500 }}>{label}</Typography>
      <Typography variant="caption" color="text.secondary">{hint}</Typography>
    </Box>
  );
}

/** Step 3: which records to migrate (objects + date range), with a record count preview. */
export default function DataStep({ objects, filters, setFilters, preview, previewing, onPreview, onFiltersChange }) {
  const enabled = objects.filter((o) => o.enabled);
  const update = (patch) => {
    setFilters({ ...filters, ...patch });
    onFiltersChange?.(); // counts are stale once the range or objects change
  };
  const toggle = (id) => {
    const set = new Set(filters.objects);
    set.has(id) ? set.delete(id) : set.add(id);
    update({ objects: [...set] });
  };

  return (
    <Stack spacing={3}>
      <Alert severity="info" variant="outlined">
        <AlertTitle>How this step works</AlertTitle>
        <Box component="ol" sx={{ m: 0, pl: 2.5, "& li": { mb: 0.5 } }}>
          <li>Choose a date range and the objects to migrate. Only Pipedrive records inside the range are included.</li>
          <li>Click <b>Count records</b> to see what the run will do before you start it.</li>
          <li>
            You can run the migration again with a new or overlapping range (for example <i>10–15</i>, then <i>14–16</i>).
            Records are never duplicated:
            <Box component="ul" sx={{ mt: 0.5, pl: 2.5 }}>
              <li><b>New</b>: not migrated before, so it is created in HubSpot.</li>
              <li><b>Changed</b>: migrated before but edited in Pipedrive since (or its field mapping changed), so the HubSpot record is updated with the latest data.</li>
              <li><b>Unchanged</b>: already migrated and not edited since, so it is skipped and HubSpot is left as it is.</li>
            </Box>
          </li>
        </Box>
      </Alert>

      <Paper sx={{ p: 2.5 }}>
        <Typography variant="h6" sx={{ mb: 0.5 }}>1. Date range</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          Filter Pipedrive records by when they were created or last updated. Leave both dates empty to include all records.
        </Typography>
        <RadioGroup row value={filters.dateField} onChange={(e) => update({ dateField: e.target.value })}>
          <FormControlLabel value="add_time" control={<Radio />} label="Created date" />
          <FormControlLabel value="update_time" control={<Radio />} label="Last updated date" />
        </RadioGroup>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ mt: 1.5, maxWidth: 520 }}>
          <TextField type="date" label="From" value={filters.from} onChange={(e) => update({ from: e.target.value })}
            onClick={openPicker} sx={dateInputSx} fullWidth slotProps={{ inputLabel: { shrink: true } }} />
          <TextField type="date" label="To" value={filters.to} onChange={(e) => update({ to: e.target.value })}
            onClick={openPicker} sx={dateInputSx} fullWidth slotProps={{ inputLabel: { shrink: true } }} />
        </Stack>
        {filters.dateField === "add_time" && (
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
            Tip: to pick up edits to older records, use <b>Last updated date</b>.
          </Typography>
        )}
      </Paper>

      <Paper sx={{ p: 2.5 }}>
        <Typography variant="h6" sx={{ mb: 1 }}>2. Objects to migrate</Typography>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox" />
              <TableCell>Pipedrive</TableCell>
              <TableCell>HubSpot</TableCell>
              <TableCell align="right">Fields</TableCell>
              <TableCell align="right">In range</TableCell>
              <TableCell align="right">New</TableCell>
              <TableCell align="right">Changed</TableCell>
              <TableCell align="right">Unchanged</TableCell>
              <TableCell align="right">All records</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {enabled.map((o) => {
              const p = preview?.find((x) => x.pipedriveObject === o.pipedriveObject);
              const v = (k) => (p ? p[k] ?? 0 : "—");
              return (
                <TableRow key={o.pipedriveObject} hover>
                  <TableCell padding="checkbox">
                    <Checkbox checked={filters.objects.includes(o.pipedriveObject)} onChange={() => toggle(o.pipedriveObject)} />
                  </TableCell>
                  <TableCell>{o.pipedriveLabel}</TableCell>
                  <TableCell>{o.hubspotLabel}</TableCell>
                  <TableCell align="right">{o.fields.length}</TableCell>
                  <TableCell align="right"><b>{v("inRange")}</b></TableCell>
                  <TableCell align="right" sx={{ color: "success.main" }}>{v("new")}</TableCell>
                  <TableCell align="right" sx={{ color: "info.main" }}>{v("changed")}</TableCell>
                  <TableCell align="right" sx={{ color: "text.secondary" }}>{v("unchanged")}</TableCell>
                  <TableCell align="right">{v("total")}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Paper>

      <Paper sx={{ p: 2.5, border: 2, borderColor: preview ? "primary.main" : "divider" }}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ justifyContent: "space-between", alignItems: { sm: "center" }, mb: preview ? 2 : 0 }}>
          <Box>
            <Typography variant="h6">3. Count records</Typography>
            <Typography variant="body2" color="text.secondary">
              {preview ? "Counts for the range and objects above." : "Check what will be created, updated or skipped before you migrate."}
            </Typography>
          </Box>
          <Button variant="contained" size="large" startIcon={previewing ? <CircularProgress size={16} color="inherit" /> : <SearchRounded />}
            onClick={onPreview} disabled={previewing || !filters.objects.length} sx={{ flexShrink: 0 }}>
            {previewing ? "Counting..." : preview ? "Count again" : "Count records"}
          </Button>
        </Stack>
        {preview && (
          <>
            <Stack direction="row" spacing={1.5} useFlexGap sx={{ flexWrap: "wrap" }}>
              <Stat label="In range" value={sum(preview, "inRange")} hint="Pipedrive records matched" />
              <Stat label="New" value={sum(preview, "new")} color="success.main" hint="Will be created" />
              <Stat label="Changed" value={sum(preview, "changed")} color="info.main" hint="Will be updated" />
              <Stat label="Unchanged" value={sum(preview, "unchanged")} color="text.secondary" hint="Skipped, already up to date" />
            </Stack>
            <Typography variant="body2" component="div" sx={{ mt: 1.5 }}>
              <Chip size="small" color="primary" label={sum(preview, "new") + sum(preview, "changed")} sx={{ mr: 1 }} />
              records will be sent to HubSpot.
            </Typography>
          </>
        )}
      </Paper>
    </Stack>
  );
}
