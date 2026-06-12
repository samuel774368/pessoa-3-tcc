import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import * as authModule from "../hooks/useAuth";

const API_URL = "http://localhost:3000/api";
const useAuth = authModule.useAuth || authModule.default;

export default function CreateReview() {
  const { uuid } = useParams();
  const auth = useAuth?.() || {};
  const token = auth.token || auth.accessToken;
  const [service, setService] = useState(null);
  const [loadingService, setLoadingService] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({ rating: "5", comment: "" });

  const authConfig = useMemo(
    () => ({
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    [token],
  );

  useEffect(() => {
    let active = true;

    async function loadService() {
      try {
        setLoadingService(true);
        setError("");

        const response = await axios.get(
          `${API_URL}/services/${uuid}`,
          authConfig,
        );

        if (active) {
          setService(response.data);
        }
      } catch (requestError) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Não foi possível carregar os dados do serviço.",
          );
        }
      } finally {
        if (active) {
          setLoadingService(false);
        }
      }
    }

    if (uuid) {
      loadService();
    } else {
      setLoadingService(false);
      setError("UUID do serviço não informado.");
    }

    return () => {
      active = false;
    };
  }, [uuid, authConfig]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function resolveReviewedUuid(serviceData) {
    return (
      serviceData?.reviewed_uuid ||
      serviceData?.professional_uuid ||
      serviceData?.owner_uuid ||
      serviceData?.professional?.uuid ||
      serviceData?.owner?.uuid ||
      ""
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!token) {
      setError("Autenticação ausente. Faça login para continuar.");
      return;
    }

    if (
      !service ||
      String(service.status || "").toLowerCase() !== "completed"
    ) {
      setError("Avaliações só podem ser enviadas para serviços concluídos.");
      return;
    }

    const reviewedUuid = resolveReviewedUuid(service);

    if (!reviewedUuid) {
      setError("Não foi possível identificar o profissional avaliado.");
      return;
    }

    try {
      setSubmitting(true);
      await axios.post(
        `${API_URL}/services/${uuid}/reviews`,
        {
          reviewed_uuid: reviewedUuid,
          rating: Number(form.rating),
          comment: form.comment,
        },
        authConfig,
      );

      setSuccess("Avaliação enviada com sucesso.");
      setForm({ rating: "5", comment: "" });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Não foi possível enviar a avaliação.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const completed = String(service?.status || "").toLowerCase() === "completed";

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-10 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-2xl rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/20 backdrop-blur sm:p-8">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/80">
          Nova avaliação
        </p>
        <h1 className="mt-3 text-3xl font-semibold text-white">
          Criar avaliação
        </h1>

        {loadingService ? (
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 text-slate-300">
            Carregando informações do serviço...
          </div>
        ) : null}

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

        {service && completed ? (
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Nota
              </label>
              <select
                name="rating"
                value={form.rating}
                onChange={handleChange}
                className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
              >
                <option value="5">5</option>
                <option value="4">4</option>
                <option value="3">3</option>
                <option value="2">2</option>
                <option value="1">1</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Comentário
              </label>
              <textarea
                name="comment"
                rows="7"
                value={form.comment}
                onChange={handleChange}
                className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400"
                placeholder="Descreva a experiência com o serviço e com o profissional."
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-2xl bg-cyan-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-300"
            >
              {submitting ? "Enviando..." : "Enviar avaliação"}
            </button>
          </form>
        ) : loadingService ? null : (
          <div className="mt-8 rounded-2xl border border-white/10 bg-slate-900/70 p-6 text-slate-300">
            Este formulário só fica disponível para serviços com status
            completed.
          </div>
        )}
      </div>
    </div>
  );
}
