// Función que calcula y verifica el dígito verificador
export function validarRut(rut: string): boolean {
    // Limpiar puntos y guión
    const rutLimpio = rut.replace(/\./g, "").replace(/-/g, "");
  
    if (rutLimpio.length < 2) return false;
  
    const cuerpo = rutLimpio.slice(0, -1);
    const dv = rutLimpio.slice(-1).toUpperCase();
  
    if (!/^\d+$/.test(cuerpo)) return false;
  
    // Calcular dígito verificador
    let suma = 0;
    let multiplicador = 2;
  
    for (let i = cuerpo.length - 1; i >= 0; i--) {
      suma += parseInt(cuerpo[i]) * multiplicador;
      multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
    }
  
    const dvEsperado = 11 - (suma % 11);
    const dvCalculado =
      dvEsperado === 11 ? "0" : dvEsperado === 10 ? "K" : String(dvEsperado);
  
    return dv === dvCalculado;
  }
 