import { useState } from "react";
import { authApi } from "../api/authApi.js";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await authApi.forgotPassword(email);
    } finally {
      setLoading(false);
      setSent(true);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="card w-full max-w-sm">
        <h1 className="font-display font-semibold text-lg mb-1">Reset your password</h1>
        <p className="text-xs text-muted font-mono mb-6">we'll email you a reset link</p>

        {sent ? (
          <p className="text-sm text-teal">If that email exists, a reset link has been sent.</p>
        ) : (
          <form onSubmit={onSubmit} className="flex flex-col gap-3">
            <input
              className="input"
              placeholder="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? "Sending…" : "Send reset link"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
