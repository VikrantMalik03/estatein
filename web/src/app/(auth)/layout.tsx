import { Building2 } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-brand-50 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
            <Building2 className="h-6 w-6" />
          </span>
          <h1 className="mt-3 text-xl font-semibold text-slate-900">Estatein</h1>
          <p className="text-sm text-slate-500">Real Estate Lead Intelligence</p>
        </div>
        {children}
      </div>
    </div>
  );
}
