# Ivo — HYXI AURA 14-variantenprijsmaster | Review & uitvoeringsplan

**Datum:** 30 november 2026  
**Bron:** veertien regels uit de door de eigenaar gedeelde tabel van Ivo (in chat)  
**Opdrachtgever heeft bevestigd:** de veertien regels **vervangen** het huidige websiteassortiment van twaalf  
**Besluit:** **wel** de doelstructuur/SKU's uitschrijven en testen; **niet** de onzekere verkoopcondities als definitief live overnemen

## Verwijzing naar bron

Dit bestand bevat **alleen consumentenverkoopprijzen**. Inkoop-/leverancierskosten, marges en brutowinst uit Ivo's tabel zijn commercieel gevoelig en worden niet in de publieke repository gekopieerd. In de bron staan alle rijen als **HOLD** en de externe SKU/Odoo-koppeling als **Nog te koppelen**. De kolom na de vetgedrukte consumentenprijzen komt overeen met brutoprijs / 1,21 (afgerond op cent). Of de nieuwe prijs ook **standaardinstallatie** bevat, staat niet expliciet in Ivo's tabel. De oude contractuele afspraak over standaardinstallatie van de vorige prijslijst wordt daarom niet automatisch toegekend aan deze nieuwe bedragen.

## Doelassortiment, nog niet gepubliceerd

| Fase | Capaciteit marketing | BAT-Q9 | Omvormer | Voorgestelde website-SKU | Bruto consumentenprijs (incl. 21% btw) | Status |
|---|---:|---:|---|---|---:|---|
| 1 | 9 kWh | 1 | HYX-H5K-HSA2 · 5 kW | `HYX-AUR-09-050-1` | € 6.995,00 | HOLD |
| 1 | 18 kWh | 2 | HYX-H5K-HSA2 · 5 kW | `HYX-AUR-18-050-1` | € 8.695,00 | HOLD |
| 3 | 9 kWh | 1 | HYX-H5K-HTA2 · 5 kW | `HYX-AUR-09-050-3` | € 7.195,00 | HOLD |
| 3 | 9 kWh | 1 | HYX-H10K-HTA2 · 10 kW | `HYX-AUR-09-100-3` | € 7.495,00 | HOLD |
| 3 | 18 kWh | 2 | HYX-H8K-HTA2 · 8 kW | `HYX-AUR-18-080-3` | € 9.095,00 | HOLD |
| 3 | 18 kWh | 2 | HYX-H10K-HTA2 · 10 kW | `HYX-AUR-18-100-3` | € 9.195,00 | HOLD |
| 3 | 27 kWh | 3 | HYX-H10K-HTA2 · 10 kW | `HYX-AUR-27-100-3` | € 11.395,00 | HOLD |
| 3 | 27 kWh | 3 | HYX-H12K-HTA2 · 12 kW | `HYX-AUR-27-120-3` | € 11.595,00 | HOLD |
| 3 | 36 kWh | 4 | HYX-H12K-HTA2 · 12 kW | `HYX-AUR-36-120-3` | € 13.895,00 | HOLD |
| 3 | 36 kWh | 4 | HYX-H15K-HTA2 · 15 kW | `HYX-AUR-36-150-3` | € 14.295,00 | HOLD |
| 3 | 45 kWh | 5 | HYX-H15K-HTA2 · 15 kW | `HYX-AUR-45-150-3` | € 16.495,00 | HOLD |
| 3 | 45 kWh | 5 | HYX-H20K-HTA2 · 20 kW | `HYX-AUR-45-200-3` | € 16.795,00 | HOLD |
| 3 | 54 kWh | 6 | HYX-H20K-HTA2 · 20 kW | `HYX-AUR-54-200-3` | € 18.995,00 | HOLD |
| 3 | 54 kWh | 6 | HYX-H30K-HTA2 · 30 kW | `HYX-AUR-54-300-3` | € 19.795,00 | HOLD |

**Reconciliatie:** 14/14 rijen, 14 unieke website-SKU's; 5 ongewijzigde SKU-identiteiten met herziene bedragen, 9 nieuw voorgestelde SKU-identiteiten. 7 van de 12 eerdere fysieke configuraties vervallen uit de *nieuwe doelcatalogus* maar mogen niet uit historisch Odoo/CRM-dossier worden verwijderd.

### Vijf ongewijzigde SKU's met nieuwe verkoopprijs

| SKU | Oude bruto consumentenprijs | Ivo nieuw | Verschil |
|---|---:|---:|---:|
| `HYX-AUR-09-050-1` | € 5.564,79 | € 6.995,00 | + € 1.430,21 |
| `HYX-AUR-18-050-1` | € 7.379,79 | € 8.695,00 | + € 1.315,21 |
| `HYX-AUR-09-100-3` | € 6.169,79 | € 7.495,00 | + € 1.325,21 |
| `HYX-AUR-18-100-3` | € 7.984,79 | € 9.195,00 | + € 1.210,21 |
| `HYX-AUR-27-100-3` | € 9.678,79 | € 11.395,00 | + € 1.716,21 |

### Zeven oude configuraties zonder nieuwe equivalent in Ivo's lijst

- 1-fase 27, 36, 45 en 54 kWh met 5-kW-HSA2-omvormer
- 3-fasen 36, 45 en 54 kWh met 10-kW-HTA2-omvormer

**Niet** de prijs van een anders geconfigureerde 12-/15-/20-/30-kW-omvormer op deze oude SKU plakken. Oude aanvragen refereren naar hun oorspronkelijke configuratie en prijscontext.

## Noodzakelijke nieuwe configuratorlogica

1. **Fase kiezen:** 1 fase (2 varianten) of 3 fasen (12 varianten).
2. **Aantal BAT-Q9-modules kiezen:** 1–2 bij 1 fase, 1–6 bij 3 fasen. Houd bestaande max van 6.
3. **Omvormer kiezen:** gefilterde exacte opties voor die specifieke fase+modulecombinatie; bij 3 fasen vrijwel iedere capaciteit twee vermogensmogelijkheden. Niet automatisch dezelfde prijs voor `phase + count` aannemen.
4. **Canonical website-SKU** als exacte waarde `phase + moduleCount + inverterModelReference`, onafhankelijk van gebruikersinvoer zoals een vrijblijvende prijslabelstring. Gebruik een whitelist in Zod; niet vrije willekeurige `inverterKw`.
5. **Aanvraagroute / Odoo:** verstuur naar dezelfde bestaande mailbox en salesnotificatie; voeg exacte bevestigde `selectedSku` én invertermodel toe. Bewaar prijsmasterversie en op het moment van aanvraag getoonde consumentenprijs als snapshot in de interne presentatie/notificatie. Historische aanvragen moeten blijven leesbaar met hun oorspronkelijke SKU en gegevens.
6. **Cross-validation:** 9-kWh/3-fasen/5-kW mag nooit op 10-kW-SKU uitkomen; idem 54-kWh/3-fasen/20 vs 30 kW. Test dubbele inzendingen en onbekende SKU bij 422, niet impliciet op default power terugvallen.
7. **Bruto/netto:** bron van waarheid is de **14 bruto consumentenprijzen in integer eurocenten**; netto = bruto / 1,21, op cent afgerond. Geen bruto-marge- of inkoopdata naar publieke HTML of JSON.
8. **Voorwaardelijke presentatie:** zolang installatie-inclusie/technische compatibiliteit niet is bevestigd, nooit de nieuwe bedragen publiek presenteren als `incl. standaardinstallatie` of als technisch leverbaar. Bestaande site houdt de laatste vrijgegeven prijsversie.

## Vrijgavegates

- [x] Eigenaar: Ivo's 14 regels vervangen het huidige doelassortiment van 12.
- [x] Doel-SKU's en bedragen voorbereid in `src/ivo-assortment-review.mjs`, expliciet status HOLD.
- [x] Automatische audit van de 14 rijen en unieke productidentiteit.
- [ ] **Ivo bevestigt:** alle 14 prijzen zijn definitieve consumentenverkoopprijzen incl. btw, inclusief/exclusief **standaardinstallatie**.
- [ ] **Sales/Odoo:** alle 14 voorgestelde website-SKU's koppelen aan de juiste interne product-ID's of bevestigen dat e-mailimport vrije SKU-velden mag gebruiken.
- [ ] **Installateur/importeur:** alle 14 omvormer-/capaciteitscombinaties, vereiste onderdelen, back-upgroepen, installatiegrenzen en garantie met actuele technische documentatie toetsen; 20/30-kW-beschikbaarheid bevestigen.
- [ ] **Development:** bouw afzonderlijke niet-publieke 14-varianten-configurator met vermogen als derde keuze en test op 320/390/768/1440 px, zonder de werkende live 12-SKU intake te breken.
- [ ] **Release:** na aftekening aparte publicatie-PR naar `main`, CI/browser/Hostinger/Beheer/MySQL en één testaanvraag met exact geselecteerde omvormer/SKU en Odoo-ontvangst.

Tot bovenstaande gates: **niet naar `main` mergen**, geen live prijsvervanging, geen advertenties/conversies/CRM-configuratie aanpassen. Legacy 12 blijven live onder bestaande voorwaarden en de zeven oude fysieke opstellingen worden pas bij de nieuwe release uit de *actieve configurator* gehaald.
