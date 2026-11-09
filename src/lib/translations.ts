export type Language = "es" | "en";
export const translations: Record<Language, Record<string, string>> = {
  en: {
    "01 / CAPTURA": "01 / REQUEST DETAILS",
    "02 / EVALUACIÓN": "02 / EVALUATION",
    Bandeja: "Inbox",
    "Buscar por nombre o área…": "Search by name or department…",
    "Buscar solicitudes": "Search requests",
    "Cada solicitud,": "Every request,",
    "Captura, evalúa y consulta los motivos de cada solicitud en un solo lugar.":
      "Capture, evaluate, and understand each request in one place.",
    "Cómo se calculó": "How it was calculated",
    "Demo interactiva · Datos locales": "Interactive demo · Local data",
    "Detalle de solicitud": "Request details",
    "Documentación completa": "Documentation complete",
    "Ej. Reposición de insumos": "E.g. Supply replenishment",
    "El resultado se actualiza mientras completas los datos.":
      "The result updates as you fill in the details.",
    "Escribe su nombre y un monto válido para conocer la evaluación.":
      "Enter a name and a valid amount to see the evaluation.",
    Estado: "Status",
    "Estado de {0}": "Status of {0}",
    "Filtrar por resultado": "Filter by outcome",
    GUARDADA: "SAVED",
    "Guardar evaluación": "Save evaluation",
    "Incluye solicitudes de ejemplo identificadas como DEMO.":
      "Includes sample requests marked DEMO.",
    "Los puntos de las reglas activas se suman. Cualquier alerta requiere revisión; desde 60 puntos se escala.":
      "Active rule points are added together. Any alert requires review; scores of 60 or more require escalation.",
    "Monto solicitado": "Requested amount",
    "No hay solicitudes con estos filtros.": "No requests match these filters.",
    "Nombre de la solicitud": "Request name",
    "Nueva solicitud": "New request",
    "OPERACIONES / EVALUACIÓN": "OPERATIONS / EVALUATION",
    "PUNTUACIÓN DE RIESGO": "RISK SCORE",
    "Prototipo de flujo de revisión · React + TypeScript":
      "Review workflow prototype · React + TypeScript",
    "Puntuación de riesgo": "Risk score",
    Resultado: "Outcome",
    "Resumen de la bandeja": "Inbox summary",
    "Siguiente paso": "Next step",
    "Todo empieza con una solicitud.": "It starts with a request.",
    Urgencia: "Urgency",
    "Ver código ↗": "Source code ↗",
    de: "of",
    "regla activa": "active rule",
    "reglas activas": "active rules",
    resultado: "result",
    "una decisión trazable.": "a traceable decision.",
    "· Política": "· Policy",
    Área: "Department",
    "＋ Nueva solicitud": "＋ New request",
    Todas: "All",
    Farmacia: "Pharmacy",
    Sistemas: "IT",
    Compras: "Purchasing",
    Baja: "Low",
    Media: "Medium",
    Alta: "High",
    "Sin alertas": "No alerts",
    Revisar: "Review",
    Escalar: "Escalate",
    Solicitudes: "Requests",
    "Por revisar": "To review",
    "Para escalar": "To escalate",
    "Documentación incompleta": "Incomplete documentation",
    "Se requiere reunir los documentos antes de continuar.":
      "Collect the documents before proceeding.",
    "Monto mayor a $10,000 MXN": "Amount above MX$10,000",
    "Los montos por encima del umbral requieren revisión.":
      "Amounts above the threshold require review.",
    "Urgencia alta": "High urgency",
    "La urgencia aumenta la prioridad de revisión.":
      "Urgency increases the review priority.",
    "Compras por más de $15,000 MXN": "Purchases above MX$15,000",
    "Se suma una validación adicional para compras de mayor monto.":
      "An additional review applies to larger purchases.",
    "Sistemas con urgencia alta": "High-urgency IT request",
    "Se suma seguimiento prioritario al criterio general de urgencia.":
      "Priority follow-up is added to the general urgency rule.",
    "Escribe un nombre para identificar la solicitud.":
      "Enter a name to identify the request.",
    "El monto debe ser mayor que cero.":
      "The amount must be greater than zero.",
    "Revisa los datos de la solicitud.": "Check the request details.",
    "Detener el avance y escalar a una revisión prioritaria.":
      "Pause the request and escalate it for priority review.",
    "Validar los motivos señalados antes de continuar.":
      "Review the highlighted reasons before proceeding.",
    "Continuar con el flujo habitual de revisión.":
      "Continue with the usual review workflow.",
    "Evaluación guardada en este navegador.":
      "Evaluation saved in this browser.",
    "Evaluación disponible en esta sesión. No se pudo guardar en el navegador.":
      "Evaluation available for this session. It could not be saved in the browser.",
    "Renovación de equipo": "Equipment renewal",
    "Reposición de insumos": "Supply replenishment",
    "Compra de mobiliario": "Furniture purchase",
  },
  es: {},
};
export function translate(
  value: string | number | null | undefined,
  lang: Language,
  parameters: (string | number)[] = [],
): string {
  const key = String(value ?? "");

  const text = translations[lang][key] ?? key;
  return text.replace(/\{(\d+)\}/g, (token, index) =>
    parameters[Number(index)] === undefined
      ? token
      : String(parameters[Number(index)]),
  );
}
