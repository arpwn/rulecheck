import { useLanguage } from "./lib/locale";
import { useState } from "react";
import {
  areas,
  evaluateRequest,
  isSavedRequest,
  policyVersion,
  rules,
  validateRequest,
} from "./lib/evaluation";
import type {
  Area,
  RequestInput,
  SavedRequest,
  Urgency,
} from "./lib/evaluation";

const storageKey = "rulecheck.requests.v1";
const examples: SavedRequest[] = [
  {
    id: "DEMO-001",
    title: "Renovación de equipo",
    area: "Sistemas",
    amount: 18000,
    urgency: "Alta",
    docsComplete: false,
    evaluatedAt: "2026-10-01T15:00:00Z",
  },
  {
    id: "DEMO-002",
    title: "Reposición de insumos",
    area: "Farmacia",
    amount: 5000,
    urgency: "Media",
    docsComplete: true,
    evaluatedAt: "2026-10-01T14:00:00Z",
  },
  {
    id: "DEMO-003",
    title: "Compra de mobiliario",
    area: "Compras",
    amount: 16000,
    urgency: "Baja",
    docsComplete: true,
    evaluatedAt: "2026-10-01T13:00:00Z",
  },
];
function readRequests(): SavedRequest[] {
  try {
    const stored: unknown = JSON.parse(
      localStorage.getItem(storageKey) || "null",
    );
    if (Array.isArray(stored) && stored.every(isSavedRequest)) return stored;
  } catch {
    /* Fall back to examples if storage is unavailable or invalid. */
  }
  return examples;
}
type FormState = Omit<RequestInput, "amount"> & { amount: string };
const blank: FormState = {
  title: "",
  area: "Farmacia",
  amount: "",
  urgency: "Media",
  docsComplete: true,
};
export default function App() {
  const { t, lang, locale, setLanguage } = useLanguage();
  const currency = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "MXN",
  });
  const [requests, setRequests] = useState(readRequests);
  const [form, setForm] = useState<FormState>(blank);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Todas");
  const [notice, setNotice] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const input = { ...form, amount: Number(form.amount) };
  const error = validateRequest(input);
  const result = error ? null : evaluateRequest(input);
  const visible = requests.filter(
    (r) =>
      (r.title + " " + r.area + " " + t(r.title) + " " + t(r.area))
        .toLocaleLowerCase()
        .includes(query.toLocaleLowerCase()) &&
      (filter === "Todas" || evaluateRequest(r).status === filter),
  );
  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setNotice("");
  }
  function select(request: SavedRequest) {
    setSelectedId(request.id);
    setForm({ ...request, amount: String(request.amount) });
    setSubmitted(false);
    setNotice("");
  }
  function startNew() {
    setSelectedId(null);
    setForm(blank);
    setSubmitted(false);
    setNotice("");
  }
  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (error) return;
    const request: SavedRequest = {
      ...input,
      title: input.title.trim(),
      id: selectedId || crypto.randomUUID(),
      evaluatedAt: new Date().toISOString(),
    };
    const next = [request, ...requests.filter((r) => r.id !== request.id)];
    setRequests(next);
    setSelectedId(request.id);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setNotice("Evaluación guardada en este navegador.");
    } catch {
      setNotice(
        "Evaluación disponible en esta sesión. No se pudo guardar en el navegador.",
      );
    }
  }
  return (
    <div className="app-shell">
      <header className="topbar">
        <a href="#main" className="brand">
          <span className="brand-mark">rc</span> RuleCheck
        </a>
        <span className="environment">
          {t("Demo interactiva · Datos locales")}
        </span>
        <button
          className="language-toggle"
          type="button"
          onClick={() => setLanguage(lang === "es" ? "en" : "es")}
          aria-label={lang === "es" ? "Switch to English" : "Cambiar a español"}
        >
          {lang === "es" ? "EN" : "ES"}
        </button>
        <a
          href="https://github.com/arpwn/rulecheck"
          target="_blank"
          rel="noreferrer"
        >
          {t("Ver código ↗")}{" "}
        </a>
      </header>
      <main id="main" className="container">
        <div className="page-heading">
          <div>
            <p className="eyebrow">{t("OPERACIONES / EVALUACIÓN")}</p>
            <h1>
              {t("Cada solicitud,")} <br />
              <span>{t("una decisión trazable.")}</span>
            </h1>
            <p className="intro">
              {t(
                "Captura, evalúa y consulta los motivos de cada solicitud en un solo lugar.",
              )}{" "}
            </p>
          </div>
          <button className="primary" onClick={startNew}>
            {t("＋ Nueva solicitud")}{" "}
          </button>
        </div>
        <div className="metrics" aria-label={t("Resumen de la bandeja")}>
          {[
            ["Solicitudes", requests.length],
            [
              "Por revisar",
              requests.filter((r) => evaluateRequest(r).status === "Revisar")
                .length,
            ],
            [
              "Para escalar",
              requests.filter((r) => evaluateRequest(r).status === "Escalar")
                .length,
            ],
          ].map(([label, count]) => (
            <div key={label}>
              <span>{t(label)}</span>
              <strong>{count}</strong>
            </div>
          ))}
        </div>
        <div className="workspace">
          <aside className="inbox panel" aria-labelledby="inbox-title">
            <div className="panel-heading">
              <h2 id="inbox-title">{t("Bandeja")}</h2>
              <span className="count">{visible.length}</span>
            </div>
            <p className="muted small">
              {t(
                "Incluye solicitudes de ejemplo identificadas como DEMO.",
              )}{" "}
            </p>
            <label className="sr-only" htmlFor="search">
              {t("Buscar solicitudes")}{" "}
            </label>
            <input
              id="search"
              type="search"
              placeholder={t("Buscar por nombre o área…")}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <label className="sr-only" htmlFor="filter">
              {t("Filtrar por resultado")}{" "}
            </label>
            <select
              id="filter"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              {["Todas", "Sin alertas", "Revisar", "Escalar"].map((v) => (
                <option key={v} value={v}>
                  {t(v)}
                </option>
              ))}
            </select>
            <div className="request-list">
              {visible.length === 0 ? (
                <p className="empty">
                  {t("No hay solicitudes con estos filtros.")}
                </p>
              ) : (
                visible.map((r) => {
                  const evaluation = evaluateRequest(r);
                  return (
                    <button
                      className={`request-item ${selectedId === r.id ? "selected" : ""}`}
                      key={r.id}
                      onClick={() => select(r)}
                      aria-pressed={selectedId === r.id}
                    >
                      <span className="request-meta">
                        {t(r.area)}
                        <span>
                          {r.id.startsWith("DEMO") ? r.id : t("GUARDADA")}
                        </span>
                      </span>
                      <strong>
                        {r.id.startsWith("DEMO") ? t(r.title) : r.title}
                      </strong>
                      <span className="request-bottom">
                        <span>{currency.format(r.amount)}</span>
                        <span className={`badge ${evaluation.tone}`}>
                          {t(evaluation.status)}
                        </span>
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </aside>
          <div className="editor-grid">
            <section className="panel">
              <p className="eyebrow">{t("01 / CAPTURA")}</p>
              <h2>
                {selectedId ? t("Detalle de solicitud") : t("Nueva solicitud")}
              </h2>
              <p className="muted small">
                {t(
                  "El resultado se actualiza mientras completas los datos.",
                )}{" "}
              </p>
              <form onSubmit={save} noValidate>
                <label htmlFor="title">{t("Nombre de la solicitud")}</label>
                <input
                  id="title"
                  required
                  maxLength={100}
                  value={
                    selectedId?.startsWith("DEMO") &&
                    form.title ===
                      requests.find((r) => r.id === selectedId)?.title
                      ? t(form.title)
                      : form.title
                  }
                  placeholder={t("Ej. Reposición de insumos")}
                  onChange={(e) => update("title", e.target.value)}
                />
                <label htmlFor="area">{t("Área")}</label>
                <select
                  id="area"
                  value={form.area}
                  onChange={(e) => update("area", e.target.value as Area)}
                >
                  {areas.map((area) => (
                    <option key={area} value={area}>
                      {t(area)}
                    </option>
                  ))}
                </select>
                <label htmlFor="amount">
                  {t("Monto solicitado")} <span className="muted">MXN</span>
                </label>
                <input
                  id="amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={form.amount}
                  onChange={(e) => update("amount", e.target.value)}
                  placeholder="0.00"
                />
                <label htmlFor="urgency">{t("Urgencia")}</label>
                <select
                  id="urgency"
                  value={form.urgency}
                  onChange={(e) => update("urgency", e.target.value as Urgency)}
                >
                  {["Baja", "Media", "Alta"].map((v) => (
                    <option key={v} value={v}>
                      {t(v)}
                    </option>
                  ))}
                </select>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={form.docsComplete}
                    onChange={(e) => update("docsComplete", e.target.checked)}
                  />{" "}
                  {t("Documentación completa")}{" "}
                </label>
                {submitted && error && (
                  <p className="form-error" role="alert">
                    {t(error)}
                  </p>
                )}
                <button className="primary full" type="submit">
                  {t("Guardar evaluación")} <span>↗</span>
                </button>
                <p className="feedback" role="status">
                  {t(notice)}
                </p>
              </form>
            </section>
            <section
              className="panel result-panel"
              aria-labelledby="result-title"
            >
              <p className="eyebrow">{t("02 / EVALUACIÓN")}</p>
              <div className="panel-heading">
                <h2 id="result-title">{t("Resultado")}</h2>
                {result && (
                  <span className={`badge ${result.tone}`}>
                    {t(result.status)}
                  </span>
                )}
              </div>
              {!result ? (
                <div className="result-placeholder">
                  <span>↗</span>
                  <h3>{t("Todo empieza con una solicitud.")}</h3>
                  <p>
                    {t(
                      "Escribe su nombre y un monto válido para conocer la evaluación.",
                    )}{" "}
                  </p>
                </div>
              ) : (
                <>
                  <div className="score-block">
                    <span className="eyebrow">{t("PUNTUACIÓN DE RIESGO")}</span>
                    <div className={`score ${result.tone}`}>
                      {result.score}
                      <small>/ 100</small>
                    </div>
                    <meter
                      min={0}
                      max={100}
                      value={result.score}
                      aria-label={t("Puntuación de riesgo")}
                    />
                    <p className="muted small">
                      {result.applied.length}{" "}
                      {result.applied.length === 1
                        ? t("regla activa")
                        : t("reglas activas")}{" "}
                      {t("· Política")} {policyVersion}
                    </p>
                  </div>
                  <h3>{t("Siguiente paso")}</h3>
                  <p className={`next-step ${result.tone}`}>
                    {t(result.nextStep)}
                  </p>
                  <h3>{t("Cómo se calculó")}</h3>
                  <p className="muted small">
                    {t(
                      "Los puntos de las reglas activas se suman. Cualquier alerta requiere revisión; desde 60 puntos se escala.",
                    )}{" "}
                  </p>
                  <ul className="rules">
                    {rules.map((rule) => {
                      const active = rule.matches(input);
                      return (
                        <li key={rule.id} className={active ? "active" : ""}>
                          <div>
                            <strong>
                              {active ? "●" : "○"} {t(rule.label)}
                            </strong>
                            <span>{active ? `+${rule.points}` : "0"}</span>
                          </div>
                          <p>{t(rule.explanation)}</p>
                        </li>
                      );
                    })}
                  </ul>
                </>
              )}
            </section>
          </div>
        </div>
        <footer>
          RuleCheck{" "}
          <span>
            {t("Prototipo de flujo de revisión · React + TypeScript")}
          </span>
        </footer>
      </main>
    </div>
  );
}
