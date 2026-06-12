import { Sidebar } from "@/components/shell/sidebar";
import { Topbar } from "@/components/shell/topbar";
import { Modals } from "@/components/modals";
import { StoreProvider } from "@/lib/store";
import { AuthProvider } from "@/lib/auth-context";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <StoreProvider>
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
