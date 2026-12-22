"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Box, CircularProgress } from "@mui/material";
import { useAuth } from "@/context/AuthContext";

const Loader = () => (
  <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
    <CircularProgress />
  </Box>
);

// requireAuth: only logged-in users (else -> login).
// !requireAuth: login/signup pages (logged-in users -> dashboard).
export default function AuthGuard({ requireAuth, children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const allowed = requireAuth ? !!user : !user;

  useEffect(() => {
    if (!loading && !allowed) router.replace(requireAuth ? "/" : "/dashboard");
  }, [loading, allowed, requireAuth, router]);

  return loading || !allowed ? <Loader /> : children;
}
