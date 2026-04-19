import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { api } from "../api/axios";
import { useAuth } from "../context/AuthContext";

const AdminPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const load = async () => {
      const { data } = await api.get("/users/admin/stats");
      setStats(data.stats);
    };

    load().catch(() => setStats(null));
  }, []);

  if (user?.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <section className="rounded-2xl border border-amber-300/30 bg-amber-50 p-6 text-amber-950 shadow-xl dark:border-amber-400/20 dark:bg-amber-900/20 dark:text-amber-100">
      <h1 className="brand-font text-2xl font-bold">Admin Control Center</h1>
      <p className="mt-2 text-sm">Only admin users can access this route.</p>
      <div className="mt-4 rounded-xl bg-white/70 p-4 dark:bg-slate-900/40">
        <p>Demo metric: privileged endpoint reached</p>
        <p>Generated: {stats?.generatedAt ? new Date(stats.generatedAt).toLocaleString() : "N/A"}</p>
      </div>
    </section>
  );
};

export default AdminPage;
