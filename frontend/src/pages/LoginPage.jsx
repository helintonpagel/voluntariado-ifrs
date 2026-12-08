import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export function LoginPage() {
  const [email, setEmail] = useState("admin@ifrs.edu.br");
  const [password, setPassword] = useState("123456");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-md border border-slate-200 w-full max-w-md p-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-emerald-800">IFRS Voluntariado</h1>
          <p className="text-sm text-slate-500 mt-1">Sistema de Gerenciamento de Ações Sociais</p>
        </div>

        {error && (
          <div
            data-testid="login-error"
            className="bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3 mb-4"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="email">
              E-mail institucional
            </label>
            <input
              id="email"
              data-testid="login-email-input"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              placeholder="admin@ifrs.edu.br"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="password">
              Senha
            </label>
            <input
              id="password"
              data-testid="login-password-input"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              placeholder="••••••"
            />
          </div>

          <button
            data-testid="login-submit-button"
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-semibold py-2 px-4 rounded transition-colors cursor-pointer"
          >
            {loading ? "Autenticando..." : "Entrar"}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500">
          <p className="font-semibold mb-2">Contas de teste (Seed):</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail("admin@ifrs.edu.br");
                setPassword("123456");
              }}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-1 rounded cursor-pointer"
            >
              Usar Admin
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail("coordenador@ifrs.edu.br");
                setPassword("123456");
              }}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-1 rounded cursor-pointer"
            >
              Usar Usuário Comum
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
