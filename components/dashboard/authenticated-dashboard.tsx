"use client";

import { getAuth, onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getFirebaseApp } from "@/lib/firebase-client";
import { Dashboard } from "./dashboard";

export function AuthenticatedDashboard() {
  const router = useRouter();
  const [accountId, setAccountId] = useState<string | null>(null);

  useEffect(() => {
    function redirectToLogin() {
      setAccountId(null);
      router.replace("/login");
    }

    try {
      return onAuthStateChanged(getAuth(getFirebaseApp()), (user) => {
        if (user && !user.isAnonymous) {
          setAccountId(user.uid);
        } else {
          redirectToLogin();
        }
      }, redirectToLogin);
    } catch {
      redirectToLogin();
    }
  }, [router]);

  if (accountId) return <Dashboard key={accountId} />;

  return (
    <main className="grid min-h-screen place-items-center bg-[#f7f8f6] px-4">
      <p role="status" className="text-sm text-slate-600">
        Checking your sign-in…
      </p>
    </main>
  );
}
