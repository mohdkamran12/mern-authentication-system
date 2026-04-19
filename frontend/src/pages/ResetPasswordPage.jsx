import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import AuthShell from "./AuthShell";
import { useAuth } from "../context/AuthContext";

const ResetPasswordPage = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { resetPassword } = useAuth();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const email = params.get("email") || "";
  const token = params.get("token") || "";

  const onSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      await resetPassword({ email, token, password });
      toast.success("Password reset successful");
      navigate("/login");
    } catch (error) {
      toast.error(error.response?.data?.message || "Reset failed");
    } finally {
      setLoading(false);
    }
  };

  if (!email || !token) {
    return (
      <AuthShell title="Reset Password" subtitle="The reset link is invalid.">
        <p className="text-rose-500">Missing reset token or email.</p>
        <Link to="/forgot-password" className="mt-4 inline-block text-brand-700 underline dark:text-brand-300">
          Request a new link
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Reset Password" subtitle="Choose a new strong password.">
      <form onSubmit={onSubmit} className="space-y-4">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
          New Password
          <input
            aria-label="New password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="focus-ring mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="focus-ring w-full rounded-xl bg-brand-500 px-4 py-2 font-semibold text-slate-950 transition hover:bg-brand-300 disabled:opacity-60"
        >
          {loading ? "Resetting..." : "Reset Password"}
        </button>
      </form>
    </AuthShell>
  );
};

export default ResetPasswordPage;
