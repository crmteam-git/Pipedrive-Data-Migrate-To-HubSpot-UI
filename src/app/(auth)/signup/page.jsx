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

export default function SignupPage() {
  const { signup } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "" });
  const toast = useToast();
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signup(form);
      toast.success("Account created, welcome!");
      router.replace("/dashboard");
    } catch (err) {
      toast.error(errorMessage(err));
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create account" subtitle="Start moving your Pipedrive data to HubSpot">
      <form onSubmit={submit}>
        <Stack spacing={2.5}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 2.5, sm: 2 }}>
            <TextField label="First name" name="firstName" autoComplete="given-name" required value={form.firstName} onChange={onChange} />
            <TextField label="Last name (optional)" name="lastName" autoComplete="family-name" value={form.lastName} onChange={onChange} />
          </Stack>
          <TextField label="Email" name="email" type="email" required value={form.email} onChange={onChange} />
          <PasswordField
            label="Password" name="password" required value={form.password} onChange={onChange}
            helperText="At least 6 characters" slotProps={{ htmlInput: { minLength: 6 } }}
          />
          <Button type="submit" variant="contained" size="large" disabled={loading}>
            {loading ? "Creating account..." : "Sign up"}
          </Button>
        </Stack>
      </form>
      <Typography variant="body2" align="center" sx={{ mt: 3 }}>
        Already have an account? <MuiLink component={Link} href="/">Log in</MuiLink>
      </Typography>
    </AuthLayout>
  );
}
