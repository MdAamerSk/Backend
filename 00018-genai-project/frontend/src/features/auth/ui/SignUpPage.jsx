import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth.js";
import AuthLayout from "./AuthLayout.jsx";
import FormField from "./FormField.jsx";

export default function SignUpPage() {
  const navigate = useNavigate();
  const { accessToken, clearError, error, loading, signUp } = useAuth();
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [passwordError, setPasswordError] = useState("");

  if (accessToken) return <Navigate to="/app" replace />;

  function updateField(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
    if (error) clearError();
    if (event.target.name === "password") setPasswordError("");
  }

  async function submit(event) {
    event.preventDefault();
    if (values.password.length < 8 || !/[A-Za-z]/.test(values.password) || !/[0-9]/.test(values.password)) {
      setPasswordError("Use at least 8 characters, including a letter and a number.");
      return;
    }
    if (await signUp(values)) navigate("/app", { replace: true });
  }

  return (
    <AuthLayout>
      <div className="mb-7">
        <h1 className="theme-heading text-2xl font-semibold tracking-tight">Create your account</h1>
        <p className="theme-copy mt-2 text-sm leading-6">
          One space for every conversation.
        </p>
      </div>
      <form className="space-y-5" onSubmit={submit}>
        <FormField
          label="Full name"
          name="name"
          autoComplete="name"
          placeholder="Sam Rivera"
          value={values.name}
          onChange={updateField}
        />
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
          autoComplete="new-password"
          placeholder="At least 8 characters"
          value={values.password}
          onChange={updateField}
          error={passwordError}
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
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>
      <p className="theme-copy mt-7 text-center text-sm">
        Already have an account?{" "}
        <Link to="/login" className="theme-accent-link font-medium hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
