import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  getCurrentUser,
  loginAccount,
  logoutAccount,
  refreshSession as refreshSessionRequest,
  registerAccount,
} from "../api/authApi.js";
import {
  clearError,
  setAnonymous,
  setError,
  setLoading,
  setSession,
} from "../state/authSlice.js";

function getErrorMessage(error) {
  return error.response?.data?.message ?? "Something went wrong. Please try again.";
}

/**
 * Exposes authentication state and operations for UI components.
 * @returns {object} Auth state and async actions.
 */
export function useAuth() {
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.auth);

  const signIn = useCallback(async (credentials) => {
    dispatch(setLoading());
    try {
      const session = await loginAccount(credentials);
      dispatch(setSession(session));
      return true;
    } catch (error) {
      dispatch(setError(getErrorMessage(error)));
      return false;
    }
  }, [dispatch]);

  const signUp = useCallback(async (credentials) => {
    dispatch(setLoading());
    try {
      const session = await registerAccount(credentials);
      dispatch(setSession(session));
      return true;
    } catch (error) {
      dispatch(setError(getErrorMessage(error)));
      return false;
    }
  }, [dispatch]);

  const restoreSession = useCallback(async () => {
    try {
      const session = await refreshSessionRequest();
      dispatch(setSession(session));
      return true;
    } catch {
      dispatch(setAnonymous());
      return false;
    }
  }, [dispatch]);

  const signOut = useCallback(async () => {
    try {
      await logoutAccount();
    } catch (error) {
      dispatch(setError(getErrorMessage(error)));
    } finally {
      dispatch(setAnonymous());
    }
  }, [dispatch]);

  const loadCurrentUser = useCallback(async () => {
    if (!auth.accessToken) return null;
    try {
      const result = await getCurrentUser(auth.accessToken);
      return result.user;
    } catch (error) {
      dispatch(setError(getErrorMessage(error)));
      return null;
    }
  }, [auth.accessToken, dispatch]);

  return {
    ...auth,
    clearError: () => dispatch(clearError()),
    loadCurrentUser,
    restoreSession,
    signIn,
    signOut,
    signUp,
  };
}
