"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert, Box, Button, CircularProgress, Paper, Stack, Step, StepLabel, Stepper, Typography,
} from "@mui/material";
import { ArrowBackRounded, ArrowForwardRounded, HistoryRounded, RestartAltRounded } from "@mui/icons-material";
import { useRouter } from "next/navigation";
import ObjectsStep from "@/components/migration/ObjectsStep";
import FieldsStep from "@/components/migration/FieldsStep";
import DataStep from "@/components/migration/DataStep";
import RunStep from "@/components/migration/RunStep";
import { useToast } from "@/context/ToastContext";
import { useConfirm } from "@/context/ConfirmContext";
import { errorMessage } from "@/services/api";
import { getHubspotObjects, getMapping, getPipedriveObjects, getPipelines, resetMapping, saveMapping } from "@/services/mappingService";
import { cancelMigration, getMigration, listMigrations, previewMigration, startMigration } from "@/services/migrationService";

const STEPS = ["Select objects", "Map fields", "Select data", "Migrate"];
const ACTIVE = ["queued", "running"];

export default function MigrationPage() {
  const toast = useToast();
  const router = useRouter();
  const confirm = useConfirm();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [objects, setObjects] = useState([]);
  const [pdObjects, setPdObjects] = useState([]);
  const [hsObjects, setHsObjects] = useState([]);
  const [saving, setSaving] = useState(false);
  const [focusObject, setFocusObject] = useState(null); // { id } of the tab to open in "Map fields"
  const [filters, setFilters] = useState({ dateField: "add_time", from: "", to: "", objects: [] });
  const [preview, setPreview] = useState(null);
  const [previewing, setPreviewing] = useState(false);
  const [job, setJob] = useState(null);
  const [starting, setStarting] = useState(false);
  const [history, setHistory] = useState([]);
  const timer = useRef(null);

  const loadHistory = useCallback(async () => {
    try {
      const res = await listMigrations();
      setHistory(res.data.data);
      return res.data.data;
    } catch {
      return [];
    }
  }, []);

  const poll = useCallback((id) => {
    clearTimeout(timer.current);
    const tick = async () => {
      try {
        const res = await getMigration(id);
        const j = res.data.data;
        setJob(j);
        if (ACTIVE.includes(j.status)) {
          timer.current = setTimeout(tick, 2000);
        } else {
          loadHistory();
          if (j.status === "completed") toast.success("Migration completed");
          else if (j.status === "completed_with_errors") toast.warning("Migration finished with some errors");
          else if (j.status === "failed") toast.error(j.message || "Migration failed");
          else if (j.status === "cancelled") toast.info("Migration stopped");
        }
      } catch (err) {
        toast.error(errorMessage(err));
      }
    };
    tick();
  }, [loadHistory, toast]);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    (async () => {
      try {
        const [m, pd, hs, jobs] = await Promise.all([getMapping(), getPipedriveObjects(), getHubspotObjects(), loadHistory()]);
        setObjects(m.data.data.objects);
        setPdObjects(pd.data.data);
        setHsObjects(hs.data.data);
        setFilters((f) => ({ ...f, objects: m.data.data.objects.filter((o) => o.enabled).map((o) => o.pipedriveObject) }));
        const running = jobs.find((j) => ACTIVE.includes(j.status));
        if (running) {
          setStep(3);
          poll(running._id);
        }
      } catch (err) {
        setLoadError(errorMessage(err));
      } finally {
        setLoading(false);
      }
    })();
  }, [loadHistory, poll]);

  // Saving the mapping also records each added / edited / removed mapping in the activity log
  const persist = async () => {
    setSaving(true);
    try {
      const res = await saveMapping(objects);
      setObjects(res.data.data.objects);
      return true;
    } catch (err) {
      toast.error(errorMessage(err));
      return false;
    } finally {
      setSaving(false);
    }
  };

  // Every Pipedrive stage needs a HubSpot stage before the migration can go on
  const pipelinesReady = async () => {
    setSaving(true);
    try {
      const { data } = (await getPipelines()).data;
      const bad = data.find((d) => d.error || d.unmapped.length);
      if (!bad) return true;
      setFocusObject({ id: bad.pipedriveObject });
      if (bad.error) toast.error(bad.error);
      else toast.warning(`Choose a HubSpot stage for: ${bad.unmapped.slice(0, 5).join(", ")}${bad.unmapped.length > 5 ? "..." : ""}`);
      return false;
    } catch (err) {
      toast.error(errorMessage(err));
      return false;
    } finally {
      setSaving(false);
    }
  };

  const next = async () => {
    if (step === 0 && !objects.some((o) => o.enabled)) return toast.warning("Turn on at least one object to migrate");
    if (step <= 1) {
      if (!(await persist())) return;
      if (step === 1) {
        if (!(await pipelinesReady())) return;
        const empty = objects.filter((o) => o.enabled && !o.fields.length && o.pipedriveObject !== "files");
        if (empty.length) toast.warning(`No fields mapped for ${empty.map((o) => o.pipedriveLabel).join(", ")}`);
        const enabledIds = objects.filter((o) => o.enabled).map((o) => o.pipedriveObject);
        setFilters((f) => ({ ...f, objects: f.objects.filter((id) => enabledIds.includes(id)).length ? f.objects.filter((id) => enabledIds.includes(id)) : enabledIds }));
        setPreview(null);
      }
    }
    if (step === 2) {
      if (!filters.objects.length) return toast.warning("Select at least one object");
      if (filters.from && filters.to && filters.from > filters.to) return toast.warning("“From” date is after the “To” date");
      setJob(null);
    }
    setStep(step + 1);
  };

  const reset = async () => {
    if (!(await confirm({ title: "Reset mapping?", message: "All object and field mappings will go back to the defaults. Your changes will be lost.", confirmText: "Reset", danger: true }))) return;
    try {
      const res = await resetMapping();
      setObjects(res.data.data.objects);
      toast.success("Mapping reset to defaults");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const runPreview = async () => {
    setPreviewing(true);
    try {
      const res = await previewMigration(filters);
      setPreview(res.data.data);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setPreviewing(false);
    }
  };

  const start = async () => {
    setStarting(true);
    try {
      const res = await startMigration(filters);
      toast.success("Migration started");
      setJob(res.data.data);
      poll(res.data.data._id);
      loadHistory();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setStarting(false);
    }
  };

  const cancel = async () => {
    try {
      const res = await cancelMigration(job._id);
      setJob(res.data.data);
      toast.info("Stopping the migration...");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  if (loading) {
    return <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}><CircularProgress /></Box>;
  }

  if (loadError) {
    return (
      <Box>
        <Typography variant="h4" sx={{ mb: 2 }}>Migration</Typography>
        <Alert severity="warning">{loadError}{/connect|reconnect/i.test(loadError) ? " (go to the Dashboard to connect)" : ""}</Alert>
      </Box>
    );
  }

  const selected = objects.filter((o) => filters.objects.includes(o.pipedriveObject));
  const range = filters.from || filters.to
    ? `${filters.dateField === "add_time" ? "created" : "updated"} ${filters.from ? `from ${filters.from}` : ""} ${filters.to ? `to ${filters.to}` : ""}`
    : "all dates";
  const running = job && ACTIVE.includes(job.status);


  return (
    <Box>
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 1 }}>
        <Typography variant="h4">Migration</Typography>
        <Stack direction="row" spacing={1}>
         {/* <Button color="inherit" startIcon={<HistoryRounded />} onClick={() => router.push("/migration-history")}>Migration history</Button>  */}
          {step <= 1 && <Button color="inherit" startIcon={<RestartAltRounded />} onClick={reset}>Reset to defaults</Button>}
        </Stack>
      </Stack>
      <Typography color="text.secondary" sx={{ mb: 3 }}>Move your Pipedrive data into HubSpot</Typography>

     <Paper sx={{ p: 2.5, mb: 3 }}>
        <Stepper activeStep={step} alternativeLabel>
          {STEPS.map((s) => <Step key={s}><StepLabel>{s}</StepLabel></Step>)}
        </Stepper>
      </Paper>

      {step === 0 && <ObjectsStep objects={objects} setObjects={setObjects} pdObjects={pdObjects} hsObjects={hsObjects} />}
      {step === 1 && <FieldsStep objects={objects} setObjects={setObjects} focusObject={focusObject} />}
      {step === 2 && <DataStep objects={objects} filters={filters} setFilters={setFilters} preview={preview} previewing={previewing} onPreview={runPreview} onFiltersChange={() => setPreview(null)} />}
      {step === 3 && (
        <RunStep
          job={job} setJob={setJob} starting={starting} onStart={start} onCancel={cancel}
          summary={`${selected.map((o) => `${o.pipedriveLabel} → ${o.hubspotLabel}`).join(", ")} · ${range}`}
        />
      )}

      {/* Sticky action bar so the step buttons stay visible on long pages */}
      <Paper
        elevation={4}
        sx={{
          position: "sticky", bottom: 16, zIndex: 10, mt: 3, px: 2, py: 1.5,
          display: "flex", justifyContent: "space-between", alignItems: "center", borderRadius: 2,
        }}
      >
        <Button startIcon={<ArrowBackRounded />} disabled={step === 0 || running} onClick={() => setStep(step - 1)}>Back</Button>
        {step < 3 && (
          <Button variant="contained" endIcon={saving ? <CircularProgress size={16} color="inherit" /> : <ArrowForwardRounded />} disabled={saving} onClick={next}>
            {step === 2 ? "Review & migrate" : "Save & continue"}
          </Button>
        )}
        {step === 3 && job && !running && <Button variant="outlined" onClick={() => { setJob(null); setStep(0); }}>New migration</Button>}
      </Paper>

    </Box>
  );
}
