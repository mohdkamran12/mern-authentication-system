import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import AuthShell from "./AuthShell";
import { useAuth } from "../context/AuthContext";

const VerifyEmailPage = () => {
  const [params] = useSearchParams();
  const { verifyEmail } = useAuth();
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const email = params.get("email");
    const token = params.get("token");

    const run = async () => {
      if (!email || !token) {
        setStatus("error");
        return;
      }

      try {
        await verifyEmail({ email, token });
        setStatus("success");
        toast.success("Email verified. You can log in now.");
      } catch {
        setStatus("error");
      }
    };

    run();
  }, [params, verifyEmail]);

  return (
    <AuthShell title="Verify Email" subtitle="We are confirming your account.">
      {status === "loading" && <p aria-live="polite">Verifying your email...</p>}
      {status === "success" && (
        <p className="text-emerald-500">
          Verification successful. <Link className="underline" to="/login">Go to login</Link>.
        </p>
      )}
      {status === "error" && (
        <p className="text-rose-500">
          Verification failed. The link may be invalid or expired.
        </p>
      )}
    </AuthShell>
  );
};

export default VerifyEmailPage;
