import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import * as authModule from "../hooks/useAuth";

const API_URL = "http://localhost:3000/api";
const useAuth = authModule.useAuth || authModule.default;

function isProfessionalUser(user) {
  const role = String(
    user?.role || user?.user_type || user?.type || "",
  ).toLowerCase();
  return ["professional", "profissional", "freelancer", "provider"].includes(
    role,
  );
}

export default function SendProposal() {
  const { uuid } = useParams();
  const auth = useAuth?.() || {};
  const token = auth.token || auth.accessToken;
  const user = auth.user || auth.currentUser;
  const [form, setForm] = useState({
    proposed_price: "",
    cover_letter: "",
    delivery_time_days: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const authConfig = useMemo(
    () => ({
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    [token],
  );

  const professional = isProfessionalUser(user);

  useEffect(() => {
    if (!professional) {
      setError("Apenas profissionais podem enviar propostas.");
    }
  }, [professional]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!token) {
      setError("Autenticação ausente. Faça login para continuar.");
      return;
    }

    if (!professional) {
      setError("Apenas profissionais podem enviar propostas.");
      return;
    }

    try {
      setLoading(true);
      await axios.post(
        `${API_URL}/services/${uuid}/proposals`,
        {
          proposed_price: Number(form.proposed_price),
          cover_letter: form.cover_letter,
          delivery_time_days: Number(form.delivery_time_days),
        },
        authConfig,
      );

      setSuccess("Proposta enviada com sucesso.");
      setForm({
        proposed_price: "",
        cover_letter: "",
        delivery_time_days: "",
      });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Não foi possível enviar a proposta.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-10 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-2xl rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/20 backdrop-blur sm:p-8">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/80">
          Nova proposta
        </p>
        <h1 className="mt-3 text-3xl font-semibold text-white">
          Enviar proposta
        </h1>

        {error ? (
          <div className="mt-6 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-rose-100">
            {error}
          </div>
        ) : null}

        {success ? (
          <div className="mt-6 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-emerald-100">
            {success}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Valor proposto
            </label>
            <input
              type="number"
              name="proposed_price"
              min="0"
              step="0.01"
              value={form.proposed_price}
              onChange={handleChange}
              className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400"
              placeholder="0,00"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Prazo de entrega em dias
            </label>
            <input
              type="number"
              name="delivery_time_days"
              min="1"
              step="1"
              value={form.delivery_time_days}
              onChange={handleChange}
              className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400"
              placeholder="Ex.: 7"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Carta de apresentação
            </label>
            <textarea
              name="cover_letter"
              rows="7"
              value={form.cover_letter}
              onChange={handleChange}
              className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400"
              placeholder="Explique sua experiência, proposta de valor e como pretende entregar o trabalho."
            />
          </div>

          <button
            type="submit"
            disabled={loading || !professional}
            className="w-full rounded-2xl bg-cyan-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-300"
          >
            {loading ? "Enviando..." : "Enviar proposta"}
          </button>
        </form>
      </div>
    </div>
  );
}
