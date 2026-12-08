import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../services/api.js";

export function DashboardPage() {
  const [dashboardInfo, setDashboardInfo] = useState(null);
  const [stats, setStats] = useState({ eventsCount: 0, volunteersCount: 0 });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [dashData, eventsData, volunteersData] = await Promise.all([
          apiFetch("/dashboard"),
          apiFetch("/events"),
          apiFetch("/volunteers"),
        ]);

        setDashboardInfo(dashData);
        setStats({
          eventsCount: eventsData.length,
          volunteersCount: volunteersData.length,
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-slate-600">Carregando painel...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 data-testid="dashboard-heading" className="text-2xl font-bold text-slate-800 mb-2">
        Painel de Controle
      </h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded mb-6">{error}</div>
      )}

      {dashboardInfo && (
        <div
          data-testid="dashboard-session-banner"
          className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 mb-8"
        >
          <p className="text-emerald-900 font-medium">{dashboardInfo.message}</p>
          <p className="text-xs text-emerald-700 mt-1">
            Sessão autenticada via JWT — E-mail: <strong>{dashboardInfo.user?.email}</strong> |
            Role: <strong>{dashboardInfo.user?.role}</strong>
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 flex flex-col justify-between">
          <div>
            <span className="text-sm font-medium text-slate-500 uppercase">Eventos Sociais</span>
            <p className="text-4xl font-bold text-slate-800 mt-2">{stats.eventsCount}</p>
            <p className="text-sm text-slate-600 mt-1">
              Campanhas e mutirões ativos cadastrados no sistema.
            </p>
          </div>
          <Link
            to="/events"
            className="mt-6 inline-block text-sm font-semibold text-emerald-700 hover:text-emerald-800"
          >
            Gerenciar Eventos &rarr;
          </Link>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 flex flex-col justify-between">
          <div>
            <span className="text-sm font-medium text-slate-500 uppercase">
              Voluntários Inscritos
            </span>
            <p className="text-4xl font-bold text-slate-800 mt-2">{stats.volunteersCount}</p>
            <p className="text-sm text-slate-600 mt-1">
              Participantes vinculados às ações de voluntariado do IFRS.
            </p>
          </div>
          <Link
            to="/volunteers"
            className="mt-6 inline-block text-sm font-semibold text-emerald-700 hover:text-emerald-800"
          >
            Gerenciar Voluntários &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
