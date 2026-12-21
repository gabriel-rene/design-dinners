const DATETIME_LOCAL = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

/** Admin "Hora de cierre" (datetime-local, Puerto Rico time) → UTC ISO. Optional. */
export function parseEndDate(
  raw: unknown,
  startIso: string,
): { value: string | null } | { error: string } {
  const text = String(raw ?? "").trim();
  if (!text) return { value: null };
  // Date alone is too lenient: V8 reads words like "mañana" as a month.
  const end = new Date(DATETIME_LOCAL.test(text) ? `${text}:00-04:00` : NaN);
  if (Number.isNaN(end.getTime())) return { error: "La hora de cierre no es válida." };
  if (end.getTime() <= new Date(startIso).getTime()) {
    return { error: "La hora de cierre debe ser después del comienzo." };
  }
  return { value: end.toISOString() };
}
