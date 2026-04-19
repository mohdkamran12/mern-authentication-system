const AuthShell = ({ title, subtitle, children }) => {
  return (
    <section className="animate-rise mx-auto w-full max-w-md rounded-2xl border border-slate-200/70 bg-white/95 p-6 shadow-glow dark:border-slate-700 dark:bg-slate-900/95 sm:p-8">
      <h1 className="brand-font text-2xl font-bold text-slate-900 dark:text-slate-100">{title}</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{subtitle}</p>
      <div className="mt-6">{children}</div>
    </section>
  );
};

export default AuthShell;
