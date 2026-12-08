import React, { useState } from "react";
import { AdminUser } from "../types/adminTypes";
import { AdminApi, TEMP_ADMIN_TOKEN } from "../services/adminApi";
import { Lock, ArrowRight, AlertCircle } from "lucide-react";

const TEMP_ADMIN_PASSWORD = "12345";

export interface AdminAuthViewProps {
  onLoginSuccess: (admin: AdminUser, token: string) => void;
}

export const AdminAuthView: React.FC<AdminAuthViewProps> = ({
  onLoginSuccess,
}) => {
  const [loginUsername, setLoginUsername] = useState("dEvelIete");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginUsername.trim() || !loginPassword.trim()) {
      setLoginError("Por favor, introduza o utilizador e a palavra-passe.");
      return;
    }

    setIsLoggingIn(true);
    setLoginError(null);

    try {
      const username = loginUsername.trim();
      if (
        import.meta.env.DEV &&
        loginPassword === TEMP_ADMIN_PASSWORD &&
        ["develiete", "gestor"].includes(username.toLowerCase())
      ) {
        const temporaryAdmin: AdminUser = {
          id: "temporary-admin",
          name: "Gestor temporário",
          username,
          email: "",
          role: "Gestor Operacional",
          createdAt: new Date().toISOString(),
        };
        setIsLoggingIn(false);
        onLoginSuccess(temporaryAdmin, TEMP_ADMIN_TOKEN);
        return;
      }

      const res = await AdminApi.login(username, loginPassword.trim());
      localStorage.setItem("mubula_admin_token", res.token);
      setIsLoggingIn(false);
      onLoginSuccess(res.admin, res.token);
    } catch (err: any) {
      setIsLoggingIn(false);
      setLoginError(
        err.message ||
          "Credenciais inválidas. Verifique o utilizador e a palavra-passe.",
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-6">
        <div className="text-center space-y-3">
          <div className="relative w-20 h-20 mx-auto rounded-3xl bg-white p-2.5 shadow-2xl border-2 border-amber-500/30 flex items-center justify-center">
            <img
              src="/brand/emblem-square.webp"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src =
                  "/brand/emblem-square.png";
              }}
              alt="Logótipo Oficial Mubula Tours"
              className="w-full h-full object-contain"
            />
            <span className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center shadow-lg border-2 border-slate-900">
              <Lock className="w-3.5 h-3.5 stroke-[2.5]" />
            </span>
          </div>
          <div>
            <h1 className="text-xl font-black text-white tracking-wider">
              MUBULA TOURS <span className="text-amber-400">GESTÃO</span>
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Área reservada exclusivamente aos administradores autorizados.
            </p>
          </div>
        </div>

        {loginError && (
          <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{loginError}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Utilizador Autorizado / Email
            </label>
            <input
              type="text"
              required
              value={loginUsername}
              onChange={(e) => setLoginUsername(e.target.value)}
              placeholder="dEvelIete ou gestor"
              className="w-full px-4 py-2.5 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500 font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Palavra-passe
            </label>
            <input
              type="password"
              required
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="Introduza a sua palavra-passe"
              className="w-full px-4 py-2.5 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 leading-relaxed">
            🔐 <strong>Acesso Protegido:</strong> Sessão encriptada e restrita
            aos administradores autorizados com auditoria de operações.
          </div>

          <button
            type="submit"
            disabled={isLoggingIn}
            className="w-full py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-slate-950 shadow-lg disabled:opacity-50 transition cursor-pointer flex items-center justify-center gap-2"
          >
            {isLoggingIn ? (
              <>
                <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                <span>A autenticar sessão...</span>
              </>
            ) : (
              <>
                <span>Entrar na Área de Gestão</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="pt-2 text-center">
          <a
            href="/"
            className="text-xs text-slate-400 hover:text-white transition cursor-pointer"
          >
            ← Ir para a Aplicação Pública de Passageiros
          </a>
        </div>
      </div>
    </div>
  );
};
