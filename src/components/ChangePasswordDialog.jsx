"use client";

import { useEffect, useState } from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack } from "@mui/material";
import PasswordField from "@/components/PasswordField";
import { changePassword } from "@/services/authService";
import { errorMessage } from "@/services/api";
import { useToast } from "@/context/ToastContext";

const empty = { currentPassword: "", newPassword: "", confirm: "" };

export default function ChangePasswordDialog({ open, onClose }) {
  const [form, setForm] = useState(empty);
  const toast = useToast();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(empty);
    }
  }, [open]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirm) return toast.warning("New passwords do not match");
    setSaving(true);
    try {
      await changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      toast.success("Password changed");
      onClose();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={() => onClose()} fullWidth maxWidth="xs">
      <form onSubmit={submit}>
        <DialogTitle>Change password</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <PasswordField label="Current password" name="currentPassword" required value={form.currentPassword} onChange={onChange} />
            <PasswordField label="New password" name="newPassword" required value={form.newPassword} onChange={onChange}
              helperText="At least 6 characters" slotProps={{ htmlInput: { minLength: 6 } }} />
            <PasswordField label="Confirm new password" name="confirm" required value={form.confirm} onChange={onChange} />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button color="inherit" onClick={() => onClose()}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={saving}>{saving ? "Saving..." : "Change password"}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
