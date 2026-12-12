export function fold(value: string) {
  return value.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/gu, "").replaceAll("ı", "i").replaceAll("ß", "ss");
}
