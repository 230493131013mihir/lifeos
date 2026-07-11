import { useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { authApi } from "../api/authApi.js";
import { setCredentials } from "../store/slices/authSlice.js";

export default function Login() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  async function onSubmit(values) {
    setError("");
    setLoading(true);
    try {
      const { data } = await authApi.login(values);
      dispatch(setCredentials(data));
      navigate("/");
    } catch (err) {
      const msg = err.response?.data?.message || "Login failed";
      if (err.response?.data?.code === "NOT_VERIFIED") {
        navigate("/verify-otp", { state: { email: values.email } });
        return;
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="card w-full max-w-sm"
      >
        <div className="flex items-center gap-2 mb-6">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber to-teal flex items-center justify-center font-display font-bold text-bg">
            L
          </div>
          <div>
            <h1 className="font-display font-semibold text-lg">LifeOS AI</h1>
            <p className="text-xs text-muted font-mono">welcome back</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
          <div>
            <input
              className="input"
              placeholder="Email"
              type="email"
              {...register("email", { required: true })}
            />
            {errors.email && <p className="text-xs text-red-400 mt-1">Email is required</p>}
          </div>
          <div>
            <input
              className="input"
              placeholder="Password"
              type="password"
              {...register("password", { required: true })}
            />
            {errors.password && <p className="text-xs text-red-400 mt-1">Password is required</p>}
          </div>

          {error && <p className="text-xs text-red-400">{error}</p>}

          <button type="submit" disabled={loading} className="btn-primary mt-1">
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <div className="flex justify-between mt-4 text-xs text-muted">
          <Link to="/forgot-password" className="hover:text-teal">Forgot password?</Link>
          <Link to="/register" className="hover:text-amber">Create account</Link>
        </div>
      </motion.div>
    </div>
  );
}
