import { useEffect, useState } from "react";
import { apiFetch } from "../services/api.js";

const initialVolunteerForm = {
  name: "",
  email: "",
  phone: "",
};

export function VolunteersPage() {
  const [volunteers, setVolunteers] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState(initialVolunteerForm);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [enrollData, setEnrollData] = useState({ volunteerId: "", eventId: "" });
  const [enrolling, setEnrolling] = useState(false);

  async function loadData() {
    try {
      const [volunteersData, eventsData] = await Promise.all([
        apiFetch("/volunteers"),
        apiFetch("/events"),
      ]);
      setVolunteers(volunteersData);
      setEvents(eventsData);
      setEnrollData((prev) => ({
        volunteerId:
          prev.volunteerId && volunteersData.some((v) => String(v.id) === prev.volunteerId)
            ? prev.volunteerId
            : volunteersData[0]
              ? String(volunteersData[0].id)
              : "",
        eventId:
          prev.eventId && eventsData.some((e) => String(e.id) === prev.eventId)
            ? prev.eventId
            : eventsData[0]
              ? String(eventsData[0].id)
              : "",
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let ignore = false;

    async function fetchInitialData() {
      try {
        const [volunteersData, eventsData] = await Promise.all([
          apiFetch("/volunteers"),
          apiFetch("/events"),
        ]);

        if (!ignore) {
          setVolunteers(volunteersData);
          setEvents(eventsData);
          setEnrollData({
            volunteerId: volunteersData[0] ? String(volunteersData[0].id) : "",
            eventId: eventsData[0] ? String(eventsData[0].id) : "",
          });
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

    fetchInitialData();

    return () => {
      ignore = true;
    };
  }, []);

  function handleEdit(volunteer) {
    setError("");
    setSuccess("");
    setEditingId(volunteer.id);
    setFormData({
      name: volunteer.name,
      email: volunteer.email,
      phone: volunteer.phone || "",
    });
  }

  function handleCancelEdit() {
    setEditingId(null);
    setFormData(initialVolunteerForm);
    setError("");
  }

  async function handleSubmitVolunteer(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone || null,
      };

      if (editingId) {
        await apiFetch(`/volunteers/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setSuccess("Dados do voluntário atualizados com sucesso!");
      } else {
        await apiFetch("/volunteers", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setSuccess("Voluntário cadastrado com sucesso!");
      }

      setEditingId(null);
      setFormData(initialVolunteerForm);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleEnroll(e) {
    e.preventDefault();
    if (!enrollData.volunteerId || !enrollData.eventId) {
      return;
    }

    setError("");
    setSuccess("");
    setEnrolling(true);

    try {
      await apiFetch(`/events/${enrollData.eventId}/volunteers`, {
        method: "POST",
        body: JSON.stringify({ volunteerId: Number(enrollData.volunteerId) }),
      });
      setSuccess("Voluntário inscrito no evento com sucesso!");
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setEnrolling(false);
    }
  }

  async function handleUnenroll(eventId, volunteerId, eventTitle, volunteerName) {
    if (!window.confirm(`Remover "${volunteerName}" do evento "${eventTitle}"?`)) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await apiFetch(`/events/${eventId}/volunteers/${volunteerId}`, {
        method: "DELETE",
      });
      setSuccess("Inscrição removida com sucesso!");
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id, name) {
    if (!window.confirm(`Deseja remover o voluntário "${name}"?`)) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await apiFetch(`/volunteers/${id}`, { method: "DELETE" });
      setSuccess("Voluntário removido com sucesso!");
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Voluntários e Inscrições</h1>
        <p className="text-sm text-slate-500">
          Cadastre voluntários e gerencie suas inscrições nas ações sociais do IFRS.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-4 rounded mb-6">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm p-4 rounded mb-6">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">
            {editingId ? "Editar Voluntário" : "Cadastrar Novo Voluntário"}
          </h2>

          <form onSubmit={handleSubmitVolunteer} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Nome Completo *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                placeholder="Ex.: João Pedro Silva"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">E-mail *</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                placeholder="joao.silva@aluno.ifrs.edu.br"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Telefone</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                placeholder="(54) 99999-8888"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-sm font-semibold px-4 py-2 rounded transition-colors cursor-pointer"
              >
                {submitting
                  ? "Salvando..."
                  : editingId
                    ? "Atualizar Voluntário"
                    : "Cadastrar Voluntário"}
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

        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">
            Inscrever Voluntário em Evento
          </h2>

          <form onSubmit={handleEnroll} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Voluntário *</label>
              <select
                required
                value={enrollData.volunteerId}
                onChange={(e) => setEnrollData({ ...enrollData, volunteerId: e.target.value })}
                className="w-full border border-slate-300 rounded px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                <option value="" disabled>
                  Selecione um voluntário...
                </option>
                {volunteers.map((vol) => (
                  <option key={vol.id} value={vol.id}>
                    {vol.name} ({vol.email})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Evento Social *
              </label>
              <select
                required
                value={enrollData.eventId}
                onChange={(e) => setEnrollData({ ...enrollData, eventId: e.target.value })}
                className="w-full border border-slate-300 rounded px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                <option value="" disabled>
                  Selecione um evento...
                </option>
                {events.map((ev) => {
                  const isFull = ev.currentVolunteers >= ev.maxVolunteers;
                  return (
                    <option key={ev.id} value={ev.id}>
                      {ev.title} ({ev.currentVolunteers}/{ev.maxVolunteers} vagas)
                      {isFull ? " - LOTADO" : ""}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={enrolling || volunteers.length === 0 || events.length === 0}
                className="bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-sm font-semibold px-4 py-2 rounded transition-colors cursor-pointer"
              >
                {enrolling ? "Inscrevendo..." : "Confirmar Inscrição"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8 text-slate-600">Carregando voluntários...</div>
      ) : volunteers.length === 0 ? (
        <div className="bg-white p-8 rounded-lg border border-slate-200 text-center text-slate-500">
          Nenhum voluntário cadastrado no momento.
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                <th className="py-3 px-4">Nome</th>
                <th className="py-3 px-4">E-mail</th>
                <th className="py-3 px-4">Telefone</th>
                <th className="py-3 px-4">Eventos Vinculados</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {volunteers.map((vol) => (
                <tr key={vol.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-medium text-slate-800">{vol.name}</td>
                  <td className="py-3 px-4 text-slate-600">{vol.email}</td>
                  <td className="py-3 px-4 text-slate-600">{vol.phone || "-"}</td>
                  <td className="py-3 px-4">
                    {vol.events && vol.events.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {vol.events.map((ev) => (
                          <span
                            key={ev.id}
                            className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 text-xs font-medium px-2.5 py-1 rounded border border-emerald-200"
                          >
                            {ev.title}
                            <button
                              type="button"
                              title="Remover inscrição"
                              onClick={() => handleUnenroll(ev.id, vol.id, ev.title, vol.name)}
                              className="text-emerald-700 hover:text-red-600 font-bold cursor-pointer"
                            >
                              &times;
                            </button>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">Nenhum evento</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      onClick={() => handleEdit(vol)}
                      className="text-xs font-medium text-blue-600 hover:text-blue-800 mr-3 cursor-pointer"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(vol.id, vol.name)}
                      className="text-xs font-medium text-red-600 hover:text-red-800 cursor-pointer"
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
