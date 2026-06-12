"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { isSupabaseConfigured } from "@/lib/config";
import { createClient } from "@/lib/supabase/client";

export type AuthUser = {
  name: string;
  email: string;
  role: string;
};

// Fallback identity used in demo mode (no Supabase configured).
const DEMO_USER: AuthUser = {
  name: "Neha Gupta",
  email: "neha@estatein.in",
  role: "Super Admin",
};

const AuthContext = createContext<AuthUser>(DEMO_USER);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser>(DEMO_USER);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const supabase = createClient();

    const load = async () => {
      const {
        data: { user: u },
      } = await supabase.auth.getUser();
      if (!u) return;
      // Pull display fields from the profile row (falls back to auth metadata).
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, email, role")
        .eq("id", u.id)
        .single();
      setUser({
        name: profile?.full_name || u.email?.split("@")[0] || "User",
        email: profile?.email || u.email || "",
        role: profile?.role
          ? profile.role.replace("_", " ").replace(/\b\w/g, (c: string) => c.toUpperCase())
          : "Employee",
      });
    };
    load();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => load());
    return () => subscription.unsubscribe();
  }, []);

  return <AuthContext.Provider value={user}>{children}</AuthContext.Provider>;
}

export function useAuthUser() {
  return useContext(AuthContext);
}
