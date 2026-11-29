import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router";
import { useAuth } from "./features/auth/hooks/useAuth.js";
import ProtectedRoute from "./features/auth/ui/ProtectedRoute.jsx";
import SignInPage from "./features/auth/ui/SignInPage.jsx";
import SignUpPage from "./features/auth/ui/SignUpPage.jsx";
import WelcomePage from "./features/auth/ui/WelcomePage.jsx";

function SessionBootstrap({ children }) {
  const { initialized, restoreSession } = useAuth();

  useEffect(() => {
    if (!initialized) restoreSession();
  }, [initialized, restoreSession]);

  if (!initialized) {
    return (
      <main className="theme-page theme-copy flex min-h-screen items-center justify-center text-sm">
        Loading your Samvaad session...
      </main>
    );
  }

  return children;
}

export default function App() {
  return (
    <SessionBootstrap>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<SignInPage />} />
        <Route path="/register" element={<SignUpPage />} />
        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <WelcomePage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </SessionBootstrap>
  );
}
