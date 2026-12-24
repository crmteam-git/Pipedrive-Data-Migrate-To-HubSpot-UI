"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button, Link as MuiLink, Stack, Typography } from "@mui/material";
import AuthLayout from "@/layouts/AuthLayout";
import PasswordField from "@/components/PasswordField";
import { resetPassword } from "@/services/authService";
import { errorMessage } from "@/services/api";
import { useToast } from "@/context/ToastContext";
import { useRouter } from "next/navigation";

export default function ResetPasswordPage() {
  const [token, setToken] = useState("");
  const [form, setForm] = useState({ password: "", confirm: "" });
  const toast = useToast();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("token") || "";
    setToken(t);
    if (!t) toast.warning("This reset link is missing its token. Request a new one.");
  }, [toast]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      toast.warning("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      const res = await resetPassword({ token, password: form.password });
      toast.success(res.data.message);
      router.replace("/");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Reset password" subtitle="Choose a new password for your account">
        <form onSubmit={submit}>
          <Stack spacing={2.5}>
            <PasswordField label="New password" name="password" required value={form.password} onChange={onChange}
              helperText="At least 6 characters" slotProps={{ htmlInput: { minLength: 6 } }} />
            <PasswordField label="Confirm new password" name="confirm" required value={form.confirm} onChange={onChange} />
            <Button type="submit" variant="contained" size="large" disabled={loading || !token}>
              {loading ? "Saving..." : "Reset password"}
            </Button>
          </Stack>
        </form>
      <Typography variant="body2" align="center" sx={{ mt: 3 }}>
        <MuiLink component={Link} href="/forgot-password">Request a new link</MuiLink>
      </Typography>
    </AuthLayout>
  );
}
