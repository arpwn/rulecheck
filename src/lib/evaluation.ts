export const areas = ["Farmacia", "Sistemas", "Compras"] as const;
export type Area = (typeof areas)[number];
export type Urgency = "Baja" | "Media" | "Alta";
export type RequestInput = {
  title: string;
  area: Area;
  amount: number;
  urgency: Urgency;
  docsComplete: boolean;
};
export type SavedRequest = RequestInput & { id: string; evaluatedAt: string };
export const policyVersion = "1.0";
export const rules = [
  {
    id: "docs",
    label: "Documentación incompleta",
    explanation: "Se requiere reunir los documentos antes de continuar.",
    points: 35,
    matches: (r: RequestInput) => !r.docsComplete,
  },
  {
    id: "amount",
    label: "Monto mayor a $10,000 MXN",
    explanation: "Los montos por encima del umbral requieren revisión.",
    points: 20,
    matches: (r: RequestInput) => r.amount > 10000,
  },
  {
    id: "urgency",
    label: "Urgencia alta",
    explanation: "La urgencia aumenta la prioridad de revisión.",
    points: 15,
    matches: (r: RequestInput) => r.urgency === "Alta",
  },
  {
    id: "purchases",
    label: "Compras por más de $15,000 MXN",
    explanation:
      "Se suma una validación adicional para compras de mayor monto.",
    points: 20,
    matches: (r: RequestInput) => r.area === "Compras" && r.amount > 15000,
  },
  {
    id: "systems",
    label: "Sistemas con urgencia alta",
    explanation:
      "Se suma seguimiento prioritario al criterio general de urgencia.",
    points: 10,
    matches: (r: RequestInput) => r.area === "Sistemas" && r.urgency === "Alta",
  },
];
export function validateRequest(r: RequestInput): string | null {
  if (!r.title.trim())
    return "Escribe un nombre para identificar la solicitud.";
  if (!Number.isFinite(r.amount) || r.amount <= 0)
    return "El monto debe ser mayor que cero.";
  if (
    !areas.includes(r.area) ||
    !["Baja", "Media", "Alta"].includes(r.urgency) ||
    typeof r.docsComplete !== "boolean"
  )
    return "Revisa los datos de la solicitud.";
  return null;
}
export function evaluateRequest(r: RequestInput) {
  const error = validateRequest(r);
  if (error) throw new Error(error);
  const applied = rules.filter((rule) => rule.matches(r));
  const score = applied.reduce((total, rule) => total + rule.points, 0);
  const status =
    score === 0 ? "Sin alertas" : score < 60 ? "Revisar" : "Escalar";
  const nextStep =
    status === "Escalar"
      ? "Detener el avance y escalar a una revisión prioritaria."
      : status === "Revisar"
        ? "Validar los motivos señalados antes de continuar."
        : "Continuar con el flujo habitual de revisión.";
  return {
    score,
    status,
    nextStep,
    applied,
    tone:
      status === "Escalar"
        ? "danger"
        : status === "Revisar"
          ? "warning"
          : "success",
  };
}
export function isSavedRequest(value: unknown): value is SavedRequest {
  if (!value || typeof value !== "object") return false;
  const r = value as SavedRequest;
  return (
    typeof r.title === "string" &&
    typeof r.amount === "number" &&
    typeof r.id === "string" &&
    typeof r.evaluatedAt === "string" &&
    Number.isFinite(Date.parse(r.evaluatedAt)) &&
    validateRequest(r) === null
  );
}
