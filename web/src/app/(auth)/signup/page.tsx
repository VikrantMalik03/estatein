"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, Loader2, MailCheck } from "lucide-react";
import { Card, Field, Input, Button } from "@/components/ui";
import { isSupabaseConfigured } from "@/lib/config";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [orgName, setOrgName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirm, setConfirm] = useState(false);

  if (!isSupabaseConfigured) {
    return (
      <Card className="p-6 text-center">
        <AlertTriangle className="mx-auto h-8 w-8 text-amber-500" />
        <h2 className="mt-3 text-lg font-semibold text-slate-900">Backend not configured</h2>
        <p className="mt-1 text-sm text-slate-500">
          Add your Supabase keys to <code className="rounded bg-slate-100 px-1">.env.local</code> first.
        </p>
        <Link href="/" className="mt-4 inline-block"><Button>Continue to demo</Button></Link>
      </Card>
    );
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, org_name: orgName } },
    });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    // If email confirmation is on, there's no active session yet.
    if (data.session) {
      router.push("/");
      router.refresh();
    } else {
      setConfirm(true);
    }
  };

  if (confirm) {
    return (
      <Card className="p-6 text-center">
        <MailCheck className="mx-auto h-8 w-8 text-emerald-500" />
        <h2 className="mt-3 text-lg font-semibold text-slate-900">Check your inbox</h2>
        <p className="mt-1 text-sm text-slate-500">
          We sent a confirmation link to <span className="font-medium">{email}</span>. Confirm it,
          then sign in.
        </p>
        <Link href="/login" className="mt-4 inline-block"><Button>Go to sign in</Button></Link>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold text-slate-900">Create your account</h2>
      <p className="mb-5 text-sm text-slate-500">Set up your brokerage workspace.</p>

      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Your name">
          <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="e.g. Neha Gupta" required />
        </Field>
        <Field label="Brokerage / company name">
          <Input value={orgName} onChange={(e) => setOrgName(e.target.value)} placeholder="e.g. Estatein Realty" required />
        </Field>
        <Field label="Email">
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.in" required />
        </Field>
        <Field label="Password">
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" minLength={6} required />
        </Field>
        <Button type="submit" disabled={loading} className="w-full justify-center">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Create account
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-brand-600 hover:text-brand-700">
          Sign in
        </Link>
      </p>
    </Card>
  );
}
