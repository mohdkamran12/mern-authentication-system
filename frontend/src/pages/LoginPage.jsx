import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import AuthShell from "./AuthShell";
import { useAuth } from "../context/AuthContext";

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const destination = location.state?.from || "/dashboard";

  const onSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      await login(form);
      toast.success("Welcome back");
      navigate(destination, { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Sign In" subtitle="Use your account credentials to continue.">
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
          Email
          <input
            aria-label="Email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="focus-ring mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          />
        </label>

        <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
          Password
          <input
            aria-label="Password"
            type="password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="focus-ring mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          />
        </label>

        <button
          aria-label="Login"
          type="submit"
          disabled={loading}
          className="focus-ring w-full rounded-xl bg-brand-500 px-4 py-2 font-semibold text-slate-950 transition hover:bg-brand-300 disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <div className="mt-4 flex items-center justify-between text-sm">
        <Link className="text-brand-700 hover:underline dark:text-brand-300" to="/forgot-password">
          Forgot password?
        </Link>
        <Link className="text-brand-700 hover:underline dark:text-brand-300" to="/signup">
          Create account
        </Link>
      </div>
    </AuthShell>
  );
};

export default LoginPage;
