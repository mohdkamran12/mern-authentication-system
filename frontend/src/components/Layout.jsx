import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import clsx from "clsx";
import { useAuth } from "../context/AuthContext";

const ThemeToggle = () => {
  const [dark, setDark] = useState(() => localStorage.getItem("theme") === "dark");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  return (
    <button
      type="button"
      aria-label="Toggle dark mode"
      className="focus-ring rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
      onClick={() => setDark((prev) => !prev)}
    >
      {dark ? "Light" : "Dark"}
    </button>
  );
};

const navClass = ({ isActive }) =>
  clsx(
    "focus-ring rounded-lg px-3 py-2 text-sm font-medium transition",
    isActive
      ? "bg-brand-500/15 text-brand-100"
      : "text-slate-200 hover:bg-slate-700/60 hover:text-white"
  );

const Layout = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = async () => {
    await logout();
    toast.success("Logged out");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="brand-font text-lg font-bold tracking-tight text-brand-100">
            MERN Secure Auth
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            {isAuthenticated ? (
              <>
                <NavLink to="/dashboard" className={navClass}>
                  Dashboard
                </NavLink>
                <NavLink to="/profile" className={navClass}>
                  Profile
                </NavLink>
                {user?.role === "admin" && (
                  <NavLink to="/admin" className={navClass}>
                    Admin
                  </NavLink>
                )}
                <button className="focus-ring rounded-lg bg-rose-500 px-3 py-2 text-sm font-semibold text-white hover:bg-rose-400" onClick={onLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={navClass}>
                  Login
                </NavLink>
                <NavLink to="/signup" className={navClass}>
                  Signup
                </NavLink>
              </>
            )}
            <ThemeToggle />
          </div>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
