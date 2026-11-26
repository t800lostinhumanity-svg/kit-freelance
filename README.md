# 🧾 Kit Freelance

[![tests](https://github.com/t800lostinhumanity-svg/kit-freelance/actions/workflows/tests.yml/badge.svg)](https://github.com/t800lostinhumanity-svg/kit-freelance/actions/workflows/tests.yml)

**Quotes, compliant invoices and turnover follow-up for French micro-entrepreneurs — in the browser, with no account and no server.**

**▶️ [Open the kit](https://t800lostinhumanity-svg.github.io/kit-freelance/)** (in French)

![Printed invoice](screenshot-print.png)

## What it does

- **Quotes → invoices → credit notes**, with **sequential numbers without gaps** per year (`D-2027-0001`, `F-2027-0001`, `A-2027-0001`). An issued invoice can no longer be edited or deleted: you cancel it with a credit note, as the law requires.
- **Compliance check before issuing**: "EI" after the name, SIRET, addresses, client SIREN for business clients, service date, lines.
- **Legal mentions added automatically**, including the VAT-exemption wording, which **changed on 1 September 2026** (from *art. 293 B du CGI* to *article L.223-3 du CIBS*): the right one is chosen from the invoice date. Late-payment penalties, the €40 recovery fee for business clients, nature of the operation.
- **Print or save as PDF** with a clean invoice layout.
- **Turnover follow-up** on cashed amounts: use of the micro-entreprise ceiling, **VAT exemption thresholds** (warning at 80 %, base and increased thresholds), **estimated social contributions per quarter** to set money aside.
- **Your data stays yours**: saved in the browser, export / import as JSON.

## Rules used (checked on 26 November 2026)

| Item | Value |
|---|---|
| Micro-entreprise ceiling, services | €83,600 (2026-2028) |
| Micro-entreprise ceiling, sales | €203,100 (2026-2028) |
| VAT exemption, services | €37,500 (increased threshold €41,250) |
| VAT exemption, sales | €85,000 (increased threshold €93,500) |
| Contribution rates 2026 | 25.6 % liberal services (BNC) · 21.2 % commercial services (BIC) · 12.3 % sales |

All figures live in one place ([`freelance.js`](freelance.js), `RULES`) with their check date. **Always confirm on urssaf.fr and service-public.fr**: rates change every year.

## Limits — read before using it

- **E-invoicing reform**: micro-entrepreneurs must be able to **receive** e-invoices through an approved platform since 1 September 2026, and must **issue** structured e-invoices to business clients from **1 September 2027**. From then on, B2B invoices will have to go through an approved platform; this kit remains useful for quotes, B2C invoices and follow-up.
- Contribution estimates exclude the CFP, the optional flat-rate income tax (versement libératoire) and ACRE.
- Not legal or accounting advice.

## Tech

Plain HTML / CSS / JavaScript, localStorage, print CSS. Rules and calculations in `freelance.js`, tested with `node --test` (rounding, numbering, VAT mention switch date, compliance check, thresholds, contributions). An end-to-end browser run (company → client → invoice → issue → payment → follow-up) was used to check the whole flow.

---

**Author:** Antoine Ricci — Systems & Network Technician in training, future freelance consultant in AI × cybersecurity · [GitHub](https://github.com/t800lostinhumanity-svg) · [LinkedIn](https://www.linkedin.com/in/antoine-ricci-389471452/) · MIT licence

🇫🇷 *Devis, factures conformes (nouvelle mention CIBS au 1er septembre 2026) et suivi du chiffre d'affaires pour micro-entrepreneurs. Tout reste dans le navigateur.*
