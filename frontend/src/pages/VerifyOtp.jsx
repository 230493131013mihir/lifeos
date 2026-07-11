import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { authApi } from "../api/authApi.js";
import { setCredentials } from "../store/slices/authSlice.js";

export default function VerifyOtp() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const email = state?.email;

  if (!email) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted text-sm">
          Missing email context. <a href="/register" className="text-amber">Register again</a>.
        </p>
      </div>
    );
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await authApi.verifyOtp({ email, otp });
      dispatch(setCredentials(data));
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Verification failed");
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    setInfo("");
    try {
      await authApi.resendOtp({ email });
      setInfo("A new code has been sent.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not resend code");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="card w-full max-w-sm">
        <h1 className="font-display font-semibold text-lg mb-1">Verify your email</h1>
        <p className="text-xs text-muted font-mono mb-6">code sent to {email}</p>

        <form onSubmit={onSubmit} className="flex flex-col gap-3">
          <input
            className="input text-center tracking-[0.5em] font-mono text-lg"
            placeholder="——————"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
          />
          {error && <p className="text-xs text-red-400">{error}</p>}
          {info && <p className="text-xs text-teal">{info}</p>}

          <button type="submit" disabled={loading || otp.length !== 6} className="btn-primary mt-1">
            {loading ? "Verifying…" : "Verify"}
          </button>
        </form>

        <button onClick={resend} className="text-xs text-muted hover:text-amber mt-4 block mx-auto">
          Resend code
        </button>
      </div>
    </div>
  );
}
