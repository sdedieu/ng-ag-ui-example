import { customError, maxLength, required, schema, SchemaPath, validate } from '@angular/forms/signals';
import { FieldMeta, fieldMeta, SimulateurState } from './simulateur.model';

/** Year of the income (revenus 2026), Millesime in calc_complet.js. */
export const MILLESIME = 2026;
const LIMITE_ANNEE_NAISSANCE_DEC = MILLESIME - 129;
const LIMITE_ANNEE_NAISSANCE_PAC = LIMITE_ANNEE_NAISSANCE_DEC + 13;

/** Same rule as isIntMSG() in calc.js: a whole number, leading zeros allowed. */
function isInt(value: string): boolean {
  return /^[0-9]+$/.test(value);
}

function nombre(path: SchemaPath<string>, champ: string) {
  validate(path, ({ value }) =>
    value() !== '' && !isInt(value())
      ? customError({
          kind: 'nombre',
          message: champ
            ? `${value()} est un nombre invalide pour le champ ${champ}`
            : `${value()} est un nombre invalide pour ce champ.`,
        })
      : undefined,
  );
}

/** Same rule as dateAAAA() in calc.js. */
function annee(path: SchemaPath<string>, min: number, libelle: string) {
  validate(path, ({ value }) => {
    const annee = value();
    if (annee === '') return undefined;
    if (!/^[0-9]{4}$/.test(annee)) {
      return customError({
        kind: 'annee',
        message: `l'annee ${annee} ${libelle} n'est pas un nombre valide`,
      });
    }
    return +annee < min || +annee > MILLESIME
      ? customError({
          kind: 'anneeBornes',
          message: `l'annee ${libelle} doit &ecirc;tre comprise entre ${min} et ${MILLESIME}`,
        })
      : undefined;
  });
}

const ANNEES_ENFANTS = ['_0F0', '_0F1', '_0F2', '_0F3', '_0F4', '_0F5', '_0G0', '_0G1', '_0G2'] as const;
const ANNEES_PERSONNES = [
  '_0R0', '_0R1', '_0R2',
  '_0H0', '_0H1', '_0H2', '_0H3', '_0H4', '_0H5',
  '_0I0', '_0I1', '_0I2', '_0I3',
] as const;
const NOMBRES_ETAT_CIVIL = ['_0CF', '_0CG', '_0CR', '_0CH', '_0CI', '_0DJ', '_0DN'] as const;

export const simulateurSchema = schema<SimulateurState>((path) => {
  // ÉTAT CIVIL (check1)
  const etatCivil = path.etatCivil;
  required(etatCivil._0DA, { message: 'Veuillez saisir votre date de naissance.' });
  annee(etatCivil._0DA, LIMITE_ANNEE_NAISSANCE_DEC, 'de votre date de naissance');
  required(etatCivil._0DB, {
    when: ({ valueOf }) => ['M', 'O'].includes(valueOf(etatCivil.pre_situation_famille)),
    message:
      'Veuillez saisir la date de naissance de votre conjoint ou votre partenaire li&eacute; par un PACS.',
  });
  validate(etatCivil._0DB, ({ value, valueOf }) =>
    value() !== '' && !['M', 'O'].includes(valueOf(etatCivil.pre_situation_famille))
      ? customError({
          kind: 'conjoint',
          message:
            "Selon la situation de famille coch&eacute;e, vous ne devez pas saisir de date de naissance d'un conjoint.",
        })
      : undefined,
  );
  annee(etatCivil._0DB, LIMITE_ANNEE_NAISSANCE_DEC, 'de naissance de votre conjoint');
  for (const code of NOMBRES_ETAT_CIVIL) nombre(etatCivil[code], '');
  for (const code of ANNEES_ENFANTS) {
    annee(etatCivil[code], LIMITE_ANNEE_NAISSANCE_PAC, 'de naissance des enfants &agrave; charge');
  }
  for (const code of ANNEES_PERSONNES) {
    annee(etatCivil[code], LIMITE_ANNEE_NAISSANCE_PAC, 'de naissance des personnes &agrave; charge');
  }
  validate(etatCivil._0CG, ({ value, valueOf }) =>
    isInt(value()) && isInt(valueOf(etatCivil._0CF)) && +value() > +valueOf(etatCivil._0CF)
      ? customError({
          kind: 'enfantsG',
          message: "Le nombre d'enfants champs G ne peut pas &ecirc;tre sup&eacute;rieur au nombre d'enfants champs F !",
        })
      : undefined,
  );

  // CHOIX DES RUBRIQUES (check2)
  validate(path.rubriques, ({ value }) =>
    Object.values(value()).some(Boolean)
      ? undefined
      : customError({ kind: 'choix', message: 'Veuillez faire un choix' }),
  );

  for (const page of Object.keys(fieldMeta) as (keyof SimulateurState)[]) {
    const pagePath = path[page] as unknown as Record<string, SchemaPath<string>>;
    for (const [name, meta] of Object.entries(fieldMeta[page]) as [string, FieldMeta][]) {
      if (meta.kind !== 'text') continue;
      // Size of the box in the official form (also sets the maxlength attribute through [field]).
      if (meta.maxlength) {
        maxLength(pagePath[name], meta.maxlength, {
          message: `${meta.maxlength} caract&egrave;res au plus pour le champ ${name.replace(/^_/, '')}`,
        });
      }
      // Every other box of the return holds a whole amount in euros
      // (verificationPresenceCodesEtChiffresSaisies in calc_complet.js).
      if (page !== 'etatCivil') nombre(pagePath[name], name.replace(/^_/, ''));
    }
  }
});
