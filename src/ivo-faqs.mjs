import { faqs } from './product-data.mjs';
import { IVO_PUBLIC_CATALOG } from './catalog-release.mjs';
const replacements={
 'Wat kost een HYXI AURA inclusief installatie?':'De 14 pakketprijzen zijn inclusief 21% btw en standaardinstallatie. Technische geschiktheid en leverbaarheid worden vooraf gecontroleerd. Eventueel meerwerk bespreken we na de installatiecheck. Een vrijblijvende aanvraag is nog geen definitieve offerte.',
 'Is de AURA geschikt voor 1 fase én 3 fasen?':'Er zijn 14 geprijsde BAT-Q9-configuraties: twee voor 1 fase met 5 kW en 9 of 18 kWh, en twaalf voor 3 fasen met 5 tot 30 kW en 9 tot circa 54 kWh. De exacte combinatie, aansluiting en back-upgroepen worden per woning gecontroleerd.',
 'Kan ik klein beginnen en later uitbreiden?':'Binnen de BAT-Q9-familie zijn één tot zes modules per omvormer voorzien. Dat is maximaal 54,24 kWh nominaal en 51,6 kWh bruikbaar (afgerond 54 kWh in de pakketnaam). Uitbreiden is alleen mogelijk na controle van controller, omvormer, mechanische montage en de installatie. Niet iedere combinatie is bevestigd.'
};
if(IVO_PUBLIC_CATALOG){
 replacements['Wat kost een HYXI AURA inclusief installatie?']='De 48 pakketprijzen zijn inclusief 21% btw en standaardinstallatie. Technische geschiktheid en leverbaarheid worden vooraf gecontroleerd. Eventueel meerwerk bespreken we na de installatiecheck. Een vrijblijvende aanvraag is nog geen definitieve offerte.';
 replacements['Is de AURA geschikt voor 1 fase én 3 fasen?']='Er zijn 48 geprijsde BAT-Q9-configuraties: 1 fase met 5 kW en 3 fasen met 5, 8, 10, 12, 15, 20 of 30 kW. Bij beide aansluitingen zijn prijzen beschikbaar voor 9 tot circa 54 kWh. De exacte combinatie, aansluiting en back-upgroepen worden per woning gecontroleerd.';
}
export const ivoFaqs=Object.freeze(faqs.map(item=>Object.freeze({...item,answer:replacements[item.question]||item.answer})));
