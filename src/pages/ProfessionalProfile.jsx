import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

const API_URL = "http://localhost:3000/api";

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

function normalizeSkills(skills) {
  if (Array.isArray(skills)) {
    return skills;
  }

  if (typeof skills === "string" && skills.trim()) {
    return skills
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);
  }

  return [];
}

export default function ProfessionalProfile() {
  const { uuid } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(`${API_URL}/professionals/${uuid}`);

        if (active) {
          setProfile(response.data);
        }
      } catch (requestError) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Não foi possível carregar o perfil do profissional.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    if (uuid) {
      loadProfile();
    } else {
      setLoading(false);
      setError("UUID do profissional não informado.");
    }

    return () => {
      active = false;
    };
  }, [uuid]);

  const skills = normalizeSkills(profile?.skills);

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-10 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-4xl rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/20 backdrop-blur sm:p-8">
        <div className="mb-8">
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/80">
            Perfil público
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">
            {loading ? "Carregando perfil..." : profile?.name || "Profissional"}
          </h1>
        </div>

        {error ? (
          <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-rose-100">
            {error}
          </div>
        ) : null}

        {loading ? (
          <div className="space-y-4">
            <div className="h-32 animate-pulse rounded-2xl bg-white/8" />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="h-24 animate-pulse rounded-2xl bg-white/8" />
              <div className="h-24 animate-pulse rounded-2xl bg-white/8" />
            </div>
          </div>
        ) : profile ? (
          <div className="space-y-8">
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <article className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
                <p className="text-sm text-slate-400">Headline</p>
                <p className="mt-2 text-lg font-medium text-white">
                  {profile.headline || "-"}
                </p>
              </article>
              <article className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
                <p className="text-sm text-slate-400">Hora por hora</p>
                <p className="mt-2 text-lg font-medium text-white">
                  {formatCurrency(profile.hourly_rate)}
                </p>
              </article>
              <article className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
                <p className="text-sm text-slate-400">Disponibilidade</p>
                <p className="mt-2 text-lg font-medium text-white">
                  {profile.availability_status || "-"}
                </p>
              </article>
              <article className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
                <p className="text-sm text-slate-400">Avaliações</p>
                <p className="mt-2 text-lg font-medium text-white">
                  {profile.average_rating ?? "-"} / 5 ·{" "}
                  {profile.total_reviews ?? 0}
                </p>
              </article>
            </section>

            <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-6">
              <h2 className="text-xl font-semibold text-white">Bio</h2>
              <p className="mt-3 leading-7 text-slate-300">
                {profile.bio || "Nenhuma descrição informada."}
              </p>
            </section>

            <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-6">
              <h2 className="text-xl font-semibold text-white">Skills</h2>
              {skills.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-3">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-100"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-slate-400">Nenhuma skill cadastrada.</p>
              )}
            </section>
          </div>
        ) : null}
      </div>
    </div>
  );
}
