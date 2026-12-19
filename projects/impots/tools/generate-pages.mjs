// Generates the Angular page templates, the state model and the left menu of the
// "impots" project from the official simulator page.
//
// Usage, from the workspace root, after downloading the official files
// (complet/index.htm and js/calc.js of https://simulateur-ir-ifi.impots.gouv.fr/calcul_impot/2027/):
//   node projects/impots/tools/generate-pages.mjs index.htm calc.js projects/impots/src/app/features/simulateur
// parse5 comes with the Angular tooling already in node_modules.
//
// The official page is a single document with one hidden <div id="pNN"> per step.
// Each step becomes a page component whose template is the original markup, where
// every named input is bound with [field] to the signal form built on the state.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { withoutSimulator } from './without-simulator.mjs';
import { join } from 'node:path';
import { parseFragment, serializeOuter } from 'parse5';

const [, , htmlPath, calcJsPath, outDir] = process.argv;
if (!htmlPath || !calcJsPath || !outDir) {
  console.error('Usage: node generate-pages.mjs <index.htm> <calc.js> <outDir>');
  process.exit(1);
}

const OFFICIAL_BASE = 'https://simulateur-ir-ifi.impots.gouv.fr/calcul_impot/2027';

// Order of the steps, as the official simulator chains them.
// choice: id of the checkbox of the "rubriques" step that enables the page.
export const PAGES = [
  { id: 'p01', slug: 'etat-civil', key: 'etatCivil', menu: 'm01', cls: 'EtatCivil' },
  { id: 'p02', slug: 'rubriques', key: 'rubriques', menu: 'm02', cls: 'Rubriques' },
  { id: 'p03', slug: 'traitements-salaires', key: 'traitementsSalaires', menu: 'm03', choice: 'revenu1', cls: 'TraitementsSalaires' },
  { id: 'p04', slug: 'pensions', key: 'pensions', menu: 'm04', choice: 'revenu2', cls: 'Pensions' },
  { id: 'p05', slug: 'autres-revenus', key: 'autresRevenus', menu: 'm05', choice: 'revenu3', cls: 'AutresRevenus' },
  { id: 'p06', slug: 'capitaux-mobiliers', key: 'capitauxMobiliers', menu: 'm06', choice: 'revenu4', cls: 'CapitauxMobiliers' },
  { id: 'p07', slug: 'plus-values', key: 'plusValues', menu: 'm07', choice: 'revenu5', cls: 'PlusValues' },
  { id: 'p07b', slug: 'plus-values-exceptionnelles', key: 'plusValuesExceptionnelles', menu: 'm07b', choice: 'pvexcep', cls: 'PlusValuesExceptionnelles' },
  { id: 'p08', slug: 'revenus-fonciers', key: 'revenusFonciers', menu: 'm08', choice: 'revenu6', cls: 'RevenusFonciers' },
  { id: 'p09', slug: 'micro-entrepreneur', key: 'microEntrepreneur', menu: 'm09', choice: 'revenu14', cls: 'MicroEntrepreneur' },
  { id: 'p10', slug: 'revenus-agricoles', key: 'revenusAgricoles', menu: 'm10', choice: 'revenu8', cls: 'RevenusAgricoles' },
  { id: 'p11', slug: 'bic-professionnels', key: 'bicProfessionnels', menu: 'm11', choice: 'revenu9', cls: 'BicProfessionnels' },
  { id: 'p12', slug: 'bic-non-professionnels', key: 'bicNonProfessionnels', menu: 'm12', choice: 'revenu10', cls: 'BicNonProfessionnels' },
  { id: 'p12b', slug: 'locations-meublees', key: 'locationsMeublees', menu: 'm12b', choice: 'revenu12b', cls: 'LocationsMeublees' },
  { id: 'p13', slug: 'bnc-professionnels', key: 'bncProfessionnels', menu: 'm13', choice: 'revenu11', cls: 'BncProfessionnels' },
  { id: 'p14', slug: 'bnc-non-professionnels', key: 'bncNonProfessionnels', menu: 'm14', choice: 'revenu12', cls: 'BncNonProfessionnels' },
  { id: 'p15', slug: 'prelevements-sociaux', key: 'prelevementsSociaux', menu: 'm15', choice: 'revenu13', cls: 'PrelevementsSociaux' },
  { id: 'p16', slug: 'charges', key: 'charges', menu: 'm16', choice: 'charge1', cls: 'Charges' },
  { id: 'p17', slug: 'reductions-credits', key: 'reductionsCredits', menu: 'm17', choice: 'charge2', cls: 'ReductionsCredits' },
  { id: 'p18', slug: 'outre-mer', key: 'outreMer', menu: 'm18', choice: 'charge3', cls: 'OutreMer' },
  { id: 'p20', slug: 'hauts-revenus', key: 'hautsRevenus', menu: 'm20', choice: 'pageCDHR', cls: 'HautsRevenus' },
  { id: 'pagePas', slug: 'prelevement-a-la-source', key: 'prelevementSource', menu: 'mpagePas', cls: 'PrelevementSource' },
];

// ---------------------------------------------------------------- inputs
const html = new TextDecoder('iso-8859-15').decode(readFileSync(htmlPath));
const calcJs = new TextDecoder('iso-8859-15').decode(readFileSync(calcJsPath));

// Help links: class "aide-xxx" opens a popup on ../aides/... (wired in calc.js).
const helpLinks = new Map();
for (const m of calcJs.matchAll(
  /addEventListerForQueries\("\.(aide-[^"]+)",\s*function\(\)\s*\{\s*popup\('\.\.\/([^']+)',\s*(\d+),\s*(\d+)\)/g,
)) {
  helpLinks.set(m[1], { url: `${OFFICIAL_BASE}/${m[2]}`, w: +m[3], h: +m[4] });
}
function helpFor(cls) {
  if (helpLinks.has(cls)) return helpLinks.get(cls);
  // Same naming rule as calc.js: aide-<page>-<anchor>.
  const [, page, anchor] = cls.match(/^aide-([^-]+(?:_[^-]+)*)(?:-(.+))?$/) ?? [];
  return {
    url: `${OFFICIAL_BASE}/aides/${page ?? cls.slice(5)}.htm${anchor ? '#' + anchor : ''}`,
    w: 500,
    h: 350,
  };
}

const doc = parseFragment(html.slice(html.indexOf('<body'), html.lastIndexOf('</body>')).replace(/^<body[^>]*>/, ''));

function* walk(node) {
  yield node;
  for (const child of node.childNodes ?? []) yield* walk(child);
  if (node.content) yield* walk(node.content);
}
const attr = (node, name) => node.attrs?.find((a) => a.name === name)?.value;
const setAttr = (node, name, value) => {
  const a = node.attrs.find((x) => x.name === name);
  if (a) a.value = value;
  else node.attrs.push({ name, value });
};
const removeAttr = (node, ...names) => {
  node.attrs = node.attrs.filter((a) => !names.includes(a.name));
};
const byId = (id) => [...walk(doc)].find((n) => attr(n, 'id') === id);
const hasClass = (node, cls) => (attr(node, 'class') ?? '').split(/\s+/).includes(cls);

// ---------------------------------------------------------------- transform
function escapeText(text) {
  return text.replace(/[{}@]/g, (c) => ({ '{': "{{ '{' }}", '}': "{{ '}' }}", '@': '&#64;' })[c]);
}

/** Rewrites one subtree in place so it can be used as an Angular template. */
function transform(root, stateKey, fields) {
  for (const node of [...walk(root)]) {
    if (node.nodeName === '#text') {
      node.value = escapeText(node.value);
      continue;
    }
    if (!node.attrs) continue;

    for (const a of ['src', 'background']) {
      const v = attr(node, a);
      if (v?.startsWith('../_gfx/')) setAttr(node, a, v.replace('../_gfx/', 'gfx/'));
    }

    if (node.nodeName === 'form') {
      removeAttr(node, 'method', 'action', 'name');
      setAttr(node, 'novalidate', '');
      setAttr(node, '(submit)', '$event.preventDefault()');
    }

    if (node.nodeName === 'input') {
      const type = attr(node, 'type') ?? 'text';
      const name = attr(node, 'name');
      if (type === 'button' && /^bouton/.test(attr(node, 'id') ?? '')) {
        // Hidden focus targets of the official page: not needed.
        node.parentNode.childNodes = node.parentNode.childNodes.filter((c) => c !== node);
        continue;
      }
      if (!name || !stateKey || type === 'hidden' || type === 'button') continue;

      const field = fields.get(name) ?? { name, type, default: type === 'checkbox' ? false : '' };
      if (type === 'radio') {
        if (attr(node, 'checked') !== undefined) field.default = attr(node, 'value');
        field.options = [...(field.options ?? []), attr(node, 'value')];
      } else if (type === 'checkbox') {
        field.default = attr(node, 'checked') !== undefined;
        field.checkedValue = attr(node, 'value') ?? '1';
        removeAttr(node, 'value');
      } else {
        field.default = attr(node, 'value') ?? '';
        field.maxlength = attr(node, 'maxlength') ? +attr(node, 'maxlength') : undefined;
        field.title = attr(node, 'title');
        removeAttr(node, 'value');
      }
      if (type !== 'radio') {
        // [field] owns maxlength: it comes from the maxLength rule of the schema.
        removeAttr(node, 'maxlength');
      }
      field.id = field.id ?? attr(node, 'id');
      fields.set(name, field);
      removeAttr(node, 'checked', 'name');
      setAttr(node, 'data-field', `${stateKey}.${name}`);
      setAttr(node, '[field]', `form.${stateKey}.${name}`);
    }

    if (node.nodeName === 'a') {
      const href = attr(node, 'href');
      const cls = (attr(node, 'class') ?? '').split(/\s+/).find(Boolean);
      if (hasClass(node, 'page-precedente')) {
        setAttr(node, 'href', '#');
        setAttr(node, '(click)', 'nav.previous($event)');
      } else if (cls === 'suitePAS') {
        // Last step: "Valider" instead of the "suite" image (the calculation step p19 is not generated).
        setAttr(node, 'href', '#');
        setAttr(node, '(click)', 'nav.valider($event)');
        node.childNodes = [{ nodeName: '#text', value: 'Valider', parentNode: node }];
      } else if (cls && /^suite/.test(cls)) {
        setAttr(node, 'href', '#');
        setAttr(node, '(click)', 'nav.next($event)');
      } else if (cls?.startsWith('aide-')) {
        const help = helpFor(cls);
        setAttr(node, 'href', help.url);
        setAttr(node, 'target', '_blank');
        setAttr(node, '(click)', `nav.popup($event, '${help.url}', ${help.w}, ${help.h})`);
      } else if (href?.startsWith('#') && href.length > 1) {
        setAttr(node, '(click)', `nav.scrollTo($event, '${href.slice(1)}')`);
      } else if (attr(node, 'id') === 'debut') {
        setAttr(node, 'href', '#');
        setAttr(node, '(click)', 'nav.restart($event)');
      }
    }

    if (attr(node, 'id') === 'fwtext') {
      setAttr(node, '#recherche', '');
      setAttr(node, '(focus)', 'nav.searchFocus(recherche)');
      setAttr(node, '(blur)', 'nav.searchBlur(recherche)');
      setAttr(node, '(keydown.enter)', 'nav.find(recherche)');
    }
    if (attr(node, 'id') === 'btnnext') {
      setAttr(node, '(click)', 'nav.find(recherche)');
    }

    if (attr(node, 'id') === 'champdec2') {
      node.childNodes = [
        { nodeName: '#text', value: "{{ conjointObligatoire() ? '(champ obligatoire)' : '' }}", parentNode: node },
      ];
    }
  }
}

// ---------------------------------------------------------------- line height
// The official page uses the XHTML 1.0 Transitional doctype, i.e. the "almost standards"
// mode, where a line box only gets the strut of an element (root block or inline box)
// that holds text itself. index.html uses <!DOCTYPE html> (Vite rejects the old one),
// so the same rule is rebuilt with classes styled in line-height-quirk.css:
//   lq   element without text of its own: no strut (line-height 0), its children get theirs back;
//   lq0  table cell without any text, holding only images and links: no font metrics at all;
//   lqs  empty span put before a <br> that starts its line, which keeps a strut in that mode.
const NO_STRUT_SKIP = new Set(['img', 'input', 'select', 'textarea', 'button', 'br', 'option', 'script', 'style']);
const INLINE_ONLY = new Set(['img', 'a', 'span', 'b', 'strong', 'em', 'i', 'font', 'small', 'u']);
const BLOCK_TAGS = new Set([
  'table', 'tbody', 'thead', 'tfoot', 'tr', 'td', 'th', 'caption', 'div', 'p', 'form', 'ul', 'ol', 'li', 'dl', 'dt', 'dd',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'center', 'hr', 'blockquote', 'pre', 'fieldset', 'address',
]);
const isText = (n) => n.nodeName === '#text' && /[^ \t\n\r\f]/.test(n.value);
const isElement = (n) => !!n.tagName;
const isBlockBox = (n) =>
  isElement(n) && !hasClass(n, 'display-none') && (BLOCK_TAGS.has(n.tagName) || hasClass(n, 'display-block') || hasClass(n, 'pos-absolute'));
const addClass = (node, cls) => setAttr(node, 'class', [attr(node, 'class'), cls].filter(Boolean).join(' '));
const textOf = (node) => [...walk(node)].filter((n) => n.nodeName === '#text').map((n) => n.value).join('');

/** A <br> that is the first thing on its line (after a block, another <br> or nothing). */
function startsLine(br) {
  const siblings = br.parentNode.childNodes;
  for (let i = siblings.indexOf(br) - 1; i >= 0; i--) {
    const prev = siblings[i];
    if (prev.nodeName === '#text' && !isText(prev)) continue;
    if (prev.nodeName === '#comment') continue;
    return prev.tagName === 'br' || isBlockBox(prev);
  }
  return true;
}

function markLineHeightQuirk(root) {
  for (const node of [...walk(root)]) {
    if (!isElement(node) || NO_STRUT_SKIP.has(node.tagName)) continue;
    const kids = node.childNodes ?? [];
    if (kids.some(isText)) continue;
    addClass(node, 'lq');
    if (
      (node.tagName === 'td' || node.tagName === 'th') &&
      !/[^ \t\n\r\f]/.test(textOf(node)) &&
      [...walk(node)].every((n) => n === node || !isElement(n) || INLINE_ONLY.has(n.tagName))
    ) {
      addClass(node, 'lq0');
    }
    for (const br of kids.filter((k) => k.tagName === 'br' && startsLine(k))) {
      const span = { nodeName: 'span', tagName: 'span', namespaceURI: 'http://www.w3.org/1999/xhtml', attrs: [{ name: 'class', value: 'lqs' }], childNodes: [], parentNode: node };
      kids.splice(kids.indexOf(br), 0, span);
    }
  }
}

function innerHtml(node) {
  return node.childNodes.map((c) => serializeOuter(c)).join('');
}

// ---------------------------------------------------------------- pages
const pagesDir = join(outDir, 'pages');
mkdirSync(pagesDir, { recursive: true });
const models = [];

for (const page of PAGES) {
  const div = byId(page.id);
  if (!div) throw new Error(`Page ${page.id} not found`);
  const fields = new Map();
  transform(div, page.key, fields);
  markLineHeightQuirk(div);
  page.fields = [...fields.values()];
  // The page div itself carries the original id/classes so the global CSS still applies.
  const template = `<div class="width-100 height-100" id="${page.id}">${innerHtml(div)}</div>\n`;
  const dir = join(pagesDir, page.slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${page.slug}.html`), withoutSimulator(template));
  writeFileSync(
    join(dir, `${page.slug}.ts`),
    `// Generated by tools/generate-pages.mjs from the official simulator page. Do not edit by hand.
import { ChangeDetectionStrategy, Component } from '@angular/core';
${page.fields.length ? "import { Field } from '@angular/forms/signals';\n" : ''}import { SimulateurPage } from '../simulateur-page';

@Component({
  selector: 'simulateur-${page.slug}',
  imports: [${page.fields.length ? 'Field' : ''}],
  templateUrl: './${page.slug}.html',
  // The official markup relies on the spaces between inline elements.
  preserveWhitespaces: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ${page.cls}Page extends SimulateurPage {}
`,
  );
  if (page.key) models.push(page);
}

// ---------------------------------------------------------------- model
const tsType = (f) =>
  f.type === 'checkbox' ? 'boolean' : f.type === 'radio' ? f.options.map((o) => `'${o}'`).join(' | ') : 'string';
const tsValue = (f) => (f.type === 'checkbox' ? String(f.default) : `'${f.default ?? ''}'`);

let model = `// Generated by tools/generate-pages.mjs from the official simulator page. Do not edit by hand.
// One interface per step of the simulator. Keys are the input names of the official
// form: "_1AJ" is the box 1AJ of the tax return.

`;
for (const page of models) {
  model += `export interface ${page.cls}State {\n`;
  for (const f of page.fields) {
    model += `  ${f.name}: ${tsType(f)};${f.title && f.title !== f.name ? ` // ${f.title.replace(/\s+/g, ' ')}` : ''}\n`;
  }
  model += `}\n\n`;
}
model += `export interface SimulateurState {\n${models.map((p) => `  ${p.key}: ${p.cls}State;`).join('\n')}\n}\n\n`;
model += `export const defaultSimulateurState: SimulateurState = {\n`;
for (const page of models) {
  model += `  ${page.key}: {\n${page.fields.map((f) => `    ${f.name}: ${tsValue(f)},`).join('\n')}\n  },\n`;
}
model += `};\n\n`;
model += `export type FieldKind = 'text' | 'checkbox' | 'radio';

export interface FieldMeta {
  kind: FieldKind;
  /** Value posted for a checked checkbox. */
  checkedValue?: string;
  maxlength?: number;
}

/** What each input of the official form is, to validate it and to build the calculation request. */
export const fieldMeta: { [P in keyof SimulateurState]: { [K in keyof SimulateurState[P]]: FieldMeta } } = {
`;
for (const page of models) {
  model += `  ${page.key}: {\n${page.fields
    .map((f) => {
      const kind = f.type === 'checkbox' ? 'checkbox' : f.type === 'radio' ? 'radio' : 'text';
      const extra = [
        `kind: '${kind}'`,
        f.checkedValue ? `checkedValue: '${f.checkedValue}'` : null,
        f.maxlength ? `maxlength: ${f.maxlength}` : null,
      ].filter(Boolean);
      return `    ${f.name}: { ${extra.join(', ')} },`;
    })
    .join('\n')}\n  },\n`;
}
model += `};\n`;
writeFileSync(join(outDir, 'simulateur.model.ts'), model);

// ---------------------------------------------------------------- pages index
const pagesTs = `// Generated by tools/generate-pages.mjs. Do not edit by hand.
import type { Type } from '@angular/core';
import type { SimulateurState } from './simulateur.model';

export interface SimulateurPageDef {
  /** Id of the step in the official page. */
  id: string;
  slug: string;
  /** Part of the state edited by the page. */
  key: keyof SimulateurState | null;
  /** Checkbox of the "rubriques" step that adds the page to the journey. */
  choice?: keyof SimulateurState['rubriques'];
  load: () => Promise<Type<unknown>>;
}

export const SIMULATEUR_PAGES: SimulateurPageDef[] = [
${PAGES.map(
  (p) =>
    `  { id: '${p.id}', slug: '${p.slug}', key: ${p.key ? `'${p.key}'` : 'null'},${p.choice ? ` choice: '${p.choice}',` : ''} load: async () => (await import('./pages/${p.slug}/${p.slug}')).${p.cls}Page },`,
).join('\n')}
];
`;
writeFileSync(join(outDir, 'simulateur.pages.ts'), pagesTs);

// ---------------------------------------------------------------- left menu
const menuRoot = byId('menugauche');
const header = menuRoot.childNodes.find((c) => c.nodeName === 'table');
transform(header, null, new Map());
markLineHeightQuirk(header);
let menu = `<!-- Generated by tools/generate-pages.mjs. Do not edit by hand. -->
@if (nav.currentPage()?.id === 'p01') {
${serializeOuter(header)}
}
@switch (nav.currentPage()?.id) {
`;
for (const page of PAGES) {
  const m = byId(page.menu);
  if (!m || !m.childNodes.some((c) => c.nodeName !== '#text' || c.value.trim())) continue;
  transform(m, null, new Map());
  markLineHeightQuirk(m);
  menu += `  @case ('${page.id}') {\n    <div class="width-100 overflow-hidden" id="${page.menu}">${innerHtml(m)}</div>\n  }\n`;
}
menu += `}\n`;
mkdirSync(join(outDir, 'menu'), { recursive: true });
writeFileSync(join(outDir, 'menu', 'menu-gauche.html'), menu);

console.log(
  PAGES.map((p) => `${p.slug}: ${p.fields.length} champs`).join('\n'),
  `\n${helpLinks.size} liens d'aide`,
);
