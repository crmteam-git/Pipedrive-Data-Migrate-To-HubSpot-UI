"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { Alert, AlertTitle, Slide, Snackbar } from "@mui/material";

const ToastContext = createContext(null);

const TITLES = { success: "Success", error: "Error", warning: "Warning", info: "Info" };
const DURATION = { success: 3000, info: 3500, warning: 5000, error: 6000 };

// One toast at a time; a new one replaces the current one.
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);

  const show = useCallback((severity, message) => {
    setToast({ severity, message, key: Date.now() });
  }, []);

  const toastApi = useMemo(
    () => ({
      success: (m) => show("success", m),
      error: (m) => show("error", m),
      warning: (m) => show("warning", m),
      info: (m) => show("info", m),
    }),
    [show]
  );

  const close = (_, reason) => {
    if (reason !== "clickaway") setToast(null);
  };

  return (
    <ToastContext.Provider value={toastApi}>
      {children}
      <Snackbar
        key={toast?.key}
        open={!!toast}
        autoHideDuration={toast ? DURATION[toast.severity] : null}
        onClose={close}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        slots={{ transition: Slide }}
        slotProps={{ transition: { direction: "left" } }}
      >
        {toast ? (
          <Alert
            severity={toast.severity}
            variant="standard"
            onClose={close}
            sx={{ minWidth: 300, maxWidth: 420, bgcolor: "#fff", boxShadow: "0 8px 24px rgba(56,189,248,0.14)", border: "1px solid #eef7fd" }}
          >
            <AlertTitle sx={{ fontWeight: 600 }}>{TITLES[toast.severity]}</AlertTitle>
            {toast.message}
          </Alert>
        ) : undefined}
      </Snackbar>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
