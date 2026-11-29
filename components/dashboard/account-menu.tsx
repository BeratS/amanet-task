"use client";

import { getAuth, onAuthStateChanged, signOut, updateProfile, type User } from "firebase/auth";
import { doc, getDocFromServer, getFirestore, setDoc } from "firebase/firestore";
import { getFirebaseApp } from "@/lib/firebase-client";
import { Dialog } from "@base-ui/react/dialog";
import { Toast } from "@base-ui/react/toast";
import {
  ChevronDown,
  CircleHelp,
  LogOut,
  Settings,
  UserRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const emptyContactDetails = { company: "", phone: "", location: "", address: "" };

const contactFields = [
  { name: "company", label: "Company", type: "text", autoComplete: "organization", maxLength: 120 },
  { name: "phone", label: "Contact phone", type: "tel", autoComplete: "tel", maxLength: 40 },
  { name: "location", label: "Location (city or region)", type: "text", autoComplete: "address-level2", maxLength: 120 },
  { name: "address", label: "Street address", type: "text", autoComplete: "street-address", maxLength: 240 },
] as const;

function contactDocument(uid: string) {
  return doc(getFirestore(getFirebaseApp()), "privateContactDetails", uid);
}

export function AccountMenu() {
  return (
    <Toast.Provider timeout={0}>
      <AccountMenuContent />
    </Toast.Provider>
  );
}

function AccountMenuContent() {
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [settingsName, setSettingsName] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsError, setSettingsError] = useState("");
  const [contactDetails, setContactDetails] = useState(emptyContactDetails);
  const [savedContactDetails, setSavedContactDetails] = useState<typeof emptyContactDetails | null>(null);
  const [contactLoadError, setContactLoadError] = useState(false);
  const router = useRouter();
  const { add, toasts } = Toast.useToastManager();
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const accountButtonRef = useRef<HTMLButtonElement>(null);
  const displayNameRef = useRef<HTMLInputElement>(null);
  const accountId = user?.uid;

  useEffect(() => {
    if (!settingsOpen || !accountId) return;
    let active = true;

    async function loadContactDetails(uid: string) {
      try {
        const snapshot = await getDocFromServer(contactDocument(uid));
        if (!active) return;
        const data = snapshot.data();
        const details = {
          company: typeof data?.company === "string" ? data.company : "",
          phone: typeof data?.phone === "string" ? data.phone : "",
          location: typeof data?.location === "string" ? data.location : "",
          address: typeof data?.address === "string" ? data.address : "",
        };
        setSavedContactDetails(details);
        setContactDetails(details);
      } catch {
        if (active) setContactLoadError(true);
      }
    }

    void loadContactDetails(accountId);
    return () => { active = false; };
  }, [accountId, settingsOpen]);

  useEffect(() => {
    try {
      return onAuthStateChanged(getAuth(getFirebaseApp()), (nextUser) => {
        const account = nextUser?.isAnonymous ? null : nextUser;
        setUser(account);
        setDisplayName(account?.displayName ?? "");
        if (!account) setSettingsOpen(false);
      });
    } catch {
      // Leave signed-out actions available when Firebase is unavailable.
    }
  }, []);

  async function logout() {
    setAccountMenuOpen(false);
    try {
      await signOut(getAuth(getFirebaseApp()));
      router.replace("/login");
    } catch {
      add({ id: "sign-out-error", description: "Could not sign out. Please try again." });
    }
  }

  useEffect(() => {
    if (!accountMenuOpen) return;

    function closeOnEscape(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        setAccountMenuOpen(false);
      }
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [accountMenuOpen]);

  useEffect(() => {
    if (!accountMenuOpen) return;

    function closeOnOutsideClick(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target)
      ) {
        setAccountMenuOpen(false);
      }
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () =>
      document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [accountMenuOpen]);

  return (
    <>
      <div className="relative" ref={accountMenuRef}>
        <button
          type="button"
          ref={accountButtonRef}
          onClick={() => setAccountMenuOpen((open) => !open)}
          className="cursor-pointer inline-flex items-center gap-2 rounded-full p-1.5 pr-2 text-slate-600 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          aria-label="Open account menu"
          aria-haspopup="menu"
          aria-expanded={accountMenuOpen}
        >
          <span className="grid size-9 place-items-center rounded-full bg-emerald-100 text-emerald-900 ring-1 ring-emerald-800/10">
            <UserRound size={17} />
          </span>
          <ChevronDown
            size={15}
            className={`transition-transform ${accountMenuOpen ? "rotate-180" : ""}`}
          />
        </button>
        {accountMenuOpen && (
          <div
            role="menu"
            aria-label="Account options"
            className="absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10"
          >
            <div className="border-b border-slate-100 px-3 py-2.5">
              <p className="text-xs font-semibold text-slate-800">{displayName || user?.email || "Guest"}</p>
              <p className="mt-0.5 text-[10px] text-slate-500">
                Amanet Insurance Service
              </p>
            </div>
            {user && (
              <button
                type="button"
                role="menuitem"
                className="cursor-pointer flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                onClick={() => {
                  setSettingsName(displayName);
                  setSettingsError("");
                  setSavedContactDetails(null);
                  setContactDetails(emptyContactDetails);
                  setContactLoadError(false);
                  setSettingsOpen(true);
                  setAccountMenuOpen(false);
                }}
              >
                <Settings size={15} className="text-slate-500" />
                User settings
              </button>
            )}
            <Link
              href="/help"
              role="menuitem"
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-medium text-slate-700 transition hover:bg-slate-50"
              onClick={() => setAccountMenuOpen(false)}
            >
              <CircleHelp size={15} className="text-slate-500" />
              Help Center
            </Link>
            {user ? (
              <button
                type="button"
                role="menuitem"
                className="cursor-pointer flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-medium text-rose-700 transition hover:bg-rose-50"
                onClick={() => void logout()}
              >
                <LogOut size={15} />
                Log out
              </button>
            ) : (
              <>
                <Link href="/login" role="menuitem" className="block rounded-lg px-3 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                  Sign in
                </Link>
                <Link href="/signup" role="menuitem" className="block rounded-lg px-3 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                  Create an account
                </Link>
              </>
            )}
          </div>
        )}
      </div>

      <Dialog.Root
        open={settingsOpen}
        onOpenChange={(open) => {
          if (!savingSettings) setSettingsOpen(open);
        }}
      >
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-[60] bg-slate-950/35 backdrop-blur-[2px]" />
          <Dialog.Viewport className="fixed inset-0 z-[61] flex overflow-y-auto p-4">
            <Dialog.Popup
              initialFocus={displayNameRef}
              finalFocus={accountButtonRef}
              className="m-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6"
            >
              <header className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <Dialog.Title className="text-lg font-semibold tracking-tight text-slate-900">
                    User settings
                  </Dialog.Title>
                  <Dialog.Description className="mt-1 text-xs text-slate-500">
                    Update your display name and optional contact details.
                  </Dialog.Description>
                </div>
                <Dialog.Close
                  type="button"
                  aria-label="Close user settings"
                  disabled={savingSettings}
                  className="cursor-pointer grid size-8 shrink-0 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100"
                >
                  <X size={17} aria-hidden="true" />
                </Dialog.Close>
              </header>
              <form
                onSubmit={async (event) => {
                  event.preventDefault();
                  const name = settingsName.trim();
                  if (!user || !name || savingSettings || (!savedContactDetails && !contactLoadError)) return;
                  setSavingSettings(true);
                  setSettingsError("");
                  try {
                    const details = {
                      company: contactDetails.company.trim(),
                      phone: contactDetails.phone.trim(),
                      location: contactDetails.location.trim(),
                      address: contactDetails.address.trim(),
                    };
                    if (savedContactDetails && contactFields.some(({ name }) => details[name] !== savedContactDetails[name])) {
                      await setDoc(contactDocument(user.uid), details);
                      setSavedContactDetails(details);
                    }
                    if (name !== displayName) {
                      await updateProfile(user, { displayName: name });
                      setDisplayName(name);
                    }
                    setSettingsOpen(false);
                  } catch {
                    setSettingsError("Could not save all your settings. Please try again.");
                  } finally {
                    setSavingSettings(false);
                  }
                }}
              >
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Display name
                  </span>
                  <input
                    ref={displayNameRef}
                    value={settingsName}
                    onChange={(event) => setSettingsName(event.target.value)}
                    maxLength={60}
                    readOnly={savingSettings}
                    className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                  />
                </label>
                <fieldset disabled={!savedContactDetails || savingSettings} className="mt-4 space-y-3 disabled:opacity-60">
                  <legend className="text-xs font-semibold text-slate-700">Contact details</legend>
                  {contactFields.map(({ name, label, type, autoComplete, maxLength }) => (
                    <label key={name} className="block">
                      <span className="mb-1.5 block text-xs font-medium text-slate-700">{label}</span>
                      <input
                        type={type}
                        autoComplete={autoComplete}
                        maxLength={maxLength}
                        value={contactDetails[name]}
                        onChange={(event) => {
                          const value = event.target.value;
                          setContactDetails((current) => ({ ...current, [name]: value }));
                        }}
                        className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                      />
                    </label>
                  ))}
                </fieldset>
                {!savedContactDetails && (
                  <p role="status" className="mt-2 text-xs text-slate-600">
                    {contactLoadError
                      ? "Could not load contact details. Reopen settings to try again."
                      : "Loading contact details…"}
                  </p>
                )}
                {settingsError && (
                  <p role="alert" className="mt-3 text-xs text-rose-700">{settingsError}</p>
                )}
                <div className="mt-6 flex justify-end gap-2">
                  <Dialog.Close
                    type="button"
                    disabled={savingSettings}
                    className="cursor-pointer rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                  >
                    Cancel
                  </Dialog.Close>
                  <button
                    type="submit"
                    disabled={savingSettings || !settingsName.trim() || (!savedContactDetails && !contactLoadError)}
                    className="cursor-pointer rounded-lg bg-emerald-800 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Save changes
                  </button>
                </div>
              </form>
            </Dialog.Popup>
          </Dialog.Viewport>
        </Dialog.Portal>
      </Dialog.Root>

      <Toast.Portal>
        <Toast.Viewport className="fixed bottom-5 left-5 z-[70] max-w-[calc(100vw-2.5rem)] sm:max-w-sm">
          {toasts.map((toast) => (
            <Toast.Root
              key={toast.id}
              toast={toast}
              swipeDirection={["down", "left"]}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-xl"
            >
              <Toast.Content className="flex items-start gap-3">
                <CircleHelp size={17} aria-hidden="true" className="mt-0.5 shrink-0 text-slate-500" />
                <Toast.Description className="flex-1 text-xs leading-5 text-slate-700" />
                <Toast.Close
                  aria-label="Dismiss account notice"
                  className="cursor-pointer grid size-6 shrink-0 place-items-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X size={14} aria-hidden="true" />
                </Toast.Close>
              </Toast.Content>
            </Toast.Root>
          ))}
        </Toast.Viewport>
      </Toast.Portal>
    </>
  );
}
