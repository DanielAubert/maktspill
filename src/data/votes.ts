export interface Vote {
  id: string;
  title: string;
  description: string;
  category: string;
  date: string;
  forVotes: number;
  againstVotes: number;
  absent: number;
  passed: boolean;
  imageUrl: string;
  partyVotes: {
    party: string;
    shortName: string;
    color: string;
    forVotes: number;
    againstVotes: number;
    rebels: string[];
  }[];
  aiProposal: {
    title: string;
    content: string;
  };
}

export const votes: Vote[] = [
  {
    id: "elbil-moms-2026",
    title: "Elbilfordelene kuttes: Stortinget stemte for full momspåslag fra 2026",
    description: "Regjeringen foreslo å innføre full merverdiavgift (25%) på elbiler fra 1. januar 2026, etter gradvis utfasing av elbilfordelene. Forslaget møtte motstand fra opposisjonen som mente det ville bremse det grønne skiftet.",
    category: "KLIMA & TRANSPORT",
    date: "27. november 2024",
    forVotes: 89,
    againstVotes: 76,
    absent: 4,
    passed: true,
    imageUrl: "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=800&q=80",
    partyVotes: [
      { party: "Høyre", shortName: "H", color: "#0065F0", forVotes: 36, againstVotes: 0, rebels: [] },
      { party: "Fremskrittspartiet", shortName: "FrP", color: "#024F96", forVotes: 21, againstVotes: 0, rebels: [] },
      { party: "Arbeiderpartiet", shortName: "Ap", color: "#EF3340", forVotes: 0, againstVotes: 48, rebels: [] },
      { party: "Senterpartiet", shortName: "Sp", color: "#00843D", forVotes: 28, againstVotes: 0, rebels: [] },
      { party: "Sosialistisk Venstreparti", shortName: "SV", color: "#EB4036", forVotes: 0, againstVotes: 13, rebels: [] },
      { party: "Venstre", shortName: "V", color: "#00807B", forVotes: 0, againstVotes: 8, rebels: ["Guri Melby", "Sveinung Rotevatn"] },
      { party: "Miljøpartiet De Grønne", shortName: "MDG", color: "#429544", forVotes: 0, againstVotes: 3, rebels: [] },
      { party: "Rødt", shortName: "R", color: "#DA0000", forVotes: 0, againstVotes: 8, rebels: [] },
      { party: "Kristelig Folkeparti", shortName: "KrF", color: "#FFBE00", forVotes: 3, againstVotes: 0, rebels: ["Olaug Bollestad"] },
    ],
    aiProposal: {
      title: "Hva et kompromiss kunne sett ut",
      content: `Det finnes et mellomstandpunkt som ingen foreslo: Innfør moms gradvis basert på bilpris, ikke årstall.

Elbiler under 400.000 kr: momsfritak beholdes til 2028. Elbiler 400–600.000 kr: 12,5 % moms fra 2026. Elbiler over 600.000 kr: full moms (25 %) umiddelbart.

Hvorfor dette gir mening: Det beskytter førstegangsvelgeren av brukt Leaf eller MG4. Det treffer luksussegmentet som uansett har betalingsevne. Det gir staten 60–70 % av inntekten regjeringen ønsket. Og det beholder incentiv for massemarkedet der klimagevinsten faktisk ligger.

Innvendingen er åpenbar: mer komplisert regelverk. Men Norge har allerede progressive avgifter på fossile biler. Prinsippet finnes – det er bare å kopiere strukturen.

Taperne: Tesla Model S-kjøpere og Audi e-tron-entusiaster. De overlever nok.`
    }
  },
  {
    id: "ulv-lisensjakt-2024",
    title: "Ulv: Stortinget åpner for utvidet lisensjakt utenfor ulvesonen",
    description: "Flertallet vedtok å senke terskelen for lisensjakt på ulv utenfor ulvesonen, med mål om å redusere konflikten mellom rovdyr og beitenæring.",
    category: "MILJØ & LANDBRUK",
    date: "15. november 2024",
    forVotes: 95,
    againstVotes: 72,
    absent: 2,
    passed: true,
    imageUrl: "https://images.unsplash.com/photo-1507666664345-c49223375e33?w=800&q=80",
    partyVotes: [
      { party: "Høyre", shortName: "H", color: "#0065F0", forVotes: 36, againstVotes: 0, rebels: [] },
      { party: "Fremskrittspartiet", shortName: "FrP", color: "#024F96", forVotes: 21, againstVotes: 0, rebels: [] },
      { party: "Arbeiderpartiet", shortName: "Ap", color: "#EF3340", forVotes: 35, againstVotes: 13, rebels: ["Hadia Tajik", "Kamzy Gunaratnam"] },
      { party: "Senterpartiet", shortName: "Sp", color: "#00843D", forVotes: 28, againstVotes: 0, rebels: [] },
      { party: "Sosialistisk Venstreparti", shortName: "SV", color: "#EB4036", forVotes: 0, againstVotes: 13, rebels: [] },
      { party: "Venstre", shortName: "V", color: "#00807B", forVotes: 0, againstVotes: 8, rebels: [] },
      { party: "Miljøpartiet De Grønne", shortName: "MDG", color: "#429544", forVotes: 0, againstVotes: 3, rebels: [] },
      { party: "Rødt", shortName: "R", color: "#DA0000", forVotes: 0, againstVotes: 8, rebels: [] },
      { party: "Kristelig Folkeparti", shortName: "KrF", color: "#FFBE00", forVotes: 3, againstVotes: 0, rebels: [] },
    ],
    aiProposal: {
      title: "Hva et kompromiss kunne sett ut",
      content: `Ulvedebatten er fastlåst fordi begge sider snakker forbi hverandre. Her er et forslag som anerkjenner begge perspektiver:

Behold ulvesonen, men gjør den dynamisk. La bestandsmålet på 4-6 ynglinger være et intervall, ikke et tak. Når bestanden er i øvre sjikt, tillates mer uttak. Når den er lav, strammes inn.

For bønder utenfor sonen: Innfør en «rovdyrforsikring» finansiert av staten som garanterer full erstatning innen 14 dager – ikke måneder. Byråkratiet dreper tilliten mer enn ulven dreper sau.

For miljøsiden: Krev at all lisensjakt dokumenteres med GPS og video. Åpenhet bygger legitimitet.

Dette løser ikke den ideologiske konflikten. Men det reduserer den praktiske lidelsen på begge sider – og det er der politikken faktisk kan gjøre en forskjell.`
    }
  },
  {
    id: "stromstotte-naering-2024",
    title: "Strømstøtte til næringslivet forlenges til mars 2025",
    description: "Stortinget vedtok å forlenge den midlertidige strømstøtteordningen for små og mellomstore bedrifter ut første kvartal 2025.",
    category: "NÆRING & ENERGI",
    date: "21. november 2024",
    forVotes: 145,
    againstVotes: 22,
    absent: 2,
    passed: true,
    imageUrl: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=800&q=80",
    partyVotes: [
      { party: "Høyre", shortName: "H", color: "#0065F0", forVotes: 36, againstVotes: 0, rebels: [] },
      { party: "Fremskrittspartiet", shortName: "FrP", color: "#024F96", forVotes: 21, againstVotes: 0, rebels: [] },
      { party: "Arbeiderpartiet", shortName: "Ap", color: "#EF3340", forVotes: 48, againstVotes: 0, rebels: [] },
      { party: "Senterpartiet", shortName: "Sp", color: "#00843D", forVotes: 28, againstVotes: 0, rebels: [] },
      { party: "Sosialistisk Venstreparti", shortName: "SV", color: "#EB4036", forVotes: 13, againstVotes: 0, rebels: [] },
      { party: "Venstre", shortName: "V", color: "#00807B", forVotes: 8, againstVotes: 0, rebels: [] },
      { party: "Miljøpartiet De Grønne", shortName: "MDG", color: "#429544", forVotes: 0, againstVotes: 3, rebels: [] },
      { party: "Rødt", shortName: "R", color: "#DA0000", forVotes: 0, againstVotes: 8, rebels: [] },
      { party: "Kristelig Folkeparti", shortName: "KrF", color: "#FFBE00", forVotes: 3, againstVotes: 0, rebels: [] },
    ],
    aiProposal: {
      title: "Hva et kompromiss kunne sett ut",
      content: `Strømstøtte er symptombehandling. Men når pasienten blør, stopper du blødningen først.

Forslaget er fornuftig på kort sikt, men burde koblet støtten til energieffektivisering. For hver krone i strømstøtte, krev at bedriften dokumenterer én tiltak for å redusere fremtidig forbruk.

Alternativt: Gjør støtten til et lån med 0% rente og 5 års tilbakebetalingstid – men ettergis hvis bedriften investerer tilsvarende beløp i fornybar energi eller effektivisering innen 2027.

Dette ville kostet staten det samme på kort sikt, men skapt varige insentiver for omstilling.

Ingen foreslo dette. Alle var for opptatt av å «vinne» nyhetsdekningen.`
    }
  }
];

export function getVoteById(id: string): Vote | undefined {
  return votes.find(v => v.id === id);
}
