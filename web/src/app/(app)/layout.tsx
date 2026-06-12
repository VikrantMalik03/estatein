import { Sidebar } from "@/components/shell/sidebar";
import { Topbar } from "@/components/shell/topbar";
import { Modals } from "@/components/modals";
import { StoreProvider } from "@/lib/store";
import { AuthProvider, type AuthUser } from "@/lib/auth-context";
import { isSupabaseConfigured } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";
import { getUserContext, loadAll } from "@/lib/supabase/server-queries";
import type { Snapshot } from "@/lib/map";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  // In backend mode, load the org snapshot + identity on the server (reliable
  // auth via cookies) and hand them to the client providers as initial data.
  let initial: Snapshot | undefined;
  let user: AuthUser | undefined;

  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const ctx = await getUserContext(supabase);
    if (ctx) {
      user = { name: ctx.name, email: ctx.email, role: ctx.role };
      initial = await loadAll(supabase);
    }
  }

  return (
    <AuthProvider user={user}>
      <StoreProvider initial={initial}>
        <div className="min-h-screen">
          <Sidebar />
          <div className="lg:pl-64">
            <Topbar />
            <main className="mx-auto max-w-7xl px-4 py-6 lg:px-8 lg:py-8">
              {children}
            </main>
          </div>
          <Modals />
        </div>
      </StoreProvider>
    </AuthProvider>
  );
}
