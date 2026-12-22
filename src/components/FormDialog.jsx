"use client";

import { useEffect, useState } from "react";
import {
  Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField,
} from "@mui/material";
import { useToast } from "@/context/ToastContext";

/**
 * Reusable create/edit form in a dialog.
 * fields: [{ name, label, type?, required?, options?: [{value,label}] }]
 * onSubmit(values) should return a promise; success and thrown errors are shown as toasts.
 */
export default function FormDialog({ open, title, fields, initialValues, onClose, onSubmit, submitLabel = "Save", successMessage = "Saved successfully" }) {
  const empty = () => Object.fromEntries(fields.map((f) => [f.name, f.options?.[0]?.value ?? ""]));
  const [values, setValues] = useState(empty);
  const toast = useToast();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setValues({ ...empty(), ...(initialValues || {}) });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialValues]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSubmit(values);
      toast.success(successMessage);
      onClose();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <form onSubmit={handleSubmit}>
        <DialogTitle>{title}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {fields.map((f) => (
              <TextField
                key={f.name}
                name={f.name}
                label={f.label}
                type={f.type || "text"}
                required={f.required}
                select={!!f.options}
                value={values[f.name] ?? ""}
                onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
              >
                {f.options?.map((o) => (
                  <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
                ))}
              </TextField>
            ))}
          </Stack>
        </DialogContent>












        
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} color="inherit">Cancel</Button>
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? "Saving..." : submitLabel}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
