"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Box, Chip, Typography } from "@mui/material";
import DataTable from "@/components/DataTable";
import ProviderChip from "@/components/ProviderChip";
import { getConnections } from "@/services/activityService";
import ConnectionCard from "@/components/ConnectionCard";
import { cancelTakeover, confirmTakeover, getStatus } from "@/services/integrationService";
import { useToast } from "@/context/ToastContext";
import { useConfirm } from "@/context/ConfirmContext";
import { errorMessage } from "@/services/api";

const providers = {
  hubspot: { name: "HubSpot", logo: "H", color: "#ff7a59" },
  pipedrive: { name: "Pipedrive", logo: "P", color: "#383838" },
};

const detailsFor = {
  hubspot: (a) => [
    { label: "Portal ID", value: a.portalId },
    { label: "Hub domain", value: a.accountName },
    { label: "Connected user", value: a.hubspotUserEmail },
    { label: "Connected on", value: new Date(a.updatedAt).toLocaleString() },
  ],
  pipedrive: (a) => [
    { label: "Company ID", value: a.companyId },
    { label: "Company", value: a.companyName },
    { label: "Domain", value: a.companyDomain },
    { label: "Connected user", value: a.pipedriveUserName ? `${a.pipedriveUserName} (${a.pipedriveUserEmail})` : a.pipedriveUserEmail },
    { label: "Connected on", value: new Date(a.updatedAt).toLocaleString() },
  ],
};

const connectionColumns = [
  { field: "provider", label: "CRM", render: (r) => <ProviderChip provider={r.provider} /> },
  { field: "accountId", label: "Portal / Company ID" },
  { field: "accountName", label: "Account" },
  { field: "accountUser", label: "Authorized by" },
  {
    field: "status",
    label: "Status",
    render: (r) => (
      <Chip size="small" variant="outlined" label={r.status === "active" ? "Connected" : "Disconnected"} color={r.status === "active" ? "success" : "default"} />
    ),
  },
  { field: "connectedAt", label: "First connected", render: (r) => new Date(r.connectedAt).toLocaleString() },
  { field: "updatedAt", label: "Last change", render: (r) => new Date(r.updatedAt).toLocaleString() },
];

export default function DashboardPage() {
  const router = useRouter();
  const [state, setState] = useState({ hubspot: { loading: true }, pipedrive: { loading: true } });
  const toast = useToast();
  const confirm = useConfirm();
  const [connections, setConnections] = useState({ rows: [], loading: true });

  const loadConnections = useCallback(async () => {
    try {
      const res = await getConnections();
      setConnections({ rows: res.data.data, loading: false });
    } catch {
      setConnections({ rows: [], loading: false });
    }
  }, []);

  const load = useCallback(async (provider) => {
    try {
      const res = await getStatus(provider);
      setState((s) => ({ ...s, [provider]: { loading: false, ...res.data } }));
    } catch {
      setState((s) => ({ ...s, [provider]: { loading: false, connected: false } }));
      toast.warning(`Could not load ${providers[provider].name} connection status`);
    }
  }, [toast]);

  useEffect(() => {
    // Result of the OAuth redirect back from HubSpot / Pipedrive
    const params = new URLSearchParams(window.location.search);
    const takeoverProvider = params.get("takeover");
    const pendingId = params.get("pending");
    if (takeoverProvider && pendingId && providers[takeoverProvider]) {
      const providerName = providers[takeoverProvider].name;
      const selected = params.get("selected") || "the selected account";
      const current = params.get("current") || "the currently connected account";
      const owner = params.get("owner") || "another user";
      router.replace("/dashboard");
      (async () => {
        const approved = await confirm({
          title: `Take over ${providerName}?`,
          message: `${selected} is selected in ${providerName}. ${current} is currently connected by ${owner}. Confirming replaces that connection with the selected account and disconnects it from ${owner}.`,
          confirmText: "Take over",
          cancelText: "Cancel",
          danger: true,
        });
        try {
          if (approved) {
            await confirmTakeover(takeoverProvider, pendingId);
            toast.success(`${providerName} account connected successfully`);
          } else {
            await cancelTakeover(takeoverProvider, pendingId);
            toast.info(`${providerName} connection was cancelled`);
          }
          await load(takeoverProvider);
          await loadConnections();
        } catch (err) {
          toast.error(errorMessage(err));
        }
      })();
    } else if (params.get("connected")) {
      toast.success(`${providers[params.get("connected")]?.name} account connected successfully`);
    } else if (params.get("error")) {
      toast.error(`${providers[params.get("error")]?.name} connection failed: ${params.get("message") || "unknown error"}`);
    }
    if (params.toString()) router.replace("/dashboard");

    Object.keys(providers).forEach(load);
    loadConnections();
  }, [confirm, load, loadConnections, router, toast]);

  return (
    <Box>
      <Typography variant="h5">Dashboard</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>Connect both accounts to migrate from HubSpot to Pipedrive</Typography>

      <Box sx={{ display: "grid", gap: 3, gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" } }}>
        {Object.entries(providers).map(([key, p]) => (
          <ConnectionCard
            key={key}
            provider={key}
            {...p}
            loading={state[key].loading}
            connected={state[key].connected}
            details={state[key].account ? detailsFor[key](state[key].account) : []}
            onChange={() => { load(key); loadConnections(); }}
          />
        ))}
      </Box>

      <Box sx={{ mt: 3 }}>
        <DataTable
          title="Connected accounts"
          columns={connectionColumns}
          rows={connections.rows}
          loading={connections.loading}
          emptyText="No accounts connected yet."
        />
      </Box> 
    </Box>
  );
}
