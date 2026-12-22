"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Link as MuiLink, Stack, TextField, Typography } from "@mui/material";
import PasswordField from "@/components/PasswordField";
import AuthLayout from "@/layouts/AuthLayout";
import { useAuth } from "@/context/AuthContext";
import { errorMessage } from "@/services/api";
import { useToast } from "@/context/ToastContext";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const toast = useToast();
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form);
      toast.success("Logged in successfully");
      router.replace("/dashboard");
    } catch (err) {
      toast.error(errorMessage(err));
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to continue your migration">
      <form onSubmit={submit}>
        <Stack spacing={2}>
          <TextField label="Email" name="email" type="email" required value={form.email} onChange={onChange} />
          <PasswordField label="Password" name="password" required value={form.password} onChange={onChange} />
          <MuiLink component={Link} href="/forgot-password" variant="body2" sx={{ alignSelf: "flex-end", mt: "-4px !important" }}>
            Forgot password?
          </MuiLink>
          <Button type="submit" variant="contained" size="large" disabled={loading}>
            {loading ? "Logging in..." : "Log in"}
          </Button>
        </Stack>
      </form>
      <Typography variant="body2" align="center" sx={{ mt: 3 }}>
        Don&apos;t have an account? <MuiLink component={Link} href="/signup">Sign up</MuiLink>
      </Typography>
    </AuthLayout>
  );
}
