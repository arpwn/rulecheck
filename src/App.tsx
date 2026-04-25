import { useMemo, useState } from "react";

type EvaluationResult = {
  status: "Aprobado" | "Requiere revisión" | "Riesgo alto";
  score: number;
  reasons: string[];
  nextStep: string;
  summary: string;
};

function evaluateRequest(params: {
  area: string;
  amount: number;
  urgency: string;
  docsComplete: string;
}): EvaluationResult {
  let score = 0;
  const reasons: string[] = [];

  if (params.docsComplete === "no") {
    score += 35;
    reasons.push("La documentación está incompleta.");
  }

  if (params.amount > 10000) {
    score += 20;
    reasons.push("El monto solicitado supera el umbral estándar.");
  }

  if (params.urgency === "alta") {
    score += 15;
    reasons.push("La solicitud fue marcada con urgencia alta.");
  }

  if (params.area === "Compras" && params.amount > 15000) {
    score += 20;
    reasons.push("Compras requiere validación adicional para montos altos.");
  }

  if (params.area === "Sistemas" && params.urgency === "alta") {
    score += 10;
    reasons.push("Las solicitudes urgentes de Sistemas requieren seguimiento prioritario.");
  }

  let status: EvaluationResult["status"] = "Aprobado";
  let nextStep = "La solicitud puede continuar con el flujo normal.";
  let summary = "Validación automática completada sin alertas relevantes.";

  if (score >= 30 && score < 60) {
    status = "Requiere revisión";
    nextStep = "Se recomienda una validación manual antes de continuar.";
    summary = "Se detectaron señales de riesgo moderado.";
  }

  if (score >= 60) {
    status = "Riesgo alto";
    nextStep = "La solicitud debe detenerse y escalarse para revisión prioritaria.";
    summary = "Se detectaron múltiples condiciones de riesgo.";
  }

  if (reasons.length === 0) {
    reasons.push("No se detectaron riesgos relevantes.");
  }

  return { status, score, reasons, nextStep, summary };
}

function getStatusStyles(status: EvaluationResult["status"]) {
  if (status === "Aprobado") {
    return "bg-emerald-100 text-emerald-800 border border-emerald-200";
  }

  if (status === "Requiere revisión") {
    return "bg-amber-100 text-amber-800 border border-amber-200";
  }

  return "bg-rose-100 text-rose-800 border border-rose-200";
}

function getScoreStyles(score: number) {
  if (score < 30) {
    return "text-emerald-600";
  }

  if (score < 60) {
    return "text-amber-500";
  }

  return "text-rose-600";
}

export default function App() {
  const [area, setArea] = useState("Farmacia");
  const [amount, setAmount] = useState("5000");
  const [urgency, setUrgency] = useState("media");
  const [docsComplete, setDocsComplete] = useState("si");

  const result = useMemo(() => {
    return evaluateRequest({
      area,
      amount: Number(amount) || 0,
      urgency,
      docsComplete,
    });
  }, [area, amount, urgency, docsComplete]);

  function resetForm() {
    setArea("Farmacia");
    setAmount("5000");
    setUrgency("media");
    setDocsComplete("si");
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#eef4ff_0%,#f8fafc_100%)] px-6 py-10 text-slate-900">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-700/70">
            Decision Support Tool
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight md:text-5xl">
            RuleCheck
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600">
            Evaluador de solicitudes internas con reglas simples para detectar
            riesgo, priorizar revisión y sugerir el siguiente paso.
          </p>
        </header>

        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-3xl border border-white/70 bg-white/90 p-7 shadow-[0_10px_30px_rgba(15,23,42,0.08)] backdrop-blur">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold">Datos de la solicitud</h2>
              <p className="mt-2 text-sm text-slate-500">
                Completa los campos para ejecutar la validación automática.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Área
                </label>
                <select
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-sky-400"
                >
                  <option value="Farmacia">Farmacia</option>
                  <option value="Sistemas">Sistemas</option>
                  <option value="Compras">Compras</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Monto
                </label>
                <input
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  type="number"
                  placeholder="Ingresa un monto"
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-sky-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Urgencia
                </label>
                <select
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value)}
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-sky-400"
                >
                  <option value="baja">Baja</option>
                  <option value="media">Media</option>
                  <option value="alta">Alta</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  ¿Documentación completa?
                </label>
                <select
                  value={docsComplete}
                  onChange={(e) => setDocsComplete(e.target.value)}
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-sky-400"
                >
                  <option value="si">Sí</option>
                  <option value="no">No</option>
                </select>
              </div>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
              >
                Reiniciar
              </button>
            </div>
          </section>

          <section className="rounded-3xl border border-white/70 bg-white/90 p-7 shadow-[0_10px_30px_rgba(15,23,42,0.08)] backdrop-blur">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold">Resultado</h2>
                <p className="mt-2 text-sm text-slate-500">{result.summary}</p>
              </div>

              <span
                className={`rounded-full px-4 py-2 text-sm font-semibold ${getStatusStyles(
                  result.status
                )}`}
              >
                {result.status}
              </span>
            </div>

            <div className="mt-6 rounded-3xl bg-slate-50 p-6">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-slate-500">
                Score de riesgo
              </p>
              <div className="mt-3 flex items-end justify-between gap-4">
                <p className={`text-5xl font-bold ${getScoreStyles(result.score)}`}>
                  {result.score}
                </p>
                <p className="text-sm text-slate-500">
                  {result.reasons.length} regla{result.reasons.length === 1 ? "" : "s"} activada
                  {result.reasons.length === 1 ? "" : "s"}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
                Motivos
              </h3>

              <ul className="mt-4 space-y-3">
                {result.reasons.map((reason) => (
                  <li
                    key={reason}
                    className="rounded-2xl bg-slate-50 px-4 py-4 text-sm leading-6 text-slate-700"
                  >
                    {reason}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6">
              <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
                Siguiente paso
              </h3>
              <p className="mt-4 rounded-2xl bg-slate-50 px-4 py-4 text-sm leading-6 text-slate-700">
                {result.nextStep}
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
