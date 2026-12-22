"use client";

import { useState } from "react";
import { Box, Button, Chip, CircularProgress, Divider, Paper, Stack, Typography } from "@mui/material";
import { CheckCircleRounded, LinkRounded } from "@mui/icons-material";
import { getConnectUrl, disconnect } from "@/services/integrationService";
import { errorMessage } from "@/services/api";
import { useToast } from "@/context/ToastContext";
import { useConfirm } from "@/context/ConfirmContext";
import BrandLogo from "@/components/BrandLogo";

/**
 * Connect / connected card for one CRM.
 * details: [{ label, value }] shown once connected.
 */
export default function ConnectionCard({ provider, name, logo, color, loading, connected, details, onChange }) {
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const confirm = useConfirm();

  const handleConnect = async () => {
    setBusy(true);
    try {
      const res = await getConnectUrl(provider);
      window.location.href = res.data.url; // go to the provider's auth page
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleDisconnect = async () => {
    if (!(await confirm({ title: `Disconnect ${name}?`, message: `You will need to connect ${name} again before running a migration.`, confirmText: "Disconnect", danger: true }))) return;
    setBusy(true);
    try {
      await disconnect(provider);
      toast.success(`${name} disconnected`);
      onChange();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Paper sx={{ p: 3, display: "flex", flexDirection: "column", gap: 2 }}>
      <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
        <BrandLogo provider={provider} size={48} />
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h6">{name}</Typography>
          <Typography variant="body2" color="text.secondary">
            {connected ? "Account connected" : `Connect your ${name} account`}
          </Typography>
        </Box>
        {connected && <Chip icon={<CheckCircleRounded />} label="Connected" color="success" size="small" variant="outlined" />}
      </Stack>

      {loading ? (
        <Box sx={{ py: 2, textAlign: "center" }}><CircularProgress size={24} /></Box>
      ) : connected ? (
        <>
          <Divider />
          <Stack spacing={1}>
            {details.map((d) => (
              <Stack key={d.label} direction="row" sx={{ justifyContent: "space-between" }}>
                <Typography variant="body2" color="text.secondary">{d.label}</Typography>
                <Typography variant="body2" fontWeight={600}>{d.value || "—"}</Typography>
              </Stack>
            ))}
          </Stack>
          <Button color="error" variant="outlined" onClick={handleDisconnect} disabled={busy}>Disconnect</Button>
        </>
      ) : (
        <Button variant="contained" startIcon={<LinkRounded />} onClick={handleConnect} disabled={busy}>
          {busy ? "Redirecting..." : `Connect ${name}`}
        </Button>
      )}
    </Paper>
  );
}
