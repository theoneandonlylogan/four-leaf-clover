const PUNCT = /[\u2018\u2019\u201c\u201d'".,/#!$%^&*;:{}=\-_`~()[\]?!]/g;

export function normalizeAnswer(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(PUNCT, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^the\s+/, "")
    .replace(/^a\s+/, "")
    .replace(/^an\s+/, "");
}

export function titlesClose(a: string, b: string): boolean {
  const na = normalizeAnswer(a);
  const nb = normalizeAnswer(b);
  return na === nb || na.includes(nb) || nb.includes(na);
}
