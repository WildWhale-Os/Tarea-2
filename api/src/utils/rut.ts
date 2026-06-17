/**
 * Valida un RUT chileno usando el algoritmo Módulo 11.
 * Permite formatos con o sin puntos y con o sin guion.
 */
export function validateRut(rut: string): boolean {
  if (typeof rut !== "string") return false;

  // Limpiar el RUT de puntos y guion
  const cleaned = rut.replace(/[^0-9kK]/g, "");
  if (cleaned.length < 2) return false;

  const body = cleaned.slice(0, -1);
  const dv = cleaned.slice(-1).toUpperCase();

  // Validar que el cuerpo sea numérico
  if (!/^\d+$/.test(body)) return false;

  // Calcular el dígito verificador usando Módulo 11
  let sum = 0;
  let multiplier = 2;
  for (let i = body.length - 1; i >= 0; i--) {
    sum += parseInt(body[i], 10) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }

  const expectedDv = 11 - (sum % 11);
  let expectedDvStr = "";
  if (expectedDv === 11) {
    expectedDvStr = "0";
  } else if (expectedDv === 10) {
    expectedDvStr = "K";
  } else {
    expectedDvStr = expectedDv.toString();
  }

  return dv === expectedDvStr;
}

/**
 * Normaliza y formatea un RUT chileno al formato estandarizado XX.XXX.XXX-X.
 * Se asume que el RUT ya fue previamente validado.
 */
export function formatRut(rut: string): string {
  const cleaned = rut.replace(/[^0-9kK]/g, "");
  const body = cleaned.slice(0, -1);
  const dv = cleaned.slice(-1).toUpperCase();

  let formattedBody = "";
  let count = 0;
  for (let i = body.length - 1; i >= 0; i--) {
    formattedBody = body[i] + formattedBody;
    count++;
    if (count % 3 === 0 && i !== 0) {
      formattedBody = "." + formattedBody;
    }
  }

  return `${formattedBody}-${dv}`;
}
