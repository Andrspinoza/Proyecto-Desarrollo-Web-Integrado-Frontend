const PALABRA = "\\p{Lu}(\\p{Ll}+|\\p{Ll}*'\\p{Lu}\\p{Ll}+)";
const PALABRAS_CON_MAYUSCULA = new RegExp(`^${PALABRA}( ${PALABRA})*$`, 'u');

function capitalizar(parte: string): string {
  return parte.charAt(0).toLocaleUpperCase('es') + parte.slice(1).toLocaleLowerCase('es');
}

export function formatearNombre(valor: string): string {
  return valor
    .replace(/[’‘`´]/g, "'")
    .replace(/[^\p{L} ']/gu, '')
    .replace(/'{2,}/g, "'")
    .replace(/ {2,}/g, ' ')
    .replace(/^[ ']+/, '')
    .split(' ')
    .map((palabra) => palabra.split("'").map(capitalizar).join("'"))
    .join(' ');
}

export function nombreValido(valor: string): boolean {
  return PALABRAS_CON_MAYUSCULA.test(valor.trim());
}
