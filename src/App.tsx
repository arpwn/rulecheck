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
const currency = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});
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
      (r.title + " " + r.area)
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
        <span className="environment">Demo interactiva · Datos locales</span>
        <a
          href="https://github.com/arpwn/rulecheck"
          target="_blank"
          rel="noreferrer"
        >
          Ver código ↗
        </a>
      </header>
      <main id="main" className="container">
        <div className="page-heading">
          <div>
            <p className="eyebrow">OPERACIONES / EVALUACIÓN</p>
            <h1>
              Cada solicitud,
              <br />
              <span>una decisión trazable.</span>
            </h1>
            <p className="intro">
              Captura, evalúa y consulta los motivos de cada solicitud en un
              solo lugar.
            </p>
          </div>
          <button className="primary" onClick={startNew}>
            ＋ Nueva solicitud
          </button>
        </div>
        <div className="metrics" aria-label="Resumen de la bandeja">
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
              <span>{label}</span>
              <strong>{count}</strong>
            </div>
          ))}
        </div>
        <div className="workspace">
          <aside className="inbox panel" aria-labelledby="inbox-title">
            <div className="panel-heading">
              <h2 id="inbox-title">Bandeja</h2>
              <span className="count">{visible.length}</span>
            </div>
            <p className="muted small">
              Incluye solicitudes de ejemplo identificadas como DEMO.
            </p>
            <label className="sr-only" htmlFor="search">
              Buscar solicitudes
            </label>
            <input
              id="search"
              type="search"
              placeholder="Buscar por nombre o área…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <label className="sr-only" htmlFor="filter">
              Filtrar por resultado
            </label>
            <select
              id="filter"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              {["Todas", "Sin alertas", "Revisar", "Escalar"].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
            <div className="request-list">
              {visible.length === 0 ? (
                <p className="empty">No hay solicitudes con estos filtros.</p>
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
                        {r.area}
                        <span>
                          {r.id.startsWith("DEMO") ? r.id : "GUARDADA"}
                        </span>
                      </span>
                      <strong>{r.title}</strong>
                      <span className="request-bottom">
                        <span>{currency.format(r.amount)}</span>
                        <span className={`badge ${evaluation.tone}`}>
                          {evaluation.status}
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
              <p className="eyebrow">01 / CAPTURA</p>
              <h2>{selectedId ? "Detalle de solicitud" : "Nueva solicitud"}</h2>
              <p className="muted small">
                El resultado se actualiza mientras completas los datos.
              </p>
              <form onSubmit={save} noValidate>
                <label htmlFor="title">Nombre de la solicitud</label>
                <input
                  id="title"
                  required
                  maxLength={100}
                  value={form.title}
                  placeholder="Ej. Reposición de insumos"
                  onChange={(e) => update("title", e.target.value)}
                />
                <label htmlFor="area">Área</label>
                <select
                  id="area"
                  value={form.area}
                  onChange={(e) => update("area", e.target.value as Area)}
                >
                  {areas.map((area) => (
                    <option key={area}>{area}</option>
                  ))}
                </select>
                <label htmlFor="amount">
                  Monto solicitado <span className="muted">MXN</span>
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
                <label htmlFor="urgency">Urgencia</label>
                <select
                  id="urgency"
                  value={form.urgency}
                  onChange={(e) => update("urgency", e.target.value as Urgency)}
                >
                  {["Baja", "Media", "Alta"].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={form.docsComplete}
                    onChange={(e) => update("docsComplete", e.target.checked)}
                  />{" "}
                  Documentación completa
                </label>
                {submitted && error && (
                  <p className="form-error" role="alert">
                    {error}
                  </p>
                )}
                <button className="primary full" type="submit">
                  Guardar evaluación <span>↗</span>
                </button>
                <p className="feedback" role="status">
                  {notice}
                </p>
              </form>
            </section>
            <section
              className="panel result-panel"
              aria-labelledby="result-title"
            >
              <p className="eyebrow">02 / EVALUACIÓN</p>
              <div className="panel-heading">
                <h2 id="result-title">Resultado</h2>
                {result && (
                  <span className={`badge ${result.tone}`}>
                    {result.status}
                  </span>
                )}
              </div>
              {!result ? (
                <div className="result-placeholder">
                  <span>↗</span>
                  <h3>Todo empieza con una solicitud.</h3>
                  <p>
                    Escribe su nombre y un monto válido para conocer la
                    evaluación.
                  </p>
                </div>
              ) : (
                <>
                  <div className="score-block">
                    <span className="eyebrow">PUNTUACIÓN DE RIESGO</span>
                    <div className={`score ${result.tone}`}>
                      {result.score}
                      <small>/ 100</small>
                    </div>
                    <meter
                      min={0}
                      max={100}
                      value={result.score}
                      aria-label="Puntuación de riesgo"
                    />
                    <p className="muted small">
                      {result.applied.length}{" "}
                      {result.applied.length === 1
                        ? "regla activa"
                        : "reglas activas"}{" "}
                      · Política {policyVersion}
                    </p>
                  </div>
                  <h3>Siguiente paso</h3>
                  <p className={`next-step ${result.tone}`}>
                    {result.nextStep}
                  </p>
                  <h3>Cómo se calculó</h3>
                  <p className="muted small">
                    Los puntos de las reglas activas se suman. Cualquier alerta
                    requiere revisión; desde 60 puntos se escala.
                  </p>
                  <ul className="rules">
                    {rules.map((rule) => {
                      const active = rule.matches(input);
                      return (
                        <li key={rule.id} className={active ? "active" : ""}>
                          <div>
                            <strong>
                              {active ? "●" : "○"} {rule.label}
                            </strong>
                            <span>{active ? `+${rule.points}` : "0"}</span>
                          </div>
                          <p>{rule.explanation}</p>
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
          <span>Prototipo de flujo de revisión · React + TypeScript</span>
        </footer>
      </main>
    </div>
  );
}
