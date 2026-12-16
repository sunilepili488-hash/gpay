// Turns pasted SVG code into a safe data URL. The result is only ever rendered
// through <img>, never innerHTML.
export function svgToDataUrl(code) {
  let svg = String(code || "").trim();
  if (!svg) return null;

  svg = svg.replace(/<script[\s\S]*?<\/script>/gi, "");
  svg = svg.replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "");
  svg = svg.replace(/\son[a-z]+\s*=\s*"[^"]*"/gi,"");
  svg = svg.replace(/\son[a-z]+\s*=\s*'[^']*'/gi, "");
  svg = svg.replace(/\s(href|xlink:href)\s*=\s*"(?!#)[^"]*"/gi,"");
  svg = svg.replace(/\s(href|xlink:href)\s*=\s*'(?!#)[^']*'/gi, "");

  if (!/<svg[\s\S]*<\/svg>/i.test(svg)) return null;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
