"use client";

import { useEffect, useState } from "react";
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField } from "@mui/material";
import { useAuth } from "@/context/AuthContext";
import { updateProfile } from "@/services/authService";
import { errorMessage } from "@/services/api";
import { useToast } from "@/context/ToastContext";

export default function ProfileDialog({ open, onClose }) {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ firstName: "", lastName: "" });
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    if (open && user) {
      const [firstName = "", ...lastNameParts] = (user.name || "").trim().split(/\s+/);
      setForm({ firstName, lastName: lastNameParts.join(" ") });
    }
  }, [open, user]);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.firstName.trim()) {
      setValidationError("First name is required.");
      return;
    }
    setValidationError("");
    setSaving(true);
    try {
      const res = await updateProfile(form);
      setUser(res.data.user);
      toast.success("Profile updated");
      onClose();
    } catch (err) {
      setValidationError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={() => onClose()} fullWidth maxWidth="xs">
      <form onSubmit={submit}>
        <DialogTitle>Update profile</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {validationError && <Alert severity="error">{validationError}</Alert>}
            <TextField label="First name" required value={form.firstName} onChange={(e) => { setForm({ ...form, firstName: e.target.value }); setValidationError(""); }} />
            <TextField label="Last name (optional)" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
            <TextField label="Email" type="email" value={user?.email || ""} disabled />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button color="inherit" onClick={() => onClose()}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
