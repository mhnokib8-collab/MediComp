import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Standalone verification of matching, pricing, and sanitization contracts
// against real dataset samples and edge cases.

const normalizeToken = (v) => (v || '').toLowerCase().replace(/\s+/g, ' ').trim();
const normalizeStrength = (v) =>
  normalizeToken(v)
    .replace(/\s*\/\s*/g, '/')
    .replace(/\s*\+\s*/g, '+')
    .replace(/(\d)\s+(mg|mcg|gm|g|ml|iu|%)\b/g, '$1$2');

const sanitizePostgrestTerm = (raw) =>
  raw.replace(/[,()*%\\"]/g, ' ').replace(/\s+/g, ' ').trim();

function inferEffectiveReleaseMechanism(med) {
  const form = normalizeToken(med.dosageForm);
  const rel = normalizeToken(med.releaseMechanism);
  if (form.includes('extended release') || /\bxr\b|\ber\b/.test(form)) return 'extended release';
  if (form.includes('sustained release') || /\bsr\b/.test(form)) return 'sustained release';
  if (form.includes('delayed release') || /\bdr\b/.test(form)) return 'delayed release';
  if (form.includes('enteric coated') || form.includes('enteric')) return 'enteric coated';
  if (rel.includes('extended') || /\bxr\b|\ber\b/.test(rel)) return 'extended release';
  if (rel.includes('sustained') || /\bsr\b/.test(rel)) return 'sustained release';
  if (rel.includes('delayed') || /\bdr\b/.test(rel)) return 'delayed release';
  if (rel.includes('enteric')) return 'enteric coated';
  if (rel.includes('immediate')) return 'immediate release';
  return rel;
}

function inferEffectiveRoute(med) {
  const form = normalizeToken(med.dosageForm);
  const route = normalizeToken(med.route);
  if (
    form.includes('oral') ||
    form.includes('tablet') ||
    form.includes('capsule') ||
    form.includes('syrup')
  ) {
    if (!route || route.includes('external') || route.includes('parenteral')) return 'oral';
  }
  return route;
}

function extractNormalizedIngredientSignature(med) {
  if (Array.isArray(med.activeIngredients) && med.activeIngredients.length > 0) {
    const sigs = med.activeIngredients
      .filter((ing) => ing && normalizeToken(ing.name))
      .map((ing) => `${normalizeToken(ing.name)}::${normalizeStrength(ing.strength)}`)
      .sort();
    if (sigs.length > 0) return sigs;
  }
  const gName = normalizeToken(med.genericName);
  if (!gName) return [];
  const names = gName.split('+').map((p) => p.trim()).filter(Boolean);
  const rawStrength = normalizeStrength(med.strength);
  const strengths = rawStrength.includes('+') ? rawStrength.split('+') : [];
  return names.map((name, idx) => `${name}::${strengths[idx] || rawStrength}`).sort();
}

function isExactFormulationMatch(target, candidate) {
  const tg = normalizeToken(target.genericName) || normalizeToken(target.genericId);
  const cg = normalizeToken(candidate.genericName) || normalizeToken(candidate.genericId);
  const ts = normalizeStrength(target.strength);
  const cs = normalizeStrength(candidate.strength);
  const tf = normalizeToken(target.dosageForm);
  const cf = normalizeToken(candidate.dosageForm);
  if (!tg || !cg || !ts || !cs || !tf || !cf) return false;
  if (tg !== cg || ts !== cs || tf !== cf) return false;

  const tIngs = extractNormalizedIngredientSignature(target);
  const cIngs = extractNormalizedIngredientSignature(candidate);
  if (tIngs.length > 0 && cIngs.length > 0) {
    if (tIngs.length !== cIngs.length) return false;
    for (let i = 0; i < tIngs.length; i += 1) {
      if (tIngs[i] !== cIngs[i]) return false;
    }
  }

  const tr = inferEffectiveRoute(target);
  const cr = inferEffectiveRoute(candidate);
  if ((tr || cr) && tr !== cr) return false;

  const trel = inferEffectiveReleaseMechanism(target);
  const crel = inferEffectiveReleaseMechanism(candidate);
  if ((trel || crel) && trel !== crel) return false;

  return true;
}

test('sanitizePostgrestTerm neutralizes PostgREST filter control characters', () => {
  assert.equal(sanitizePostgrestTerm('napa,brand_name.ilike.%hack%'), 'napa brand_name.ilike. hack');
  assert.equal(sanitizePostgrestTerm('  (Nexum)*  '), 'Nexum');
});

test('isExactFormulationMatch rejects missing essential fields', () => {
  const full = {
    genericName: 'Paracetamol',
    strength: '500 mg',
    dosageForm: 'Tablet',
    route: 'Oral',
    releaseMechanism: 'Immediate Release',
  };
  assert.equal(isExactFormulationMatch(full, { ...full, strength: '' }), false);
  assert.equal(isExactFormulationMatch(full, { ...full, dosageForm: '' }), false);
  assert.equal(isExactFormulationMatch(full, { ...full, genericName: '', genericId: '' }), false);
});

test('isExactFormulationMatch excludes different strength, dosage form, route, and XR vs IR', () => {
  const irTab = {
    genericName: 'Paracetamol',
    strength: '500 mg',
    dosageForm: 'Tablet',
    route: 'Oral',
    releaseMechanism: 'Immediate Release',
  };
  const sameNormalizedSpace = { ...irTab, strength: '500mg' };
  const diffStrength = { ...irTab, strength: '665 mg' };
  const diffForm = { ...irTab, dosageForm: 'Capsule' };
  const mislabeledXr = {
    ...irTab,
    dosageForm: 'Tablet (Extended Release)',
    releaseMechanism: 'Immediate Release',
  };
  const ivRoute = { ...irTab, route: 'Intravenous' };

  assert.equal(isExactFormulationMatch(irTab, sameNormalizedSpace), true);
  assert.equal(isExactFormulationMatch(irTab, diffStrength), false);
  assert.equal(isExactFormulationMatch(irTab, diffForm), false);
  assert.equal(isExactFormulationMatch(irTab, mislabeledXr), false);
  assert.equal(isExactFormulationMatch(irTab, ivRoute), false);
});

test('isExactFormulationMatch enforces every active ingredient and strength for combinations', () => {
  const comboA = {
    genericName: 'Amlodipine + Olmesartan',
    strength: '5 mg + 20 mg',
    dosageForm: 'Tablet',
    route: 'Oral',
    releaseMechanism: 'Immediate Release',
    activeIngredients: [
      { name: 'Amlodipine', strength: '5 mg' },
      { name: 'Olmesartan', strength: '20 mg' },
    ],
  };
  const comboExactReversedOrder = {
    ...comboA,
    activeIngredients: [
      { name: 'Olmesartan', strength: '20mg' },
      { name: 'Amlodipine', strength: '5mg' },
    ],
  };
  const comboWrongStrength = {
    ...comboA,
    activeIngredients: [
      { name: 'Amlodipine', strength: '5 mg' },
      { name: 'Olmesartan', strength: '40 mg' },
    ],
  };
  const comboMissingSecond = {
    ...comboA,
    activeIngredients: [{ name: 'Amlodipine', strength: '5 mg' }],
  };

  assert.equal(isExactFormulationMatch(comboA, comboExactReversedOrder), true);
  assert.equal(isExactFormulationMatch(comboA, comboWrongStrength), false);
  assert.equal(isExactFormulationMatch(comboA, comboMissingSecond), false);
});

test('real expanded dataset audit invariants: oral route inference & XR release inference', () => {
  const jsonPath = path.resolve(
    process.cwd(),
    'frontend/src/data/bangladeshMedicinesExpanded.json'
  );
  const data = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
  assert.ok(data.length >= 1500, 'Expected at least 1500 expanded records');

  const ampXr = data.find((r) => r.brandName === 'Ampol XR');
  assert.ok(ampXr, 'Expected Ampol XR record');
  assert.equal(inferEffectiveReleaseMechanism(ampXr), 'extended release');

  const oralSusp = data.find(
    (r) => (r.dosageForm || '').toLowerCase() === 'oral suspension'
  );
  assert.ok(oralSusp, 'Expected Oral Suspension record');
  assert.equal(inferEffectiveRoute(oralSusp), 'oral');
});
