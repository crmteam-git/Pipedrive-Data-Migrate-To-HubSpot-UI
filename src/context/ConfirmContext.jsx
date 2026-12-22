"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from "@mui/material";

const ConfirmContext = createContext(null);

/**
 * Common confirm modal for the whole app (replaces window.confirm).
 * Usage: const confirm = useConfirm();
 *        if (!(await confirm({ title, message, confirmText, danger }))) return;
 */
export function ConfirmProvider({ children }) {
  const [opts, setOpts] = useState(null);
  const resolver = useRef(null);

  const confirm = useCallback((options) => {
    const o = typeof options === "string" ? { message: options } : options;
    setOpts({ title: "Are you sure?", confirmText: "Confirm", cancelText: "Cancel", danger: false, ...o });
    return new Promise((resolve) => { resolver.current = resolve; });
  }, []);

  const close = (result) => {
    resolver.current?.(result);
    resolver.current = null;
    setOpts(null);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Dialog open={!!opts} onClose={() => close(false)} maxWidth="xs" fullWidth>
        {opts && (
          <>
            <DialogTitle>{opts.title}</DialogTitle>
            <DialogContent>
              <DialogContentText>{opts.message}</DialogContentText>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
              <Button onClick={() => close(false)} color="inherit">{opts.cancelText}</Button>
              <Button onClick={() => close(true)} variant="contained" color={opts.danger ? "error" : "primary"} autoFocus>
                {opts.confirmText}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error("useConfirm must be used inside ConfirmProvider");
  return ctx;
}
