"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Alert, Box, Button, CircularProgress, Paper, Stack, Typography } from "@mui/material";
import { ArrowBackRounded, AutoAwesomeRounded, RefreshRounded } from "@mui/icons-material";
import { aiErrorSummary, getMigration } from "@/services/migrationService";
import { errorMessage } from "@/services/api";

export default function AiExplanationPage() {
  const { id } = useParams();
  const router = useRouter();
  const [job, setJob] = useState(null);
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const explain = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [jobRes, summaryRes] = await Promise.all([getMigration(id), aiErrorSummary(id)]);
      setJob(jobRes.data.data);
      setSummary(summaryRes.data.data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { if (id) explain(); }, [explain, id]);

  return (
    <Box>
      <Button startIcon={<ArrowBackRounded />} onClick={() => router.push("/migration-history")} sx={{ mb: 2 }}>Back to migration history</Button>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 1 }}>
        <AutoAwesomeRounded color="primary" />
        <Typography variant="h4">AI error explanation</Typography>
      </Stack>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        {job ? `Review of ${job.errors?.length || 0} errors from ${job.createdAt ? new Date(job.createdAt).toLocaleString() : "this migration"}.` : "An AI summary of the selected migration errors."}
      </Typography>
      <Paper sx={{ p: { xs: 2, sm: 3 }, minHeight: 180 }}>
        {loading ? <Stack spacing={2} sx={{ alignItems: "center", py: 5 }}><CircularProgress /><Typography color="text.secondary">Reviewing migration errors…</Typography></Stack> : error ? (
          <Stack spacing={2}><Alert severity="error">{error}</Alert><Button startIcon={<RefreshRounded />} onClick={explain} sx={{ alignSelf: "flex-start" }}>Try again</Button></Stack>
        ) : <>
          <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 2 }}><AutoAwesomeRounded color="primary" /><Typography variant="h6">What happened and what to try</Typography></Stack>
          <Typography sx={{ whiteSpace: "pre-wrap", lineHeight: 1.8 }}>{summary}</Typography>
        </>}
      </Paper>
    </Box>
  );
}
