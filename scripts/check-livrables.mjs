#!/usr/bin/env node
/**
 * Contrôle des livrables du projet fil rouge.
 *
 * Principe : ne bloquer (erreur) que sur des critères objectifs, qu'on ne rate pas par accident
 * (livrable absent ou vide, décision non cochée, tests non ajoutés, dépendance non justifiée…).
 * Tout le reste est un avertissement : à lire, à justifier, mais non bloquant.
 * Ce script vérifie des traces. Il ne juge pas la qualité du raisonnement.
 *
 * Usage :
 *   node scripts/check-livrables.mjs            erreurs bloquantes, avertissements informatifs
 *   node scripts/check-livrables.mjs --strict   les avertissements deviennent bloquants (usage formateur)
 *
 * Référence : le commit de départ est le premier commit du dépôt (dépôt créé depuis le modèle).
 * On peut le remplacer avec la variable CHECK_BASE=<ref git>.
 */
import { execFileSync } from 'node:child_process';
import {
  appendFileSync,
  existsSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { basename, join } from 'node:path';

const STRICT = process.argv.includes('--strict');

// ---------------------------------------------------------------------------
// Réglages (volontairement modestes : on veut des preuves, pas du remplissage)
// ---------------------------------------------------------------------------
const MIN_WORDS = {
  'livrables/01-vibe-observations.md': 50,
  'livrables/02-analyse-humaine.md': 70,
  'livrables/03-plan-valide.md': 50,
  'livrables/04-cas-de-test.md': 60,
  'livrables/05-revue.md': 70,
  'livrables/prompts-log.md': 60,
};
const MIN_PR_WORDS = 40;
const MIN_CONTEXT_WORDS = 25;
const MIN_NEW_TESTS_ERROR = 3; // en dessous : erreur
const MIN_NEW_TESTS_WARN = 8; // en dessous : avertissement
const MIN_PROMPTS_ERROR = 2;
const MIN_PROMPTS_WARN = 4;
const MIN_COMMITS_WARN = 3;

const CONTEXT_CANDIDATES = [
  'CONTEXT.md',
  'AGENTS.md',
  'CLAUDE.md',
  '.claude/CLAUDE.md',
  'GEMINI.md',
  '.github/copilot-instructions.md',
  '.cursorrules',
  '.cursor/rules',
  '.windsurf/rules',
];
const IN_SCOPE = [
  /^src\/app\/tickets\//,
  /^livrables\//,
  /^docs\//,
  /^README\.md$/,
  /^(CONTEXT|AGENTS|CLAUDE|GEMINI)\.md$/,
  /^\.(claude|cursor|windsurf|opencode)\//,
  /^opencode\.jsonc?$/,
  /^\.cursorrules$/,
  /^\.github\/(copilot-instructions\.md|instructions\/)/,
  /^package-lock\.json$/,
];
const PROTECTED = [/^scripts\//, /^\.github\/workflows\//];

const PLACEHOLDER = /\[\s*[AÀ]\s*COMPL[ÉE]TER\s*\]/gi;
const COMMENTS = /<!--[\s\S]*?-->/g;
const WORDS = /[\p{L}\p{N}]+/gu;
const DECISION = /^\s*[-*]\s*\[[xX]\]\s*(Accepter|Corriger|Refuser)\b/gim;

// ---------------------------------------------------------------------------
// Outils
// ---------------------------------------------------------------------------
const results = [];
const add = (level, id, message) => results.push({ level, id, message });

const git = (...args) => {
  try {
    return execFileSync('git', args, {
      encoding: 'utf8',
      maxBuffer: 50 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
  } catch {
    return null;
  }
};
const lines = (s) => (s ?? '').split('\n').filter(Boolean);
const read = (p) => (existsSync(p) && statSync(p).isFile() ? readFileSync(p, 'utf8') : null);
const walk = (dir) =>
  !existsSync(dir)
    ? []
    : readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name).replaceAll('\\', '/')],
      );

/** Mots écrits par l'apprenant : on retire les lignes du modèle d'origine, les consignes (>), les titres et les marqueurs. */
function learnerWords(current, baseText = '') {
  const known = new Set(
    baseText
      .replace(COMMENTS, '')
      .split('\n')
      .map((l) => l.trim()),
  );
  const kept = current
    .replace(COMMENTS, '')
    .split('\n')
    .map((l) => l.trim())
    .filter(
      (l) =>
        l && !known.has(l) && !l.startsWith('>') && !l.startsWith('#') && !/^[|\s:-]+$/.test(l),
    );
  return (kept.join(' ').replace(PLACEHOLDER, ' ').match(WORDS) ?? []).length;
}

const countMatches = (text, re) => (text.match(re) ?? []).length;
const decisionsIn = (text) => [...text.matchAll(DECISION)].map((m) => m[1].toLowerCase());

function finish() {
  const errors = results.filter((r) => r.level === 'error').length;
  const warnings = results.filter((r) => r.level === 'warning').length;
  const icon = { ok: '✅', info: 'ℹ️ ', warning: '⚠️ ', error: '❌' };

  console.log('\nContrôle des livrables\n');
  for (const r of results) console.log(`${icon[r.level]} [${r.id}] ${r.message}`);
  console.log(
    `\n${errors} erreur(s), ${warnings} avertissement(s)` +
      (STRICT ? ' (mode strict : les avertissements bloquent)' : '') +
      '.',
  );
  if (errors === 0 && warnings > 0 && !STRICT) {
    console.log(
      'Les avertissements ne bloquent pas : lisez-les et justifiez-les dans 05-revue.md si besoin.',
    );
  }

  try {
    writeFileSync(
      'check-livrables-report.json',
      JSON.stringify(
        { generatedAt: new Date().toISOString(), strict: STRICT, errors, warnings, results },
        null,
        2,
      ),
    );
  } catch {
    /* le rapport est un bonus */
  }
  if (process.env.GITHUB_STEP_SUMMARY) {
    const md = [
      `## Contrôle des livrables : ${errors} erreur(s), ${warnings} avertissement(s)`,
      '',
      ...results.map((r) => `- ${icon[r.level]} **${r.id}** : ${r.message}`),
      '',
    ].join('\n');
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
  }
  process.exit(errors > 0 || (STRICT && warnings > 0) ? 1 : 0);
}

// ---------------------------------------------------------------------------
// 0. Référence Git
// ---------------------------------------------------------------------------
if (git('rev-parse', '--git-dir') === null) {
  add('error', 'git', 'Ce dossier n’est pas un dépôt Git : le contrôle s’appuie sur l’historique.');
  finish();
}
const base = process.env.CHECK_BASE || lines(git('rev-list', '--max-parents=0', 'HEAD')).pop();
const atBase = (path) => git('show', `${base}:${path}`);
if (!base || atBase('docs/DEMANDE_METIER.md') === null) {
  add(
    'error',
    'depot',
    'Le premier commit ne contient pas le projet de départ. Le dépôt doit être créé avec « Use this template » (pas un fork).',
  );
  finish();
}
add('info', 'depot', `Référence : commit de départ ${base.slice(0, 7)}.`);

// Corps de la PR (si on est dans une Pull Request GitHub)
let prBody = null;
if (process.env.GITHUB_EVENT_NAME === 'pull_request' && process.env.GITHUB_EVENT_PATH) {
  try {
    prBody =
      JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8')).pull_request?.body ?? '';
  } catch {
    prBody = '';
  }
}

// ---------------------------------------------------------------------------
// 1. Livrables : présents, renseignés
// ---------------------------------------------------------------------------
const livrableText = {};
for (const [file, min] of Object.entries(MIN_WORDS)) {
  const text = read(file);
  if (text === null) {
    add('error', file, 'Fichier manquant. Restaurez-le depuis le modèle et complétez-le.');
    continue;
  }
  livrableText[file] = text;
  const placeholders = countMatches(text, PLACEHOLDER);
  if (placeholders > 0) {
    add('error', file, `${placeholders} zone(s) « [À COMPLÉTER] » restante(s).`);
    continue;
  }
  const words = learnerWords(text, atBase(file) ?? '');
  if (words < min) {
    add('error', file, `Contenu insuffisant : ${words} mots rédigés, ${min} attendus au minimum.`);
  } else {
    add('ok', file, 'Livrable renseigné.');
  }
}

// Plan validé (étape 3)
const plan = livrableText['livrables/03-plan-valide.md'];
if (plan !== undefined) {
  if (/^\s*[-*]\s*\[[xX]\]\s*Plan valid/im.test(plan))
    add('ok', '03-plan', 'Plan explicitement validé.');
  else add('error', '03-plan', 'La case « Plan validé » n’est pas cochée dans 03-plan-valide.md.');
}

// Décision finale (étape 5)
let revueDecision = null;
const revue = livrableText['livrables/05-revue.md'];
if (revue !== undefined) {
  const d = decisionsIn(revue);
  if (d.length === 1) {
    revueDecision = d[0];
    add('ok', '05-decision', `Décision : ${d[0]}.`);
  } else {
    add(
      'error',
      '05-decision',
      `Cochez exactement une décision dans 05-revue.md (${d.length} trouvée(s)).`,
    );
  }
}

// Journal des prompts
const log = livrableText['livrables/prompts-log.md'];
if (log !== undefined) {
  const n = countMatches(log, /^\*\*\s*Prompt\s*:?\s*\*\*/gim);
  if (n < MIN_PROMPTS_ERROR) {
    add(
      'error',
      'prompts-log',
      `${n} prompt(s) consigné(s) : une démarche structurée en demande au moins ${MIN_PROMPTS_ERROR}.`,
    );
  } else if (n < MIN_PROMPTS_WARN) {
    add(
      'warning',
      'prompts-log',
      `${n} prompt(s) consigné(s) : on en attend plutôt ${MIN_PROMPTS_WARN} (demande brute, plan, implémentation, tests).`,
    );
  } else {
    add('ok', 'prompts-log', `${n} prompts consignés.`);
  }
}

// ---------------------------------------------------------------------------
// 2. Fichier de contexte (étape 3)
// ---------------------------------------------------------------------------
function findContext() {
  for (const candidate of CONTEXT_CANDIDATES) {
    if (existsSync(candidate) && statSync(candidate).isDirectory()) {
      const files = walk(candidate);
      if (files.length)
        return { file: candidate, text: files.map((f) => read(f) ?? '').join('\n') };
    } else {
      const text = read(candidate);
      if (text !== null) return { file: candidate, text };
    }
  }
  return null;
}
const context = findContext();
if (!context) {
  add(
    'error',
    'contexte',
    `Aucun fichier de contexte trouvé (cherché : ${CONTEXT_CANDIDATES.join(', ')}).`,
  );
} else {
  const words = learnerWords(context.text);
  if (words < MIN_CONTEXT_WORDS) {
    add(
      'error',
      'contexte',
      `${context.file} est quasi vide (${words} mots, ${MIN_CONTEXT_WORDS} attendus au minimum).`,
    );
  } else {
    add('ok', 'contexte', `Fichier de contexte présent : ${context.file}.`);
    const headings = lines(context.text)
      .filter((l) => l.trim().startsWith('#'))
      .join(' ');
    const expected = [
      ['stack', /stack|techno/i],
      ['règles', /r[eè]gle|convention|contrainte/i],
      ['validation', /valid|v[ée]rifi|test/i],
    ];
    for (const [name, re] of expected) {
      if (!re.test(headings))
        add('warning', 'contexte', `Pas de section « ${name} » repérée dans ${context.file}.`);
    }
    const pkg = JSON.parse(read('package.json') ?? '{}');
    const devDeps = { ...pkg.dependencies, ...pkg.devDependencies };
    if (devDeps.vitest && /karma|jasmine/i.test(context.text) && !/vitest/i.test(context.text)) {
      add(
        'warning',
        'contexte',
        'Le contexte parle de Karma/Jasmine alors que le projet utilise Vitest : relisez-le contre package.json.',
      );
    }
  }
}

// ---------------------------------------------------------------------------
// 3. Tests
// ---------------------------------------------------------------------------
const testRe = /^\s*(?:it|test)(?:\.each\b[^(]*)?\s*\(/gm;
const onlyRe = /\b(?:it|test|describe)\.only\s*\(|\b(?:fit|fdescribe)\s*\(/;
const skipRe = /\b(?:it|test|describe)\.skip\s*\(|\b(?:xit|xdescribe)\s*\(/;

const baseSpecs = lines(git('ls-tree', '-r', '--name-only', base)).filter((f) =>
  /^src\/.*\.spec\.ts$/.test(f),
);
const baseTests = baseSpecs.reduce((n, f) => n + countMatches(atBase(f) ?? '', testRe), 0);
const specs = walk('src').filter((f) => f.endsWith('.spec.ts'));
let currentTests = 0;
for (const f of specs) {
  const text = read(f) ?? '';
  const tests = countMatches(text, testRe);
  currentTests += tests;
  if (onlyRe.test(text))
    add('error', f, '`.only` / `fit` / `fdescribe` : une partie des tests ne serait pas exécutée.');
  if (skipRe.test(text))
    add('warning', f, 'Test(s) désactivé(s) (`.skip`, `xit`) : justifiez-le ou supprimez-le.');
  const expects = countMatches(text, /\bexpect\s*\(/g);
  if (tests > 0 && expects < tests) {
    add(
      'warning',
      f,
      `${tests} test(s) mais seulement ${expects} assertion(s) : certains tests ne vérifient rien.`,
    );
  }
}
const addedTests = currentTests - baseTests;
if (addedTests < MIN_NEW_TESTS_ERROR) {
  add(
    'error',
    'tests',
    `${addedTests} test(s) ajouté(s) (${baseTests} au départ, ${currentTests} maintenant) : la fonctionnalité en demande davantage.`,
  );
} else if (addedTests < MIN_NEW_TESTS_WARN) {
  add(
    'warning',
    'tests',
    `${addedTests} tests ajoutés : peu pour trois filtres et leurs combinaisons. Vérifiez les cas limites de 04-cas-de-test.md.`,
  );
} else {
  add('ok', 'tests', `${addedTests} tests ajoutés (${currentTests} au total).`);
}

// ---------------------------------------------------------------------------
// 4. Périmètre : dépendances et fichiers modifiés
// ---------------------------------------------------------------------------
const justification = [livrableText['livrables/03-plan-valide.md'], revue, prBody]
  .filter(Boolean)
  .join('\n')
  .toLowerCase();
const isJustified = (name) => justification.includes(name.toLowerCase());

const depsOf = (json) => new Set(Object.keys({ ...json.dependencies, ...json.devDependencies }));
try {
  const baseDeps = depsOf(JSON.parse(atBase('package.json') ?? '{}'));
  const curDeps = depsOf(JSON.parse(read('package.json') ?? '{}'));
  const newDeps = [...curDeps].filter((d) => !baseDeps.has(d));
  if (newDeps.length === 0) add('ok', 'dependances', 'Aucune dépendance ajoutée.');
  for (const dep of newDeps) {
    if (isJustified(dep))
      add(
        'warning',
        'dependances',
        `Dépendance ajoutée : ${dep} (justification trouvée dans vos livrables).`,
      );
    else
      add(
        'error',
        'dependances',
        `Dépendance ajoutée sans justification : ${dep}. Retirez-la, ou justifiez-la dans 05-revue.md.`,
      );
  }
} catch {
  add('warning', 'dependances', 'package.json illisible : contrôle des dépendances ignoré.');
}

const changed = [
  ...new Set([
    ...lines(git('diff', '--name-only', '--no-renames', base)),
    ...lines(git('ls-files', '--others', '--exclude-standard')),
  ]),
].filter((f) => f !== 'check-livrables-report.json');

let outOfScope = 0;
for (const file of changed) {
  if (PROTECTED.some((re) => re.test(file))) {
    add(
      'error',
      'perimetre',
      `${file} ne doit pas être modifié (il fait partie du dispositif de contrôle).`,
    );
    continue;
  }
  const special = file === 'src/app/tickets/ticket.service.ts';
  if (!special && IN_SCOPE.some((re) => re.test(file))) continue;
  outOfScope++;
  if (isJustified(basename(file))) {
    add('info', 'perimetre', `${file} modifié (justifié dans vos livrables).`);
  } else {
    add(
      'warning',
      'perimetre',
      special
        ? 'ticket.service.ts modifié : la règle est de ne pas toucher aux services sans justification (à expliquer dans 05-revue.md).'
        : `${file} est hors du périmètre attendu : justifiez-le dans 05-revue.md ou annulez la modification.`,
    );
  }
}
if (outOfScope === 0) add('ok', 'perimetre', 'Aucune modification hors périmètre.');

// ---------------------------------------------------------------------------
// 5. Traces dans l'historique Git
// ---------------------------------------------------------------------------
const commitCount = Number(git('rev-list', '--count', `${base}..HEAD`) ?? 0);
if (commitCount < MIN_COMMITS_WARN) {
  add(
    'warning',
    'historique',
    `${commitCount} commit(s) depuis le départ : on attend au moins un commit par grande étape.`,
  );
} else {
  add('ok', 'historique', `${commitCount} commits depuis le départ.`);
}

const times = (...pathspec) => lines(git('log', '--format=%ct', '--', ...pathspec)).map(Number);
const earliest = (...p) => (times(...p).length ? Math.min(...times(...p)) : null);
const latest = (...p) => (times(...p).length ? Math.max(...times(...p)) : null);

if (context) {
  const ctxFirst = earliest(context.file);
  const implLast = latest('src/app/tickets', ':(exclude,glob)**/*.spec.ts');
  if (ctxFirst !== null && implLast !== null && ctxFirst > implLast) {
    add(
      'warning',
      'historique',
      'Le fichier de contexte a été commité après la dernière modification du code : il devait cadrer l’IA avant l’implémentation.',
    );
  }
}
const obsFirst = earliest('livrables/01-vibe-observations.md');
const planFirst = earliest('livrables/03-plan-valide.md');
if (obsFirst !== null && planFirst !== null && obsFirst > planFirst) {
  add(
    'warning',
    'historique',
    'Les observations de l’étape 1 sont apparues après le plan de l’étape 3 : l’historique ne reflète pas l’ordre de la démarche.',
  );
}

// ---------------------------------------------------------------------------
// 6. Pull Request
// ---------------------------------------------------------------------------
if (prBody === null) {
  add('info', 'pull-request', 'Hors Pull Request : contrôle de la description ignoré.');
} else {
  const d = decisionsIn(prBody);
  if (d.length !== 1) {
    add(
      'error',
      'pull-request',
      `Cochez exactement une décision dans la description de la PR (${d.length} trouvée(s)).`,
    );
  } else {
    add('ok', 'pull-request', `Décision de la PR : ${d[0]}.`);
    if (revueDecision && revueDecision !== d[0]) {
      add(
        'warning',
        'pull-request',
        `La décision de la PR (${d[0]}) diffère de celle de 05-revue.md (${revueDecision}).`,
      );
    }
  }
  const words = learnerWords(prBody, atBase('.github/pull_request_template.md') ?? '');
  if (words < MIN_PR_WORDS) {
    add(
      'error',
      'pull-request',
      `Description de PR trop courte : ${words} mots rédigés, ${MIN_PR_WORDS} attendus au minimum.`,
    );
  }
}

finish();
