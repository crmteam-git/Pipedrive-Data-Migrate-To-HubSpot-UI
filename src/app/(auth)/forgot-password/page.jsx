"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, Link as MuiLink, Stack, TextField, Typography } from "@mui/material";
import AuthLayout from "@/layouts/AuthLayout";
import { forgotPassword } from "@/services/authService";
import { errorMessage } from "@/services/api";
import { useToast } from "@/context/ToastContext";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const toast = useToast();
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await forgotPassword({ email });
      toast.success(res.data.message);
      setEmail("");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Forgot password" subtitle="Enter your email and we'll send you a reset link">
      <form onSubmit={submit}>
        <Stack spacing={2.5}>
          <TextField label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <Button type="submit" variant="contained" size="large" disabled={loading}>
            {loading ? "Sending..." : "Send reset link"}
          </Button>
        </Stack>
      </form>
      <Typography variant="body2" align="center" sx={{ mt: 3 }}>
        <MuiLink component={Link} href="/">Back to log in</MuiLink>
      </Typography>
    </AuthLayout>
  );
}
