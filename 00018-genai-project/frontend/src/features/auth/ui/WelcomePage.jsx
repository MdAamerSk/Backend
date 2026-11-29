import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth.js";
import AuthLayout from "./AuthLayout.jsx";

export default function WelcomePage() {
  const navigate = useNavigate();
  const { accessToken, loadCurrentUser, signOut, user } = useAuth();
  const [profile, setProfile] = useState(user);

  useEffect(() => {
    let active = true;
    loadCurrentUser().then((currentUser) => {
      if (active && currentUser) setProfile(currentUser);
    });
    return () => {
      active = false;
    };
  }, [loadCurrentUser]);

  if (!accessToken) return <Navigate to="/login" replace />;

  async function logout() {
    await signOut();
    navigate("/login", { replace: true });
  }

  return (
    <AuthLayout footerText="Your account is ready. More conversations are on their way.">
      <div className="text-center">
        <p className="theme-copy text-xs font-semibold uppercase tracking-[0.12em]">
          Signed in
        </p>
        <h1 className="theme-heading mt-3 text-2xl font-semibold tracking-tight">
          Welcome, {profile?.name ?? "there"}
        </h1>
        <p className="theme-copy mt-2 text-sm">{profile?.email ?? user?.email}</p>
        <p className="theme-body-copy mt-6 text-sm leading-6">
          Samvaad account authentication is set up. Your AI conversations will live here soon.
        </p>
        <button
          type="button"
          onClick={logout}
          className="theme-secondary-button theme-focus mt-8 h-11 w-full rounded-lg border px-4 text-sm font-medium transition"
        >
          Sign out
        </button>
      </div>
    </AuthLayout>
  );
}
