import { z } from 'zod';
import { isSelectable } from '../src/assortment-registry.mjs';
import { validateIvoSelection } from '../src/ivo-selection-review.mjs';
import { IVO_PUBLIC_CATALOG } from '../src/catalog-release.mjs';
import { IVO_MASTER_ID, findIvoSku } from '../src/ivo-assortment-review.mjs';
// Route B: exact 14-SKU non-binding requests plus unconfigured human-advice inquiries.
// A successful lead is never certification or an installation agreement; sales must check candidates.

const clean = z.string().trim();
const line = max => clean.max(max).refine(value => !/[\r\n\u0000-\u0008\u000b-\u001f]/.test(value), 'Gebruik één regel tekst.');
const optionalUtm = line(120).optional();

export const leadSchema = z.object({
  fullName: line(100).min(2, 'Vul je naam in.').refine(value => /\p{L}/u.test(value), 'Vul je naam in.'),
  email: clean.max(254).email('Vul een geldig e-mailadres in.').transform(value => value.toLowerCase()),
  phone: line(25).min(8, 'Vul een telefoonnummer in.').refine(value => /^(?:\+|00)?[\d ()-]+$/.test(value) && value.replace(/\D/g, '').length >= 9 && value.replace(/\D/g, '').length <= 15, 'Controleer je telefoonnummer.'),
  postcode: clean.regex(/^[1-9]\d{3}\s?[a-zA-Z]{2}$/, 'Vul een Nederlandse postcode in.').transform(value => value.replace(/\s/g, '').toUpperCase()),
  city: line(100).min(2, 'Vul je woonplaats in.').optional(),
  // Older cached clients may omit this key; both current forms require it.
  streetAddress: line(160).min(3, 'Vul je straatnaam en huisnummer in.')
    .refine(value => /\p{L}/u.test(value) && /[0-9]/.test(value) && !/[\u0000-\u001f\u007f]/.test(value), 'Vul je straatnaam en huisnummer in op één regel.').optional(),
  consent: z.literal(true, { error: 'Bevestig dat we je over deze aanvraag mogen benaderen.' }),
  intent: z.literal('quote').optional(),
  projectDetails: z.string().trim().max(1000).refine(value=> !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value),'Verwijder ongeldige tekens.').optional(),
  profile: z.object({
    solar: z.enum(['yes', 'planned', 'no']),
    annualUsage: z.number().int().min(500).max(100000).nullable(),
    goal: z.enum(['solar', 'prices', 'backup', 'unsure']),
    phase: z.enum(['single', 'three', 'unknown']),
    moduleType: z.literal(9),
    moduleCount: z.number().int().min(1).max(6),
    offerPhase: z.enum(['single','three']).optional(),
    adviceUnconfigured: z.literal(true).optional(),
    // These are required as one validated group only for Ivo's 14-SKU intake.
    catalogVersion: z.literal(IVO_MASTER_ID).optional(),
    selectedSku: z.string().max(48).optional(),
    inverterKw: z.number().int().min(1).max(30).optional(),
    inverterModelReference: line(40).optional(),
  }).strict().superRefine((p,ctx)=>{
    const chosenPhase=p.offerPhase || (p.phase==='unknown'?'single':p.phase);
    const ivoMode=IVO_PUBLIC_CATALOG || (process.env.AURA_IVO_FOURTEEN_ENABLED==='true' && process.env.NODE_ENV==='test');
    // No silent default to an inverter when two physical products share a capacity.
    if(ivoMode){
      // A visitor who does not know the connection or inverter may still request
      // human advice. This path deliberately has no priced SKU or snapshot.
      // Any attempted product claim must pass the exact current catalog contract.
      const noProductFields=p.offerPhase===undefined && p.catalogVersion===undefined &&
        p.selectedSku===undefined && p.inverterKw===undefined && p.inverterModelReference===undefined;
      const generalAdvice=noProductFields && (
        (p.adviceUnconfigured===true && p.moduleCount===1) ||
        (p.adviceUnconfigured===undefined && p.phase==='unknown' && p.goal==='unsure')
      );
      if(generalAdvice)return;
      if(p.adviceUnconfigured===true){
        ctx.addIssue({code:'custom',path:['adviceUnconfigured'],message:'Een algemene adviesaanvraag mag geen pakket of omvormer claimen.'});
        return;
      }
      if(IVO_PUBLIC_CATALOG && p.catalogVersion!==IVO_MASTER_ID)ctx.addIssue({code:'custom',path:['catalogVersion'],message:'Vernieuw de pagina voor de actuele pakketprijzen.'});
      const checked=validateIvoSelection({
        phase:chosenPhase,count:p.moduleCount,
        inverterKw:p.inverterKw,inverterModelReference:p.inverterModelReference,
        selectedSku:p.selectedSku,
      });
      if(!checked.ok)ctx.addIssue({code:'custom',path:['selectedSku'],
        message:'Selecteer een geldige combinatie van fase, opslag en exact omvormermodel.'});
      return;
    }
    if(p.adviceUnconfigured===true||p.catalogVersion!==undefined||p.selectedSku!==undefined||p.inverterKw!==undefined||p.inverterModelReference!==undefined){
      ctx.addIssue({code:'custom',path:['selectedSku'],message:'Deze nieuwe productconfiguratie is nog niet gepubliceerd.'});
      return;
    }
    if (!isSelectable(chosenPhase,p.moduleCount,true)) {
      ctx.addIssue({code:'custom',path:['moduleCount'],message:'Deze BAT-Q9-combinatie is niet vrijgegeven.'});
    }
  }),
  attribution: z.object({
    utm_source: optionalUtm,
    utm_medium: optionalUtm,
    utm_campaign: optionalUtm,
  }).strict().optional(),
  website: line(200).optional().default(''),
}).strict();

export function validateLead(input) {
  const result = leadSchema.safeParse(input);
  if (result.success) {
    const p=result.data.profile;
    if(p.selectedSku){
      const pack=findIvoSku(p.selectedSku);
      if(pack) p.selectionSnapshot={sku:pack.sku,masterId:IVO_MASTER_ID,inverterModelReference:pack.inverterModelReference,inverterKw:pack.inverterKw,incVatCents:pack.incVatCents,exVatCents:pack.exVatCents,technicalRelease:'pending',installationScope:'standard_included'};
    }
    return result;
  }
  const fields = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (typeof field === 'string' && !fields[field]) fields[field] = issue.message;
  }
  return { success: false, fields };
}
