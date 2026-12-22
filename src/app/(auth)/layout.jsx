import AuthGuard from "@/components/AuthGuard";

export default function Layout({ children }) {
  return <AuthGuard requireAuth={false}>{children}</AuthGuard>;
}
