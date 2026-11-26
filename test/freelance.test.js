const test = require('node:test');
const assert = require('node:assert');
const F = require('../freelance.js');

const company = { name: 'Antoine Ricci EI', siret: '123 456 789 00012', address: '1 rue de la Gare, 20250 Corte' };
const proClient = { name: 'Société Exemple SAS', address: '2 cours Napoléon, 20000 Ajaccio', isPro: true, siren: '987654321' };

test('totals and rounding', () => {
  const t = F.totals([{ qty: 3, unitPrice: 33.333 }, { qty: 0.5, unitPrice: 450 }]);
  assert.deepStrictEqual(t, { ht: 325, vat: 0, ttc: 325 });
});

test('VAT mention follows the 1 September 2026 recodification', () => {
  assert.match(F.vatMention('2026-08-31'), /293 B du CGI/);
  assert.match(F.vatMention('2026-09-01'), /L\.223-3/);
});

test('invoice numbers are sequential without gaps, per year', () => {
  assert.strictEqual(F.nextNumber([], 'F', 2027), 'F-2027-0001');
  assert.strictEqual(F.nextNumber(['F-2027-0001', 'F-2027-0002', 'F-2026-0040', 'D-2027-0009'], 'F', 2027), 'F-2027-0003');
});

test('due date', () => assert.strictEqual(F.addDays('2026-12-15', 30), '2027-01-14'));

test('compliance check', () => {
  const inv = { date: '2026-12-01', serviceDate: '2026-11-30', lines: [{ label: 'Audit', qty: 1, unitPrice: 500 }] };
  assert.deepStrictEqual(F.checkInvoice(inv, company, proClient), []);
  const issues = F.checkInvoice({ ...inv, serviceDate: '' }, { ...company, name: 'Antoine Ricci', siret: '123' }, { ...proClient, siren: '' });
  assert.strictEqual(issues.length, 4);
});

test('mentions: 40 € indemnity only for professional clients', () => {
  const inv = { date: '2026-12-01', dueDate: '2026-12-31', nature: 'services' };
  assert.ok(F.invoiceMentions(inv, company, proClient).some(m => m.includes('40 €')));
  assert.ok(!F.invoiceMentions(inv, company, { name: 'M. Dupont', isPro: false }).some(m => m.includes('40 €')));
});

test('year status: ceilings, VAT franchise and contributions', () => {
  const pays = [{ date: '2027-02-10', amount: 12000 }, { date: '2027-05-03', amount: 20000 }, { date: '2027-11-20', amount: 7000 }, { date: '2026-12-30', amount: 99999 }];
  const s = F.yearStatus(pays, 'bnc', 2027);
  assert.strictEqual(s.cashed, 39000);
  assert.strictEqual(s.vatState, 'over_base');
  assert.strictEqual(s.contributions, 9984);
  assert.deepStrictEqual(s.byQuarter, [12000, 20000, 0, 7000]);
  assert.strictEqual(F.yearStatus([{ date: '2027-01-01', amount: 42000 }], 'bnc', 2027).vatState, 'over_high');
  assert.strictEqual(F.yearStatus([{ date: '2027-01-01', amount: 31000 }], 'bnc', 2027).vatState, 'near');
  assert.strictEqual(F.yearStatus([{ date: '2027-01-01', amount: 10000 }], 'sales', 2027).contributions, 1230);
});
