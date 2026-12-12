export function fold(value: string) {
  return value.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/gu, "").replaceAll("ı", "i").replaceAll("ß", "ss");
}

export function sentenceCount(text: string) {
  // Full-width stops do not require spaces. Keep dots inside decimals intact.
  return Math.max(1, text.split(/(?:[。！？]+|[.!?]+(?=\s|$))[”’"」』]*/u).filter(part => part.trim()).length);
}
