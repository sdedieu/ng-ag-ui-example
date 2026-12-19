// Removes the wording that presents the page as a simulator, keeping the rest of the official markup.
// Usage on already generated templates: node projects/impots/tools/without-simulator.mjs <file.html>...
import { readFileSync, writeFileSync } from 'node:fs';

const REPLACEMENTS = [
  [/CALCUL DE L'IMPÔT 2027 SUR LES\s+REVENUS 2026/g, 'DÉCLARATION DES REVENUS 2026'],
  // The "Modèle complet" sub-title table.
  [/<table[^>]*>\s*<tbody[^>]*>\s*<tr[^>]*>\s*<td[^>]*>\s*<span class="titrePagePart">\s*Modèle complet\s*<\/span>\s*<\/td>\s*<\/tr>\s*<\/tbody>\s*<\/table>\s*/g, ''],
  [/Le calcul qui va être effectué ne dépend que des\s+données que vous allez indiquer\.<br>\s*Il est purement anonyme et ne constitue en aucune façon une\s+déclaration de revenus\.<br>\s*/g, ''],
  [/Pour simuler votre imposition, vous devez cliquer sur le bouton "calculer"\./g, 'Pour calculer votre impôt, cliquez sur le bouton "calculer".'],
  [/lancer la simulation/g, 'calculer votre impôt'],
  [/page simuler/g, 'page suivante'],
  [/autres rubriques de cette simulation/g, 'autres rubriques de cette déclaration'],
  [/cette simulation n'en tiendra pas compte/g, "ce calcul n'en tiendra pas compte"],
];

export function withoutSimulator(html) {
  return REPLACEMENTS.reduce((out, [pattern, replacement]) => out.replace(pattern, replacement), html);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  for (const file of process.argv.slice(2)) writeFileSync(file, withoutSimulator(readFileSync(file, 'utf8')));
}
