"use client";

import { useState, type FormEvent } from "react";
import { LoaderCircleIcon, LockIcon } from "lucide-react";

import type { RegistrationPhase } from "@/hooks/useQueueRegistration";
import { REGISTRATION_MESSAGES } from "@/lib/cust-messages";

const MIN_NAME_LENGTH = 3;

interface QueueFormProps {
  onSubmit: (data: { name: string; phone_number?: string }) => void;
  phase?: RegistrationPhase;
}

const SUBMIT_LABELS: Record<RegistrationPhase, string> = {
  idle: "Daftar Antrean",
  locating: REGISTRATION_MESSAGES.submitLocating,
  submitting: "Mengirim...",
};

export default function QueueForm({ onSubmit, phase = "idle" }: QueueFormProps) {
  const isBusy = phase !== "idle";
  const isLocating = phase === "locating";
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isBusy) return;

    const trimmedName = name.trim();

    if (trimmedName === "") {
      setError("Nama wajib diisi.");
      return;
    }

    if (trimmedName.length < MIN_NAME_LENGTH) {
      setError("Nama minimal 3 karakter.");
      return;
    }

    setError("");
    onSubmit({
      name: name.trim(),
      phone_number: phone.trim() || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col">
      <div className="rounded-3xl border bg-card p-6 shadow-sm">

        <div className="flex flex-col gap-5">
          <div>
            <label htmlFor="name" className="mb-2 block font-bold text-foreground">
              Nama
            </label>
            <input
              id="name"
              value={name}
              disabled={isLocating}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError("");
              }}
              placeholder="Nama kamu"
              className={`h-12 w-full rounded-xl border bg-background px-4 outline-none placeholder:text-foreground/40 ${error ? "border-error" : "border-foreground/30 focus:border-accent"
                }`}
            />
            {error && <p className="mt-2 text-error">{error}</p>}
          </div>

          <div>
            <label htmlFor="phone" className="mb-2 block font-bold text-foreground">
              Nomor telepon{" "}
              <span className="font-normal text-foreground/60">(opsional)</span>
            </label>
            <input
              id="phone"
              type="tel"
              inputMode="tel"
              value={phone}
              disabled={isLocating}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="08×X XXXX XXXX"
              className="h-12 w-full rounded-xl border border-foreground/30 bg-background px-4 outline-none placeholder:text-foreground/40 focus:border-accent"
            />
            <p className="mt-2 text-foreground/70 text-xs">
              Dipakai untuk pengingat giliran. Boleh dikosongkan.
            </p>
          </div>

          <div className="mt-auto pt-6">
            <button
              type="submit"
              disabled={isBusy}
              aria-busy={isBusy}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent font-bold text-white shadow-sm transition-colors hover:bg-accent/90 disabled:opacity-50"
            >
              {isLocating && (
                <LoaderCircleIcon aria-hidden className="size-5 animate-spin" />
              )}
              {SUBMIT_LABELS[phase]}
            </button>
            <p className="mt-3 text-center text-xs text-foreground/70">
              Satu sesi foto sekitar 5 menit.
            </p>
            <p className="mt-3 flex items-start gap-2 text-xs text-foreground/70">
              <LockIcon aria-hidden className="mt-0.5 size-3.5 shrink-0" />
              {REGISTRATION_MESSAGES.privacyNote}
            </p>
          </div>
        </div>
      </div>
    </form>
  );
}
