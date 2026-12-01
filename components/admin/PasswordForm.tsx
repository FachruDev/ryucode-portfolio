"use client";

import { useRef, useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth/client";

const MIN = 12;

type Status = { ok: boolean; message: string } | null;

/**
 * Changes the owner's password through /api/auth, where the rate limit applies, and signs out
 * every other session so an old device or a leaked cookie stops working.
 */
export function PasswordForm({ email }: { email: string }) {
  const form = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const currentPassword = String(data.get("current") ?? "");
    const newPassword = String(data.get("next") ?? "");
    const confirm = String(data.get("confirm") ?? "");

    if (!currentPassword) return setStatus({ ok: false, message: "Isi kata sandi sekarang." });
    if (newPassword.length < MIN) return setStatus({ ok: false, message: `Kata sandi baru minimal ${MIN} karakter.` });
    if (newPassword === currentPassword) return setStatus({ ok: false, message: "Kata sandi baru harus berbeda dari yang sekarang." });
    if (newPassword !== confirm) return setStatus({ ok: false, message: "Ulangi kata sandi baru dengan persis sama." });

    setPending(true);
    setStatus(null);
    const { error } = await authClient.changePassword({ currentPassword, newPassword, revokeOtherSessions: true });
    setPending(false);

    if (error) {
      const message =
        error.status === 429
          ? "Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi."
          : error.code === "INVALID_PASSWORD"
            ? "Kata sandi sekarang salah."
            : "Kata sandi belum berubah. Coba lagi.";
      return setStatus({ ok: false, message });
    }
    form.current?.reset();
    setStatus({ ok: true, message: "Kata sandi sudah diganti. Perangkat lain yang masih masuk sudah dikeluarkan." });
  }

  return (
    <form ref={form} onSubmit={onSubmit} className="cms-card cms-panel" noValidate style={{ maxWidth: 520 }}>
      <h2 className="cms-legend" style={{ margin: 0 }}>
        Ganti kata sandi
      </h2>
      {/* Lets password managers attach the new password to the right account. */}
      <input type="text" name="username" value={email} autoComplete="username" hidden readOnly />
      <div className="cms-field">
        <label htmlFor="current">Kata sandi sekarang</label>
        <input id="current" name="current" type="password" autoComplete="current-password" required />
      </div>
      <div className="cms-field">
        <label htmlFor="next">Kata sandi baru</label>
        <input id="next" name="next" type="password" autoComplete="new-password" minLength={MIN} maxLength={128} required aria-describedby="next-hint" />
        <p id="next-hint" className="cms-hint">
          Minimal {MIN} karakter. Kalimat pendek yang mudah Anda ingat lebih kuat daripada kata acak yang pendek.
        </p>
      </div>
      <div className="cms-field">
        <label htmlFor="confirm">Ulangi kata sandi baru</label>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" required />
      </div>
      {status && (
        <p className="cms-status" data-ok={status.ok ? "true" : "false"} role={status.ok ? "status" : "alert"}>
          {status.message}
        </p>
      )}
      <div className="cms-actions">
        <button type="submit" className="cms-btn primary" disabled={pending}>
          {pending ? "Menyimpan..." : "Ganti kata sandi"}
        </button>
      </div>
    </form>
  );
}
