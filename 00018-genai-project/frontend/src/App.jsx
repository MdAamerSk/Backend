import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router";
import { useAuth } from "./features/auth/hooks/useAuth.js";
import ProtectedRoute from "./features/auth/ui/ProtectedRoute.jsx";
import SignInPage from "./features/auth/ui/SignInPage.jsx";
import SignUpPage from "./features/auth/ui/SignUpPage.jsx";
import ChatPage from "./features/chat/ui/ChatPage.jsx";

function SessionBootstrap({ children }) {
  const { initialized, restoreSession } = useAuth();

  useEffect(() => {
    if (!initialized) restoreSession();
  }, [initialized, restoreSession]);

  if (!initialized) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FEF8FB] text-[#6E6266] text-sm">
        Loading your Samvaad session...
      </main>
    );
  }

  return children;
}

function RootRedirect() {
  const { accessToken } = useAuth();
  return <Navigate to={accessToken ? "/app" : "/login"} replace />;
}

export default function App() {
  return (
    <SessionBootstrap>
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/login" element={<SignInPage />} />
        <Route path="/register" element={<SignUpPage />} />
        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <ChatPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <ChatPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<RootRedirect />} />
      </Routes>
    </SessionBootstrap>
  );
}
