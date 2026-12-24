"use client";

import {
  Alert, Box, Button, Chip, CircularProgress, MenuItem, Stack, Table, TableBody, TableCell, TableHead, TableRow,
  TextField, Typography,
} from "@mui/material";
import { ArrowForwardRounded, AutoFixHighRounded, RefreshRounded } from "@mui/icons-material";
import { fillPipelines, missingStages } from "./pipelineMatch";

/** Which HubSpot pipeline and stage each Pipedrive pipeline and stage goes to (deals and projects). */
export default function PipelineSection({ pair, options, loading, onChange, onReload }) {
  const mapping = pair.pipelines || [];
  const missing = missingStages(mapping);
  const words = pair.pipedriveObject === "projects" ? { pipeline: "board", stage: "phase" } : { pipeline: "pipeline", stage: "stage" };

  const setPipeline = (id, hubspotPipeline) => {
    // Stages belong to a pipeline, so they are matched again in the new one
    const next = mapping.map((p) => (p.pipedrivePipeline === id ? { pipedrivePipeline: id, hubspotPipeline, stages: [] } : p));
    onChange(fillPipelines(next, options.pipedrive, options.hubspot));
  };
  const setStage = (id, stageId, hubspotStage) => onChange(mapping.map((p) => (p.pipedrivePipeline !== id ? p : {
    ...p, stages: p.stages.map((s) => (s.pipedriveStage === stageId ? { ...s, hubspotStage } : s)),
  })));

  return (
    <Box sx={{ mb: 3, p: 2, border: 1, borderColor: "divider", borderRadius: 2 }}>
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1, mb: 1 }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Pipelines and stages</Typography>
          {options && !options.error && (
            <Chip size="small" color={missing ? "warning" : "success"} label={missing ? `${missing} still to choose` : "All matched"} />
          )}
        </Stack>
        <Stack direction="row" spacing={1}>
          <Button size="small" startIcon={<RefreshRounded />} onClick={onReload} disabled={loading}>Refresh</Button>
          {missing > 0 && options && (
            <Button size="small" variant="outlined" startIcon={<AutoFixHighRounded />}
              onClick={() => onChange(fillPipelines(mapping, options.pipedrive, options.hubspot, true))}>
              Use suggested matches
            </Button>
          )}
        </Stack>
      </Stack>
      <Typography variant="body2" sx={{ mb: 2 }}>
        Choose where each Pipedrive {words.stage} goes in HubSpot.
        {pair.pipedriveObject === "deals" && pair.hubspotObject === "deals" && " Won and lost deals always go to the closed won or closed lost stage of the chosen pipeline."}
        {" "}Missing a HubSpot stage? Add it in HubSpot, then click Refresh.
      </Typography>

      {!options && <Box sx={{ textAlign: "center", py: 3 }}><CircularProgress size={26} /></Box>}
      {options?.error && <Alert severity="error">{options.error}</Alert>}
      {options && !options.error && options.pipedrive.map((p) => {
        const row = mapping.find((x) => x.pipedrivePipeline === p.id);
        const target = options.hubspot.find((x) => x.id === row?.hubspotPipeline);
        return (
          <Box key={p.id} sx={{ mb: 2, "&:last-child": { mb: 0 } }}>
            <Table size="small" sx={{ tableLayout: "fixed" }}>
              <TableHead>
                <TableRow>
                  <TableCell>Pipedrive {words.pipeline}: {p.label}</TableCell>
                  <TableCell sx={{ width: 48 }} />
                  <TableCell>
                    <TextField select label="HubSpot pipeline" value={target?.id || ""} error={!target}
                      onChange={(e) => setPipeline(p.id, e.target.value)} sx={{ my: 1 }}>
                      {options.hubspot.map((h) => <MenuItem key={h.id} value={h.id}>{h.label}</MenuItem>)}
                    </TextField>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {p.stages.map((s) => {
                  const value = row?.stages.find((x) => x.pipedriveStage === s.id)?.hubspotStage || "";
                  return (
                    <TableRow key={s.id}>
                      <TableCell>{s.label}</TableCell>
                      <TableCell><ArrowForwardRounded fontSize="small" color="primary" /></TableCell>
                      <TableCell>
                        <TextField select label={value ? undefined : `Choose a HubSpot stage`} value={value} disabled={!target}
                          error={!!target && !value} onChange={(e) => setStage(p.id, s.id, e.target.value)}
                          slotProps={{ htmlInput: { "aria-label": `HubSpot stage for ${s.label}` } }}>
                          {(target?.stages || []).map((h) => <MenuItem key={h.id} value={h.id}>{h.label}{h.closed ? " (closed)" : ""}</MenuItem>)}
                        </TextField>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Box>
        );
      })}
    </Box>
  );
}
