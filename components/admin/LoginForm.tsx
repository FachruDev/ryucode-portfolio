"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth/client";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    const { error: failure } = await authClient.signIn.email({
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
    });
    setPending(false);
    if (failure) {
      // Wrong email and wrong password share one message, so the form never reveals which emails
      // exist. A server or configuration fault gets its own message: it is not the owner's typo.
      if (failure.status === 429) setError("Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.");
      else if (failure.status === 401 || failure.status === 400) setError("Email atau kata sandi salah.");
      else setError(`Server menolak permintaan masuk (kode ${failure.status || "jaringan"}). Ini bukan soal kata sandi; periksa log server.`);
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <h1 className="cms-title">Masuk.</h1>
      <p className="cms-hint">Hanya untuk pemilik situs.</p>
      <div className="cms-field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required />
      </div>
      <div className="cms-field">
        <label htmlFor="password">Kata sandi</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      {error && (
        <p className="cms-status" data-ok="false" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="cms-btn primary" disabled={pending}>
        {pending ? "Memeriksa..." : "Masuk ke CMS"}
      </button>
    </form>
  );
}
