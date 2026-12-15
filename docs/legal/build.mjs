// Turns the legal Markdown files into the static pages we host: `node docs/legal/build.mjs`.
// Supports only what those files use: headings, bold, bullet lists and paragraphs.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const OUT = new URL('./site/', import.meta.url);

const inline = (text) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

function block(text) {
  const heading = text.match(/^(#{1,3}) (.+)$/);
  if (heading) {
    const level = heading[1].length;
    return `<h${level}>${inline(heading[2])}</h${level}>`;
  }
  const lines = text.split('\n');
  if (lines.every((line) => line.startsWith('- '))) {
    return `<ul>${lines.map((line) => `<li>${inline(line.slice(2))}</li>`).join('')}</ul>`;
  }
  return `<p>${lines.map(inline).join('<br>')}</p>`;
}

function page(lang, name) {
  const source = readFileSync(
    new URL(`./${name}.${lang}.md`, import.meta.url),
    'utf8',
  ).trim();
  const title = source.split('\n')[0].replace(/^# /, '');
  const other = lang === 'ka' ? 'en' : 'ka';
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${inline(title)}</title>
<style>
:root { color-scheme: light dark; }
body { max-width: 680px; margin: 0 auto; padding: 24px 16px 48px; font: 16px/1.6 system-ui, sans-serif; }
h1 { font-size: 1.5rem; line-height: 1.3; }
h2 { font-size: 1.15rem; margin-top: 2em; }
</style>
</head>
<body>
<nav><a href="${name}-${other}.html">${other === 'ka' ? 'ქართული' : 'English'}</a></nav>
${source
  .split(/\n{2,}/)
  .map(block)
  .join('\n')}
</body>
</html>
`;
}

mkdirSync(OUT, { recursive: true });
for (const name of ['privacy', 'terms', 'delete-account']) {
  for (const lang of ['ka', 'en']) {
    writeFileSync(new URL(`${name}-${lang}.html`, OUT), page(lang, name));
  }
}
