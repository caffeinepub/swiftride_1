import { useInternetIdentity } from "./useInternetIdentity";

export function useAuth() {
  const { identity, login, clear, loginStatus, isInitializing, isLoggingIn } =
    useInternetIdentity();

  const isAuthenticated = !!identity;
  const principal = identity?.getPrincipal().toString() ?? null;

  return {
    isAuthenticated,
    login,
    logout: clear,
    principal,
    loginStatus,
    isInitializing,
    isLoggingIn,
  };
}
