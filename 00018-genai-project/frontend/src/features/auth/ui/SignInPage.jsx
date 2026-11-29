import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth.js";
import AuthLayout from "./AuthLayout.jsx";
import FormField from "./FormField.jsx";

export default function SignInPage() {
  const navigate = useNavigate();
  const { accessToken, clearError, error, loading, signIn } = useAuth();
  const [values, setValues] = useState({ email: "", password: "" });

  if (accessToken) return <Navigate to="/app" replace />;

  function updateField(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
    if (error) clearError();
  }

  async function submit(event) {
    event.preventDefault();
    if (await signIn(values)) navigate("/app", { replace: true });
  }

  return (
    <AuthLayout>
      <div className="mb-7">
        <h1 className="theme-heading text-2xl font-semibold tracking-tight">Welcome back</h1>
        <p className="theme-copy mt-2 text-sm leading-6">
          Sign in to continue to your Samvaad account.
        </p>
      </div>
      <form className="space-y-5" onSubmit={submit}>
        <FormField
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          value={values.email}
          onChange={updateField}
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={values.password}
          onChange={updateField}
        />
        {error && (
          <p role="alert" className="theme-error rounded-lg px-3 py-2 text-sm">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="theme-primary-button theme-focus h-11 w-full rounded-lg px-4 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
      <p className="theme-copy mt-7 text-center text-sm">
        New to Samvaad?{" "}
        <Link to="/register" className="theme-accent-link font-medium hover:underline">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
