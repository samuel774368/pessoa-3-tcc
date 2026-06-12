import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import * as authModule from "../hooks/useAuth";

const API_URL = "http://localhost:3000/api";
const useAuth = authModule.useAuth || authModule.default;

function formatCurrency(value) {
  const numberValue = Number(value);

  if (Number.isNaN(numberValue)) {
    return value ?? "-";
  }

  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(numberValue);
}

export default function ServiceProposals() {
  const { uuid } = useParams();
  const auth = useAuth?.() || {};
  const token = auth.token || auth.accessToken;
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  const authConfig = useMemo(
    () => ({
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    [token],
  );

  const loadProposals = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      if (!token) {
        throw new Error(
          "Autenticação ausente. Faça login para ver as propostas.",
        );
      }

      const response = await axios.get(
        `${API_URL}/services/${uuid}/proposals`,
        authConfig,
      );

      setProposals(
        Array.isArray(response.data)
          ? response.data
          : response.data?.data || [],
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Erro ao carregar propostas.",
      );
    } finally {
      setLoading(false);
    }
  }, [authConfig, token, uuid]);

  useEffect(() => {
    if (uuid) {
      loadProposals();
    } else {
      setLoading(false);
      setError("UUID do serviço não informado.");
    }
  }, [loadProposals, uuid]);

  async function updateProposalStatus(proposalUuid, status) {
    try {
      setActionError("");
      await axios.patch(
        `${API_URL}/proposals/${proposalUuid}/status`,
        { status },
        authConfig,
      );
      await loadProposals();
    } catch (requestError) {
      setActionError(
        requestError.response?.data?.message ||
          "Não foi possível atualizar o status da proposta.",
      );
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-10 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-5xl rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/20 backdrop-blur sm:p-8">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/80">
              Propostas do serviço
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-white">
              Gerenciar propostas
            </h1>
          </div>
          <p className="text-sm text-slate-400">
            Apenas o dono do serviço pode agir aqui.
          </p>
        </div>

        {error ? (
          <div className="mb-4 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-rose-100">
            {error}
          </div>
        ) : null}

        {actionError ? (
          <div className="mb-4 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 text-amber-100">
            {actionError}
          </div>
        ) : null}

        {loading ? (
          <div className="space-y-4">
            <div className="h-28 animate-pulse rounded-2xl bg-white/8" />
            <div className="h-28 animate-pulse rounded-2xl bg-white/8" />
          </div>
        ) : proposals.length > 0 ? (
          <div className="space-y-4">
            {proposals.map((proposal) => {
              const proposalUuid = proposal.uuid || proposal.id;
              const status = String(proposal.status || "pending").toLowerCase();
              const isFinal = status === "accepted" || status === "rejected";

              return (
                <article
                  key={proposalUuid}
                  className="rounded-2xl border border-white/10 bg-slate-900/70 p-6"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-slate-400">Profissional</p>
                        <p className="text-lg font-medium text-white">
                          {proposal.professional?.name ||
                            proposal.professional_name ||
                            "-"}
                        </p>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <div>
                          <p className="text-sm text-slate-400">
                            Valor proposto
                          </p>
                          <p className="text-white">
                            {formatCurrency(proposal.proposed_price)}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-slate-400">Prazo</p>
                          <p className="text-white">
                            {proposal.delivery_time_days ?? "-"} dias
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-slate-400">Status</p>
                          <p className="text-white">
                            {proposal.status || "pending"}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        disabled={isFinal}
                        onClick={() =>
                          updateProposalStatus(proposalUuid, "accepted")
                        }
                        className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-700"
                      >
                        Aceitar
                      </button>
                      <button
                        type="button"
                        disabled={isFinal}
                        onClick={() =>
                          updateProposalStatus(proposalUuid, "rejected")
                        }
                        className="rounded-xl bg-rose-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-400 disabled:cursor-not-allowed disabled:bg-slate-700"
                      >
                        Rejeitar
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-4 text-slate-300">
                    {proposal.cover_letter || "Sem carta de apresentação."}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 text-slate-300">
            Nenhuma proposta encontrada para este serviço.
          </div>
        )}
      </div>
    </div>
  );
}
