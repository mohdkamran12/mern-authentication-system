import { useEffect, useState } from "react";
import { api } from "../api/axios";
import { useAuth } from "../context/AuthContext";

const DashboardPage = () => {
  const { user } = useAuth();
  const [adminStats, setAdminStats] = useState(null);

  useEffect(() => {
    const loadAdminData = async () => {
      if (user?.role !== "admin") {
        setAdminStats(null);
        return;
      }

      const { data } = await api.get("/users/admin/stats");
      setAdminStats(data.stats);
    };

    loadAdminData().catch(() => setAdminStats(null));
  }, [user]);

  return (
    <section className="grid gap-5 md:grid-cols-2">
      <article className="animate-rise rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900">
        <h1 className="brand-font text-2xl font-bold text-slate-900 dark:text-slate-100">Dashboard</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-300">
          Signed in as <strong>{user?.email}</strong>
        </p>
        <div className="mt-6 rounded-xl bg-brand-500/10 p-4 text-sm text-slate-700 dark:text-slate-200">
          <p>Role: {user?.role}</p>
          <p>Email verified: {user?.isEmailVerified ? "Yes" : "No"}</p>
          <p>Member since: {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}</p>
        </div>
      </article>

      <article className="animate-rise rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900">
        <h2 className="brand-font text-xl font-semibold text-slate-900 dark:text-slate-100">Role Based View</h2>
        {user?.role === "admin" ? (
          <div className="mt-4 rounded-xl bg-amber-400/15 p-4 text-sm text-slate-700 dark:text-slate-200">
            <p className="font-semibold">Admin tools unlocked.</p>
            <p className="mt-1">You can access analytics and admin-only routes.</p>
            {adminStats && <p className="mt-2">Generated at: {new Date(adminStats.generatedAt).toLocaleString()}</p>}
          </div>
        ) : (
          <div className="mt-4 rounded-xl bg-sky-400/15 p-4 text-sm text-slate-700 dark:text-slate-200">
            <p>Standard user access is active.</p>
            <p className="mt-1">Admin-only controls remain hidden for your role.</p>
          </div>
        )}
      </article>
    </section>
  );
};

export default DashboardPage;
