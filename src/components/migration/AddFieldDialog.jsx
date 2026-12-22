"use client";

import { useEffect, useState } from "react";
import { Autocomplete, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from "@mui/material";
import { ArrowDownwardRounded } from "@mui/icons-material";
import FieldOption from "./FieldOption";

/** Pick one unmapped Pipedrive field (source) and one unmapped HubSpot property (target).
 *  With `initial` ({ pd, hs }) it edits an existing mapping instead of adding one. */
export default function AddFieldDialog({ open, onClose, onAdd, pipedriveFields, hubspotFields, pipedriveLabel, hubspotLabel, initial }) {
  const [pd, setPd] = useState(null);
  const [hs, setHs] = useState(null);

  useEffect(() => {
    if (open) { setPd(initial?.pd || null); setHs(initial?.hs || null); }
  }, [open, initial]);
  const editing = !!initial;
  const unchanged = editing && pd?.name === initial.pd?.name && hs?.name === initial.hs?.name;

  const typeNote = pd && hs && pd.type !== hs.type ? `Pipedrive "${pd.type}" will be converted to HubSpot "${hs.type}".` : "";

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{editing ? "Edit field mapping" : "Add custom field mapping"}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Autocomplete
            options={pipedriveFields}
            value={pd}
            onChange={(_, v) => setPd(v)}
            isOptionEqualToValue={(a, b) => a.name === b.name}
            getOptionLabel={(f) => `${f.label} (${f.name})`}
            renderOption={(props, f) => <li {...props} key={f.name}><FieldOption field={f} /></li>}
            renderInput={(params) => <TextField {...params} label={`Pipedrive ${pipedriveLabel} field`} />}
            noOptionsText="All Pipedrive fields are already mapped"
          />
          <Box sx={{ textAlign: "center", color: "primary.main" }}><ArrowDownwardRounded /></Box>
          <Autocomplete
            options={hubspotFields}
            value={hs}
            onChange={(_, v) => setHs(v)}
            isOptionEqualToValue={(a, b) => a.name === b.name}
            getOptionLabel={(f) => `${f.label} (${f.name})`}
            groupBy={(f) => f.group || "Other"}
            renderOption={(props, f) => <li {...props} key={f.name}><FieldOption field={f} /></li>}
            renderInput={(params) => <TextField {...params} label={`HubSpot ${hubspotLabel} property`} />}
            noOptionsText="All changeable HubSpot properties are already mapped"
          />
          {typeNote && <Typography variant="body2" color="warning.main">{typeNote}</Typography>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button color="inherit" onClick={onClose}>Cancel</Button>
        <Button variant="contained" disabled={!pd || !hs || unchanged} onClick={() => onAdd(pd, hs)}>{editing ? "Save changes" : "Add mapping"}</Button>
      </DialogActions>
    </Dialog>
  );
}
