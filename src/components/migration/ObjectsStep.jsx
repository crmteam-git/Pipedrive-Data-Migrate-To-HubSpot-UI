"use client";

import { useState } from "react";
import {
  Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, MenuItem, Paper, Stack,
  Switch, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Tooltip, Typography,
} from "@mui/material";
import { AddRounded, ArrowForwardRounded, DeleteOutlineRounded } from "@mui/icons-material";
import { useConfirm } from "@/context/ConfirmContext";

/** Step 1: which Pipedrive object goes into which HubSpot object. */
export default function ObjectsStep({ objects, setObjects, pdObjects, hsObjects }) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({ pd: "", hs: "", duplicateAction: "overwrite" });
  const confirm = useConfirm();

  const update = (i, patch) => setObjects(objects.map((o, idx) => (idx === i ? { ...o, ...patch } : o)));

  const changeTarget = async (i, hsId) => {
    const o = objects[i];
    if (o.fields.length && !(await confirm({ title: "Change HubSpot object?", message: `This clears the ${o.fields.length} field mappings of ${o.pipedriveLabel}.`, confirmText: "Change", danger: true }))) return;
    update(i, { hubspotObject: hsId, hubspotLabel: hsObjects.find((h) => h.id === hsId)?.label, fields: [], pipelines: [] });
  };

  const removeMapping = async (i) => {
    const mapping = objects[i];
    if (!(await confirm({
      title: "Remove object mapping?",
      message: `This removes the ${mapping.pipedriveLabel} → ${mapping.hubspotLabel} mapping and its ${mapping.fields.length} field mappings.`,
      confirmText: "Remove mapping",
      danger: true,
    }))) return;
    setObjects(objects.filter((_, idx) => idx !== i));
  };

  const unmappedPd = pdObjects.filter((p) => !objects.some((o) => o.pipedriveObject === p.id));
  const customCount = hsObjects.filter((h) => h.custom).length;
  const supportsMatchPolicy = (pdId, hsId) =>
    (pdId === "persons" && hsId === "contacts") ||
    (pdId === "organizations" && hsId === "companies");

  // Attachments only go to HubSpot Files, and nothing else does
  const targetsFor = (pdId) => hsObjects.filter((h) => (h.id === "files") === (pdId === "files"));

  const add = () => {
    const pd = pdObjects.find((p) => p.id === draft.pd);
    const hs = hsObjects.find((h) => h.id === draft.hs);
    if (!pd || !hs || objects.some((o) => o.pipedriveObject === pd.id)) return;
    setObjects([...objects, {
      pipedriveObject: pd.id, pipedriveLabel: pd.label, hubspotObject: hs.id, hubspotLabel: hs.label,
      enabled: true, isDefault: false,
      duplicateAction: supportsMatchPolicy(pd.id, hs.id) ? draft.duplicateAction : undefined,
      fields: [],
    }]);
    setAdding(false);
    setDraft({ pd: "", hs: "", duplicateAction: "overwrite" });
  };

  return (
    <Box>
      <Alert severity="info" sx={{ mb: 2 }}>
        Found {pdObjects.length} Pipedrive objects and {hsObjects.length} HubSpot objects
        ({hsObjects.length - customCount} standard, {customCount} custom). Pipedrive has no custom objects; its custom fields are listed in the next step.
      </Alert>

      <Paper>
        <Stack direction="row" sx={{ p: 2, justifyContent: "space-between", alignItems: "center" }}>
          <Typography variant="h6">Object mapping</Typography>
          <Button startIcon={<AddRounded />} onClick={() => { setDraft({ pd: "", hs: "", duplicateAction: "overwrite" }); setAdding(true); }} disabled={!pdObjects.length || !hsObjects.length}>Add object</Button>
        </Stack>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Pipedrive object</TableCell>
                <TableCell width={40} />
                <TableCell>HubSpot object</TableCell>
                <TableCell>When a match exists</TableCell>
                <TableCell>Fields mapped</TableCell>
                <TableCell>Migrate</TableCell>
                <TableCell align="right" />
              </TableRow>
            </TableHead>
            <TableBody>
              {objects.map((o, i) => (
                <TableRow key={o.pipedriveObject} hover sx={{ opacity: o.enabled ? 1 : 0.55 }}>
                  <TableCell><Typography fontWeight={600}>{o.pipedriveLabel}</Typography></TableCell>
                  <TableCell><ArrowForwardRounded color="primary" fontSize="small" /></TableCell>
                  <TableCell>
                    <TextField select value={o.hubspotObject} onChange={(e) => changeTarget(i, e.target.value)} sx={{ minWidth: 200 }}>
                      {targetsFor(o.pipedriveObject).map((h) => (
                        <MenuItem key={h.id} value={h.id}>{h.label}{h.custom ? " (custom)" : ""}</MenuItem>
                      ))}
                    </TextField>
                  </TableCell>
                  <TableCell>
                    {supportsMatchPolicy(o.pipedriveObject, o.hubspotObject) ? (
                      <TextField
                        select
                        size="small"
                        value={o.duplicateAction || "overwrite"}
                        onChange={(e) => update(i, { duplicateAction: e.target.value })}
                        sx={{ minWidth: 150 }}
                      >
                        <MenuItem value="overwrite">Overwrite HubSpot record</MenuItem>
                        <MenuItem value="skip">Skip matched record</MenuItem>
                      </TextField>
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        {o.pipedriveObject === "files" ? "Copied once, then attached to its records" : "Create once; update by Pipedrive ID later"}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell><Chip size="small" label={o.fields.length} /></TableCell>
                  <TableCell><Switch checked={o.enabled} onChange={(e) => update(i, { enabled: e.target.checked })} /></TableCell>
                  <TableCell align="right">
                    <Tooltip title="Remove mapping">
                      <IconButton color="error" size="small" onClick={() => removeMapping(i)}>
                        <DeleteOutlineRounded fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Dialog open={adding} onClose={() => setAdding(false)} fullWidth maxWidth="xs">
        <DialogTitle>Add object mapping</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {!unmappedPd.length && <Alert severity="info">Every Pipedrive object already has a mapping. Remove a mapping first to make that source object available here.</Alert>}
            <TextField select disabled={!unmappedPd.length} label="Pipedrive object" value={draft.pd} onChange={(e) => setDraft({ ...draft, pd: e.target.value, hs: targetsFor(e.target.value).some((h) => h.id === draft.hs) ? draft.hs : "" })}>
              {unmappedPd.map((p) => <MenuItem key={p.id} value={p.id}>{p.label}</MenuItem>)}
            </TextField>
            <TextField select label="HubSpot object" value={draft.hs} onChange={(e) => setDraft({ ...draft, hs: e.target.value })}>
              {targetsFor(draft.pd).map((h) => <MenuItem key={h.id} value={h.id}>{h.label}{h.custom ? " (custom)" : ""}</MenuItem>)}
            </TextField>
            {supportsMatchPolicy(draft.pd, draft.hs) && (
              <TextField
                select
                label="When a match exists"
                value={draft.duplicateAction}
                onChange={(e) => setDraft({ ...draft, duplicateAction: e.target.value })}
              >
                <MenuItem value="overwrite">Overwrite HubSpot record</MenuItem>
                <MenuItem value="skip">Skip matched record</MenuItem>
              </TextField>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button color="inherit" onClick={() => setAdding(false)}>Cancel</Button>
          <Button variant="contained" disabled={!draft.pd || !draft.hs} onClick={add}>Add</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
