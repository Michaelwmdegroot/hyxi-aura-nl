# Aanvraagadres en sluitknop — 7 december 2026

- Advieswizard: zes contactvelden in hetzelfde 2-koloms grid; straatnaam + huisnummer naast telefoonnummer, zonder nieuwe stap. Native autofill address-line1. De offerteflow krijgt hetzelfde installatieadresveld.
- Nieuwe formulieren vereisen het adres. API blijft compatibel met oude cached clients zonder de nieuwe sleutel. Indien aangeboden: trim, maximaal 160 tekens, één regel met minimaal een letter en cijfer; huisnummertoevoegingen toegestaan. Geen externe adreslookup.
- Adres gaat via het bestaande POST-contract naar de versleutelde payload, CRM-mail (onderwerp blijft klantnaam | woonplaats), geautoriseerde Beheer-detailweergave en bestaande privacyexport. Geen aparte DB-kolom of migratie. Historische records blijven leesbaar; de afzonderlijke salesnotificatie blijft minimaal. Geen adres in GTM, analytics, URL of lokale opslag.
- Privacyverklaring versie 7 december 2026; het nieuwe adrescontract krijgt die versie in DB en CRM-mail; het compatibiliteitspad zonder adres houdt de oude versie.
- Sluitknop in dezelfde flexrij als merk en stapindicator, symmetrisch inline SVG, ronde 38 px desktop / 44 px mobiel, focus/escape/disabled-bij-verzending behouden.
- Uitgebreide synthetische API-, browser-, DB-, beheer- en privacyregressies. Uitvoeren via bestaande CI; geen echte aanvragen, e-mails, advertentiesignalen, productie-DB-wijzigingen of assortimentwijzigingen.
- Merge naar main alleen na groene relevante checks; Hostinger publicatie afzonderlijk verifiëren.
