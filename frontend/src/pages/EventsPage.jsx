import { useEffect, useState } from "react";
import { apiFetch } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

const initialFormState = {
  title: "",
  description: "",
  date: "",
  location: "",
  maxVolunteers: 10,
};

export function EventsPage() {
  const { isAdmin } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  async function loadEvents() {
    try {
      const data = await apiFetch("/events");
      setEvents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let ignore = false;

    async function fetchInitialEvents() {
      try {
        const data = await apiFetch("/events");
        if (!ignore) {
          setEvents(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchInitialEvents();

    return () => {
      ignore = true;
    };
  }, []);

  function formatDateForInput(dateValue) {
    if (!dateValue) return "";
    return String(dateValue).split("T")[0];
  }

  function formatDateForDisplay(dateValue) {
    if (!dateValue) return "-";
    const [year, month, day] = String(dateValue).split("T")[0].split("-");
    return `${day}/${month}/${year}`;
  }

  function handleEdit(eventItem) {
    setError("");
    setSuccess("");
    setEditingId(eventItem.id);
    setFormData({
      title: eventItem.title,
      description: eventItem.description || "",
      date: formatDateForInput(eventItem.date),
      location: eventItem.location,
      maxVolunteers: eventItem.maxVolunteers,
    });
  }

  function handleCancelEdit() {
    setEditingId(null);
    setFormData(initialFormState);
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const payload = {
        ...formData,
        maxVolunteers: Number(formData.maxVolunteers),
      };

      if (editingId) {
        await apiFetch(`/events/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setSuccess("Evento atualizado com sucesso!");
      } else {
        await apiFetch("/events", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setSuccess("Evento cadastrado com sucesso!");
      }

      setFormData(initialFormState);
      setEditingId(null);
      await loadEvents();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id, title) {
    if (!window.confirm(`Deseja realmente excluir o evento "${title}"?`)) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await apiFetch(`/events/${id}`, { method: "DELETE" });
      setSuccess("Evento excluído com sucesso!");
      await loadEvents();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Eventos Sociais</h1>
          <p className="text-sm text-slate-500">
            Campanhas e ações de voluntariado organizadas pelo IFRS.
          </p>
        </div>
      </div>

      {error && (
        <div
          data-testid="events-error"
          className="bg-red-50 border border-red-200 text-red-700 text-sm p-4 rounded mb-6"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          data-testid="events-success"
          className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm p-4 rounded mb-6"
        >
          {success}
        </div>
      )}

      {!isAdmin && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs p-3 rounded mb-6">
          Você está conectado como <strong>usuário comum</strong>. Apenas administradores (
          <code>role = ADMIN</code>) podem criar, editar ou excluir eventos.
        </div>
      )}

      {isAdmin && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 mb-8">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">
            {editingId ? "Editar Evento" : "Cadastrar Novo Evento"}
          </h2>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Título do Evento *
              </label>
              <input
                type="text"
                data-testid="event-title-input"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                placeholder="Ex.: Campanha de Doação de Agasalhos"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Data *</label>
              <input
                type="date"
                data-testid="event-date-input"
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Limite Máximo de Voluntários *
              </label>
              <input
                type="number"
                data-testid="event-max-volunteers-input"
                min="1"
                required
                value={formData.maxVolunteers}
                onChange={(e) => setFormData({ ...formData, maxVolunteers: e.target.value })}
                className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Local *</label>
              <input
                type="text"
                data-testid="event-location-input"
                required
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                placeholder="Ex.: Ginásio de Esportes - Campus IFRS"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Descrição</label>
              <textarea
                rows="2"
                data-testid="event-description-input"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                placeholder="Detalhes sobre as atividades do evento..."
              />
            </div>

            <div className="md:col-span-2 flex gap-2">
              <button
                type="submit"
                data-testid="event-submit-button"
                disabled={submitting}
                className="bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-sm font-semibold px-4 py-2 rounded transition-colors cursor-pointer"
              >
                {submitting ? "Salvando..." : editingId ? "Salvar Alterações" : "Cadastrar Evento"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-sm font-semibold px-4 py-2 rounded transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="text-center py-8 text-slate-600">Carregando eventos...</div>
      ) : events.length === 0 ? (
        <div className="bg-white p-8 rounded-lg border border-slate-200 text-center text-slate-500">
          Nenhum evento cadastrado no momento.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((ev) => {
            const isFull = ev.currentVolunteers >= ev.maxVolunteers;
            return (
              <div
                key={ev.id}
                data-testid="event-card"
                className="bg-white rounded-lg shadow-sm border border-slate-200 p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3
                      data-testid="event-card-title"
                      className="font-bold text-slate-800 text-base"
                    >
                      {ev.title}
                    </h3>
                    <span
                      className={`text-xs font-semibold px-2 py-1 rounded whitespace-nowrap ${
                        isFull ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {ev.currentVolunteers} / {ev.maxVolunteers} vagas
                    </span>
                  </div>

                  <p className="text-sm text-slate-600 mb-4">
                    {ev.description || "Sem descrição adicional."}
                  </p>

                  <div className="text-xs text-slate-500 space-y-1">
                    <p>
                      <strong>Data:</strong> {formatDateForDisplay(ev.date)}
                    </p>
                    <p>
                      <strong>Local:</strong> {ev.location}
                    </p>
                    {ev.volunteers?.length > 0 && (
                      <p className="pt-1">
                        <strong>Inscritos:</strong> {ev.volunteers.map((v) => v.name).join(", ")}
                      </p>
                    )}
                  </div>
                </div>

                {isAdmin && (
                  <div className="mt-5 pt-3 border-t border-slate-100 flex justify-end gap-2">
                    <button
                      onClick={() => handleEdit(ev)}
                      className="text-xs font-medium text-blue-600 hover:text-blue-800 px-2 py-1 cursor-pointer"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(ev.id, ev.title)}
                      className="text-xs font-medium text-red-600 hover:text-red-800 px-2 py-1 cursor-pointer"
                    >
                      Excluir
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
