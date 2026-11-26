/* Kit Freelance — rules and calculations for a French micro-entreprise (no dependencies).
   Works in the browser (window.Freelance) and in Node for the tests.
   Every legal figure lives in RULES with its source date: check urssaf.fr / service-public.fr before relying on it. */
(function (root) {
  'use strict';

  const RULES = {
    checkedOn: '2026-11-26',
    // Micro-entreprise turnover ceilings, 2026-2028
    ceilings: { services: 83600, sales: 203100 },
    // VAT exemption thresholds (base / increased)
    vatFranchise: { services: [37500, 41250], sales: [85000, 93500] },
    // Social contribution rates on cashed turnover, 2026 (editable in the app)
    contributionRates: { bnc: 0.256, bic_services: 0.212, sales: 0.123 },
    // VAT exemption wording changes on 2026-09-01 (recodification into the CIBS)
    vatMentionSwitch: '2026-09-01',
    lateFeeFixed: 40,           // fixed recovery indemnity for professional clients (euros)
  };

  const ACTIVITIES = {
    bnc: { label: 'Prestations libérales (BNC)', ceiling: 'services', vat: 'services', rate: 'bnc' },
    bic_services: { label: 'Prestations de services commerciales ou artisanales (BIC)', ceiling: 'services', vat: 'services', rate: 'bic_services' },
    sales: { label: 'Vente de marchandises', ceiling: 'sales', vat: 'sales', rate: 'sales' },
  };

  function round2(x) { return Math.round((x + Number.EPSILON) * 100) / 100; }

  function lineTotal(l) { return round2((Number(l.qty) || 0) * (Number(l.unitPrice) || 0)); }
  function totals(lines) {
    const ht = round2((lines || []).reduce((s, l) => s + lineTotal(l), 0));
    return { ht, vat: 0, ttc: ht }; // VAT franchise: no VAT charged
  }

  function vatMention(dateISO) {
    return dateISO >= RULES.vatMentionSwitch
      ? 'TVA non applicable, article L.223-3 du Code des impositions sur les biens et services (CIBS)'
      : 'TVA non applicable, art. 293 B du CGI';
  }

  /* Invoice numbers must be unique and follow each other without gaps. */
  function nextNumber(existing, prefix, year) {
    const re = new RegExp('^' + prefix + '-' + year + '-(\\d{4})$');
    const max = (existing || []).reduce((m, n) => { const k = re.exec(n); return k ? Math.max(m, +k[1]) : m; }, 0);
    return `${prefix}-${year}-${String(max + 1).padStart(4, '0')}`;
  }

  function addDays(dateISO, days) {
    const d = new Date(dateISO + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10);
  }

  /* Legal mentions an invoice must carry (French rules for a micro-entrepreneur in VAT franchise). */
  function invoiceMentions(inv, company, client) {
    const pro = !!client.isPro;
    const m = [vatMention(inv.date)];
    m.push(`Date d'échéance : ${inv.dueDate}. ${company.earlyPayment || 'Pas d\'escompte pour paiement anticipé.'}`);
    m.push(`En cas de retard de paiement, pénalités au taux de ${company.latePenalty || 'trois fois le taux d\'intérêt légal'}.`);
    if (pro) m.push(`Indemnité forfaitaire pour frais de recouvrement en cas de retard : ${RULES.lateFeeFixed} €.`);
    m.push(`Nature de l'opération : ${inv.nature === 'goods' ? 'livraison de biens' : 'prestation de services'}.`);
    return m;
  }

  /* Missing information that would make the invoice non-compliant. */
  function checkInvoice(inv, company, client) {
    const issues = [];
    if (!company.name) issues.push('Nom de l\'entrepreneur manquant');
    if (company.name && !/\b(EI|entrepreneur individuel)\b/i.test(company.name)) issues.push('Ajouter « EI » ou « Entrepreneur individuel » au nom');
    if (!/^\d{14}$/.test(String(company.siret || '').replace(/\s/g, ''))) issues.push('SIRET invalide (14 chiffres)');
    if (!company.address) issues.push('Adresse de l\'entrepreneur manquante');
    if (!client.name || !client.address) issues.push('Nom et adresse du client obligatoires');
    if (client.isPro && !/^\d{9}$/.test(String(client.siren || '').replace(/\s/g, ''))) issues.push('SIREN du client professionnel manquant (obligatoire avec la facturation électronique)');
    if (!inv.lines || !inv.lines.length) issues.push('Aucune ligne de prestation');
    (inv.lines || []).forEach((l, i) => { if (!l.label) issues.push(`Ligne ${i + 1} : désignation manquante`); });
    if (!inv.serviceDate) issues.push('Date de la prestation (ou de la vente) manquante');
    return issues;
  }

  /* Turnover follow-up for one calendar year (cashed amounts). */
  function yearStatus(payments, activityKey, year, rates) {
    const act = ACTIVITIES[activityKey];
    const r = Object.assign({}, RULES.contributionRates, rates || {});
    const cashed = round2((payments || []).filter(p => p.date.startsWith(String(year))).reduce((s, p) => s + Number(p.amount), 0));
    const ceiling = RULES.ceilings[act.ceiling];
    const [vatBase, vatHigh] = RULES.vatFranchise[act.vat];
    const byQuarter = [0, 0, 0, 0];
    (payments || []).filter(p => p.date.startsWith(String(year))).forEach(p => { byQuarter[Math.floor((+p.date.slice(5, 7) - 1) / 3)] += Number(p.amount); });
    let vatState = 'ok';
    if (cashed > vatHigh) vatState = 'over_high';        // VAT due from the day the increased threshold is passed
    else if (cashed > vatBase) vatState = 'over_base';   // VAT due from 1 January of the following year
    else if (cashed > vatBase * 0.8) vatState = 'near';
    return {
      cashed, ceiling, ceilingUse: round2(cashed / ceiling * 100),
      vatBase, vatHigh, vatState,
      rate: r[act.rate], contributions: round2(cashed * r[act.rate]),
      byQuarter: byQuarter.map(round2),
      contributionsByQuarter: byQuarter.map(q => round2(q * r[act.rate])),
    };
  }

  const api = { RULES, ACTIVITIES, lineTotal, totals, vatMention, nextNumber, addDays, invoiceMentions, checkInvoice, yearStatus };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Freelance = api;
})(this);
