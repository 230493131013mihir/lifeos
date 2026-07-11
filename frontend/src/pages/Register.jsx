import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { authApi } from "../api/authApi.js";

export default function Register() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function onSubmit(values) {
    setError("");
    setLoading(true);
    try {
      await authApi.register(values);
      navigate("/verify-otp", { state: { email: values.email } });
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="card w-full max-w-sm">
        <h1 className="font-display font-semibold text-lg mb-1">Create your account</h1>
        <p className="text-xs text-muted font-mono mb-6">start organizing your life</p>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
          <input className="input" placeholder="Full name" {...register("name", { required: true })} />
          {errors.name && <p className="text-xs text-red-400">Name is required</p>}

          <input className="input" placeholder="Email" type="email" {...register("email", { required: true })} />
          {errors.email && <p className="text-xs text-red-400">Email is required</p>}

          <input
            className="input"
            placeholder="Password (min 8 characters)"
            type="password"
            {...register("password", { required: true, minLength: 8 })}
          />
          {errors.password && <p className="text-xs text-red-400">Password must be at least 8 characters</p>}

          {error && <p className="text-xs text-red-400">{error}</p>}

          <button type="submit" disabled={loading} className="btn-primary mt-1">
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="text-xs text-muted mt-4 text-center">
          Already have an account?{" "}
          <a href="/login" className="text-amber hover:underline">Sign in</a>
        </p>
      </div>
    </div>
  );
}
