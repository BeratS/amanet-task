"use client";

import { getAuth, onAuthStateChanged } from "firebase/auth";
import { useEffect, useState } from "react";
import { getFirebaseApp } from "@/lib/firebase-client";
import { Dashboard } from "./dashboard";

export function AuthenticatedDashboard() {
  const [accountId, setAccountId] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    try {
      return onAuthStateChanged(getAuth(getFirebaseApp()), (user) => {
        setAccountId(user && !user.isAnonymous ? user.uid : null);
      }, () => setAccountId(null));
    } catch {
      queueMicrotask(() => setAccountId(null));
    }
  }, []);

  if (accountId !== undefined) {
    return <Dashboard key={accountId ?? "guest"} signedIn={accountId !== null} />;
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#f7f8f6] px-4">
      <p role="status" className="text-sm text-slate-600">
        Checking your sign-in…
      </p>
    </main>
  );
}
