"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { isAuthenticated, login } from "@/lib/auth";
import axios from "axios";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (isAuthenticated()) router.replace("/dashboard");
  }, [router]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading || !email.trim() || !password) return;
    setErrorMessage("");
    setLoading(true);
    try {
      await login({ email: email.trim(), password });
      router.replace("/dashboard");
    } catch (error) {
      const message = axios.isAxiosError(error) ? error.response?.data?.message : undefined;
      setErrorMessage(typeof message === "string" ? message : "Connexion impossible. Vérifiez vos identifiants ou réessayez.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="admin-login">
      <div className="admin-login-cover" aria-hidden="true">
        <Image src="/vie-communale.webp" alt="" width={1080} height={720} priority />
      </div>
      <section className="admin-login-content">
        <div className="admin-brand admin-login-brand">
          <Image src="/logo.png" alt="" width={96} height={96} />
          <span>Communal Info<small>Espace rédaction</small></span>
        </div>
        <h1>Connexion</h1>
        <p>Accédez à votre espace de publication.</p>
        <form onSubmit={handleSubmit} className="admin-login-form">
          <div>
            <Label htmlFor="email">Adresse e-mail</Label>
            <Input id="email" name="email" type="email" autoComplete="username" required value={email}
              onChange={event => setEmail(event.target.value)} disabled={loading} />
          </div>
          <div>
            <Label htmlFor="password">Mot de passe</Label>
            <div className="admin-password-field">
              <Input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password"
                required value={password} onChange={event => setPassword(event.target.value)} disabled={loading} />
              <button type="button" aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          {errorMessage && <p className="admin-login-error" role="alert">{errorMessage}</p>}
          <Button type="submit" disabled={loading || !email.trim() || !password}>
            {loading && <Spinner size="sm" className="mr-2" />}
            {loading ? "Connexion…" : "Se connecter"}
          </Button>
        </form>
      </section>
    </main>
  );
}
