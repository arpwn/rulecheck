import test from "node:test";
import assert from "node:assert/strict";
import {
  evaluateRequest,
  validateRequest,
  isSavedRequest,
} from "../src/lib/evaluation.ts";
const input = {
  title: "Solicitud",
  area: "Farmacia",
  amount: 5000,
  urgency: "Media",
  docsComplete: true,
};
test("una solicitud sin condiciones activas tiene cero reglas y cero puntos", () => {
  const result = evaluateRequest(input);
  assert.equal(result.status, "Sin alertas");
  assert.equal(result.score, 0);
  assert.equal(result.applied.length, 0);
});
test("los umbrales son estrictos y cualquier alerta exige revisión", () => {
  assert.equal(evaluateRequest({ ...input, amount: 10000 }).score, 0);
  assert.equal(
    evaluateRequest({ ...input, amount: 10000.01 }).status,
    "Revisar",
  );
  assert.equal(
    evaluateRequest({ ...input, area: "Compras", amount: 15000 }).score,
    20,
  );
  assert.equal(
    evaluateRequest({ ...input, area: "Compras", amount: 15000.01 }).score,
    40,
  );
});
test("las condiciones acumuladas explican exactamente la puntuación", () => {
  const result = evaluateRequest({
    ...input,
    area: "Compras",
    amount: 20000,
    urgency: "Alta",
    docsComplete: false,
  });
  assert.equal(result.score, 90);
  assert.equal(result.status, "Escalar");
  assert.equal(
    result.applied.reduce((sum, rule) => sum + rule.points, 0),
    result.score,
  );
});
test("una solicitud inválida nunca se presenta como aprobada", () => {
  for (const amount of [0, -1, NaN, Infinity])
    assert.throws(() => evaluateRequest({ ...input, amount }));
  assert.ok(validateRequest({ ...input, title: " " }));
  assert.equal(
    isSavedRequest({ ...input, id: "a", evaluatedAt: "invalid" }),
    false,
  );
  assert.equal(isSavedRequest(null), false);
});
