"use client";

import { createContext, useContext, type ReactNode } from "react";

export type AuthUser = { name: string; email: string; role: string };

// Fallback identity used in demo mode (no Supabase configured / not signed in).
const DEMO_USER: AuthUser = { name: "Neha Gupta", email: "neha@estatein.in", role: "Super Admin" };

const AuthContext = createContext<AuthUser>(DEMO_USER);

/** The signed-in user is resolved on the server and passed in as a prop. */
export function AuthProvider({ user, children }: { user?: AuthUser | null; children: ReactNode }) {
  return <AuthContext.Provider value={user ?? DEMO_USER}>{children}</AuthContext.Provider>;
}

export function useAuthUser() {
  return useContext(AuthContext);
}
