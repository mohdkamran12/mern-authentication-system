import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

const ProfilePage = () => {
  const { user, updateProfile, changePassword, listSessions, revokeSession } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });
  const [sessions, setSessions] = useState([]);
  const [loadingSessions, setLoadingSessions] = useState(true);

  useEffect(() => {
    setName(user?.name || "");
  }, [user]);

  useEffect(() => {
    const load = async () => {
      setLoadingSessions(true);
      try {
        setSessions(await listSessions());
      } catch {
        toast.error("Could not load active sessions");
      } finally {
        setLoadingSessions(false);
      }
    };

    load();
  }, [listSessions]);

  const onUpdateName = async (e) => {
    e.preventDefault();
    try {
      await updateProfile({ name });
    } catch (error) {
      toast.error(error.response?.data?.message || "Update failed");
    }
  };

  const onChangePassword = async (e) => {
    e.preventDefault();
    try {
      await changePassword(passwords);
      setPasswords({ currentPassword: "", newPassword: "" });
    } catch (error) {
      toast.error(error.response?.data?.message || "Change password failed");
    }
  };

  const onRevoke = async (id) => {
    try {
      await revokeSession(id);
      setSessions((prev) => prev.filter((session) => session._id !== id));
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not revoke session");
    }
  };

  return (
    <section className="grid gap-5 lg:grid-cols-2">
      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900">
        <h1 className="brand-font text-xl font-bold text-slate-900 dark:text-slate-100">Profile</h1>
        <form className="mt-4 space-y-3" onSubmit={onUpdateName}>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="focus-ring mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
            />
          </label>
          <button className="focus-ring rounded-xl bg-brand-500 px-4 py-2 font-semibold text-slate-950 hover:bg-brand-300">
            Save Profile
          </button>
        </form>

        <form className="mt-8 space-y-3" onSubmit={onChangePassword}>
          <h2 className="brand-font text-lg font-semibold text-slate-900 dark:text-slate-100">Change Password</h2>
          <input
            type="password"
            placeholder="Current password"
            value={passwords.currentPassword}
            onChange={(e) => setPasswords((prev) => ({ ...prev, currentPassword: e.target.value }))}
            className="focus-ring w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          />
          <input
            type="password"
            placeholder="New password"
            value={passwords.newPassword}
            onChange={(e) => setPasswords((prev) => ({ ...prev, newPassword: e.target.value }))}
            className="focus-ring w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          />
          <button className="focus-ring rounded-xl bg-slate-800 px-4 py-2 font-semibold text-white dark:bg-slate-700">
            Update Password
          </button>
        </form>
      </article>

      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900">
        <h2 className="brand-font text-xl font-bold text-slate-900 dark:text-slate-100">Active Sessions</h2>
        {loadingSessions ? (
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">Loading sessions...</p>
        ) : sessions.length === 0 ? (
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">No active sessions found.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {sessions.map((session) => (
              <li key={session._id} className="rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700">
                <p className="text-slate-700 dark:text-slate-200">{session.userAgent || "Unknown device"}</p>
                <p className="text-slate-500 dark:text-slate-400">IP: {session.ipAddress || "Unknown"}</p>
                <p className="text-slate-500 dark:text-slate-400">
                  Started: {new Date(session.createdAt).toLocaleString()}
                </p>
                <button
                  className="focus-ring mt-2 rounded-lg bg-rose-500 px-3 py-1.5 font-semibold text-white hover:bg-rose-400"
                  onClick={() => onRevoke(session._id)}
                >
                  Revoke
                </button>
              </li>
            ))}
          </ul>
        )}
      </article>
    </section>
  );
};

export default ProfilePage;
