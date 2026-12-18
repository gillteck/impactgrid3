import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Eye, EyeOff, ArrowRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { adminLogin } from "@/lib/cms/admin.functions";
import { images } from "@/lib/brand";
export function AdminLogin() {
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const signIn = useServerFn(adminLogin);
  return (
    <div className="admin-login">
      <div className="admin-login-brand">
        <img src={images.logo} alt="Impact Grid" />
        <p>WEBSITE STUDIO</p>
      </div>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setError("");
          setBusy(true);
          const code = String(new FormData(e.currentTarget).get("code"));
          try {
            const r = await signIn({ data: { code } });
            if (r.ok) {
              // Reload the protected route with the newly issued session instead of reusing the login tree.
              window.location.reload();
            } else setError(r.error);
          } catch (error) {
            setError(error instanceof Error ? error.message : "Sign in is unavailable. Please try again.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <ShieldCheck className="admin-login-icon" />
        <h1>Welcome back.</h1>
        <p>Administrator access</p>
        <label htmlFor="admin-code">Access code</label>
        <div className="admin-code-field">
          <input
            id="admin-code"
            name="code"
            type={visible ? "text" : "password"}
            required
            autoComplete="current-password"
            maxLength={256}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={visible ? "Hide access code" : "Show access code"}
            onClick={() => setVisible(!visible)}
          >
            {visible ? <EyeOff /> : <Eye />}
          </Button>
        </div>
        {error && (
          <p className="admin-error" role="alert">
            {error}
          </p>
        )}
        <Button variant="brand" type="submit" disabled={busy} className="admin-login-submit">
          {busy ? "Verifying" : "Enter website studio"}
          <ArrowRight />
        </Button>
        <a href="/">Back to Impact Grid</a>
      </form>
      <span className="admin-login-footer">
        Impact Grid. Turning Strategy Into Sustainable Impact.
      </span>
    </div>
  );
}
