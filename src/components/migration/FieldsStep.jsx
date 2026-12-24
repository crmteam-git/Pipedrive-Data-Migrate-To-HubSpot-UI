"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert, Box, Button, Chip, IconButton, Paper, Stack, Tab, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Tabs, Tooltip, Typography,
} from "@mui/material";
import { AddRounded, ArrowForwardRounded, AutoAwesomeRounded, DeleteOutlineRounded, EditOutlined } from "@mui/icons-material";
import AddFieldDialog from "./AddFieldDialog";
import AiSuggestDialog from "./AiSuggestDialog";
import PipelineSection from "./PipelineSection";
import { fillPipelines } from "./pipelineMatch";
import { useToast } from "@/context/ToastContext";
import { useConfirm } from "@/context/ConfirmContext";
import { errorMessage } from "@/services/api";
import { aiSuggest, getHubspotFields, getPipedriveFields, getPipelines } from "@/services/mappingService";

// Set by the "Pipelines and stages" section, so not offered as ordinary fields
const PIPELINE_PROPS = ["pipeline", "dealstage", "hs_pipeline", "hs_pipeline_stage"];
const PIPELINE_SOURCES = ["deals", "projects"];
const PIPELINE_TARGETS = ["deals", "projects", "tickets"];
const usesPipelines = (o) => PIPELINE_SOURCES.includes(o.pipedriveObject) && PIPELINE_TARGETS.includes(o.hubspotObject);

const SOURCE_CHIP = {
  default: { label: "Default", color: "primary" },
  custom: { label: "Custom", color: "secondary" },
  ai: { label: "AI", color: "success" },
};

/** Step 2: field mapping for each enabled object pair, with AI suggestions. */
export default function FieldsStep({ objects, setObjects, focusObject }) {
  const toast = useToast();
  const confirm = useConfirm();
  const enabled = objects.map((o, i) => ({ o, i })).filter(({ o }) => o.enabled);
  const [tab, setTab] = useState(0);
  const [cache, setCache] = useState({});
  const [dialog, setDialog] = useState(null); // "add" | "edit" | "ai"
  const [editing, setEditing] = useState(null); // field mapping being edited
  const [ai, setAi] = useState({ loading: false, suggestions: [] });

  const [pipes, setPipes] = useState({}); // pipedriveObject -> { pipedrive, hubspot, error? }
  const [pipesLoading, setPipesLoading] = useState(false);

  // Live pipelines and stages of both accounts; same-named ones are matched right away
  const loadPipes = useCallback(async () => {
    setPipesLoading(true);
    try {
      const { data } = (await getPipelines()).data;
      setPipes(Object.fromEntries(data.map((d) => [d.pipedriveObject, d])));
      setObjects((list) => list.map((o) => {
        const d = data.find((x) => x.pipedriveObject === o.pipedriveObject && !x.error);
        return d ? { ...o, pipelines: fillPipelines(o.pipelines, d.pipedrive, d.hubspot) } : o;
      }));
    } catch (err) {
      const error = errorMessage(err);
      setPipes(Object.fromEntries(PIPELINE_SOURCES.map((id) => [id, { pipedrive: [], hubspot: [], error }])));
    } finally {
      setPipesLoading(false);
    }
  }, [setObjects]);

  useEffect(() => { loadPipes(); }, [loadPipes]);

  // Open the tab that still needs a choice
  useEffect(() => {
    if (!focusObject) return;
    const i = objects.filter((o) => o.enabled).findIndex((o) => o.pipedriveObject === focusObject.id);
    if (i >= 0) setTab(i);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusObject]);

  const sel = enabled[Math.min(tab, enabled.length - 1)];
  const current = sel?.o;

  const load = useCallback(async (side, id) => {
    const key = `${side}:${id}`;
    setCache((c) => {
      if (c[key]) return c;
      (side === "pd" ? getPipedriveFields(id) : getHubspotFields(id))
        .then((res) => setCache((x) => ({ ...x, [key]: res.data.data })))
        .catch((err) => { setCache((x) => ({ ...x, [key]: [] })); toast.error(errorMessage(err)); });
      return { ...c, [key]: "loading" };
    });
  }, [toast]);

  useEffect(() => {
    if (!current) return;
    load("pd", current.pipedriveObject);
    load("hs", current.hubspotObject);
  }, [current, load]);

  const list = (k) => (Array.isArray(cache[k]) ? cache[k] : []);
  const pdFields = current ? list(`pd:${current.pipedriveObject}`) : [];
  const hsFields = current ? list(`hs:${current.hubspotObject}`) : [];
  const loading = current && (cache[`pd:${current.pipedriveObject}`] === "loading" || cache[`hs:${current.hubspotObject}`] === "loading");

  const freePd = useMemo(() => pdFields.filter((f) => !current?.fields.some((m) => m.pipedriveField === f.name)), [pdFields, current]);
  const freeHs = useMemo(() => hsFields.filter((f) => !current?.fields.some((m) => m.hubspotProperty === f.name)
    && !(current && usesPipelines(current) && PIPELINE_PROPS.includes(f.name))), [hsFields, current]);

  const setFields = (fields) => {
    const next = objects.map((o, i) => (i === sel.i ? { ...o, fields } : o));
    setObjects(next);
    return next;
  };

  const removeFieldMapping = async (field) => {
    if (!(await confirm({
      title: "Remove field mapping?",
      message: `This removes the mapping from Pipedrive “${field.pipedriveLabel}” to HubSpot “${field.hubspotLabel}”.`,
      confirmText: "Remove mapping",
      danger: true,
    }))) return;
    // Saved (and recorded in the activity log) on "Save & continue"
    setFields(current.fields.filter((x) => x.pipedriveField !== field.pipedriveField));
  };

  const toPair = (pd, hs) => ({
    pipedriveField: pd.name, pipedriveLabel: pd.label, pipedriveType: pd.type,
    hubspotProperty: hs.name, hubspotLabel: hs.label, hubspotType: hs.type, source: "custom",
  });

  const addPair = (pd, hs) => {
    setFields([...current.fields, toPair(pd, hs)]);
    setDialog(null);
  };

  // The edited mapping's own field and property stay selectable next to the unmapped ones
  const editInitial = useMemo(() => {
    if (!editing) return null;
    return {
      pd: pdFields.find((f) => f.name === editing.pipedriveField)
        || { name: editing.pipedriveField, label: editing.pipedriveLabel, type: editing.pipedriveType },
      hs: hsFields.find((f) => f.name === editing.hubspotProperty)
        || { name: editing.hubspotProperty, label: editing.hubspotLabel, type: editing.hubspotType },
    };
  }, [editing, pdFields, hsFields]);

  const openEdit = (field) => { setEditing(field); setDialog("edit"); };

  const savePair = (pd, hs) => {
    setFields(current.fields.map((f) => (f.pipedriveField === editing.pipedriveField ? toPair(pd, hs) : f)));
    setDialog(null);
    setEditing(null);
  };

  const runAi = async () => {
    setDialog("ai");
    setAi({ loading: true, suggestions: [] });
    try {
      const res = await aiSuggest({
        pipedriveObject: current.pipedriveObject,
        hubspotObject: current.hubspotObject,
        mappedPipedrive: current.fields.map((f) => f.pipedriveField),
        mappedHubspot: current.fields.map((f) => f.hubspotProperty),
      });
      setAi({ loading: false, suggestions: res.data.data });
    } catch (err) {
      setDialog(null);
      setAi({ loading: false, suggestions: [] });
      toast.error(errorMessage(err));
    }
  };

  const acceptAi = (picked) => {
    setFields([...current.fields, ...picked.map(({ reason, ...s }) => s)]);
    setDialog(null);
    toast.success(`${picked.length} AI suggestion${picked.length === 1 ? "" : "s"} added`);
  };

  if (!enabled.length) {
    return <Typography color="text.secondary">No objects are switched on. Go back and turn on at least one object.</Typography>;
  }

  return (
    <Paper>
      <Tabs value={Math.min(tab, enabled.length - 1)} onChange={(_, v) => setTab(v)} variant="scrollable" sx={{ borderBottom: 1, borderColor: "divider", px: 1 }}>
        {enabled.map(({ o }) => (
          <Tab key={o.pipedriveObject} sx={{ textTransform: "none" }} label={`${o.pipedriveLabel} → ${o.hubspotLabel} (${o.fields.length})`} />
        ))}
      </Tabs>

      <Box sx={{ p: 2.5 }}>
        {usesPipelines(current) && (
          <PipelineSection
            pair={current}
            options={pipes[current.pipedriveObject]}
            loading={pipesLoading}
            onReload={loadPipes}
            onChange={(pipelines) => setObjects(objects.map((o, i) => (i === sel.i ? { ...o, pipelines } : o)))}
          />
        )}
        {current.pipedriveObject === "files" ? (
          <Alert severity="info">
            Nothing to map here. Every Pipedrive file is copied to the &ldquo;Pipedrive attachments&rdquo; folder in HubSpot Files as a private file.
            Files linked to a migrated deal, contact, company or lead are also attached to that HubSpot record.
          </Alert>
        ) : <>
        <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 1.5, flexWrap: "wrap", gap: 1 }}>
          <Typography variant="subtitle1" fontWeight={600}>
            Pipedrive {current.pipedriveLabel} → HubSpot {current.hubspotLabel}
          </Typography>
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" startIcon={<AutoAwesomeRounded />} onClick={runAi} disabled={loading || !freePd.length}>
              AI suggest mappings
            </Button>
            <Button variant="contained" startIcon={<AddRounded />} onClick={() => setDialog("add")} disabled={loading}>
              Add custom mapping
            </Button>
          </Stack>
        </Stack>

        <TableContainer sx={{ border: 1, borderColor: "divider", borderRadius: 2 }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Pipedrive field</TableCell>
                <TableCell width={40} />
                <TableCell>HubSpot property</TableCell>
                <TableCell>Type</TableCell>
                <TableCell align="right">Source</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {current.fields.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 5, color: "text.secondary" }}>
                    No fields mapped yet. Use “AI suggest mappings” or “Add custom mapping”.
                  </TableCell>
                </TableRow>
              ) : current.fields.map((f) => (
                <TableRow key={f.pipedriveField} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>{f.pipedriveLabel}</Typography>
                    <Typography variant="caption" color="text.secondary">{f.pipedriveField}</Typography>
                  </TableCell>
                  <TableCell><ArrowForwardRounded fontSize="small" color="primary" /></TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>{f.hubspotLabel}</Typography>
                    <Typography variant="caption" color="text.secondary">{f.hubspotProperty}</Typography>
                  </TableCell>
                  <TableCell><Typography variant="caption" color="text.secondary">{f.pipedriveType} → {f.hubspotType}</Typography></TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={1} sx={{ justifyContent: "flex-end", alignItems: "center" }}>
                      <Chip size="small" variant="outlined" label={SOURCE_CHIP[f.source]?.label || "Custom"} color={SOURCE_CHIP[f.source]?.color || "secondary"} />
                      <Tooltip title="Edit">
                        <IconButton size="small" color="primary" onClick={() => openEdit(f)} disabled={loading}>
                          <EditOutlined fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Remove">
                        <IconButton size="small" color="error" onClick={() => removeFieldMapping(f)}>
                          <DeleteOutlineRounded fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1.5 }}>
          {loading ? "Loading fields..." : `${freePd.length} Pipedrive fields and ${freeHs.length} changeable HubSpot properties are still unmapped.`}
        </Typography>
        </>}
      </Box>

      <AddFieldDialog
        open={dialog === "add"}
        onClose={() => setDialog(null)}
        onAdd={addPair}
        pipedriveFields={freePd}
        hubspotFields={freeHs}
        pipedriveLabel={current.pipedriveLabel}
        hubspotLabel={current.hubspotLabel}
      />
      <AddFieldDialog
        open={dialog === "edit"}
        initial={editInitial}
        onClose={() => { setDialog(null); setEditing(null); }}
        onAdd={savePair}
        pipedriveFields={editInitial ? [editInitial.pd, ...freePd] : freePd}
        hubspotFields={editInitial ? [editInitial.hs, ...freeHs] : freeHs}
        pipedriveLabel={current.pipedriveLabel}
        hubspotLabel={current.hubspotLabel}
      />
      <AiSuggestDialog
        open={dialog === "ai"}
        loading={ai.loading}
        suggestions={ai.suggestions}
        onClose={() => setDialog(null)}
        onAccept={acceptAi}
      />
    </Paper>
  );
}
