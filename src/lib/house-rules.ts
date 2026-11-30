export const houseRules = [
  { title: "Arrivée et départ", text: "Arrivée : à partir de 14h — Départ : avant 12h" },
  { title: "Respect du voisinage", text: "Merci de maintenir un niveau sonore raisonnable, surtout après 22h. Les fêtes et rassemblements ne sont pas autorisés." },
  { title: "Propreté", text: "Garder le studio propre et rangé. Merci de jeter les déchets dans les poubelles prévues. La cuisine doit être laissée propre après utilisation." },
  { title: "Interdictions", text: "Il est strictement interdit de fumer à l’intérieur du studio. Les animaux ne sont pas autorisés sauf accord préalable." },
  { title: "Voyageurs et visiteurs", text: "L’hébergement de personnes supplémentaires non déclarées est interdit." },
  { title: "Sécurité", text: "Veuillez éteindre les lumières, appareils électriques et bien fermer la porte lorsque vous sortez. Ne laissez jamais la clé à l'extérieur ou dans la serrure extérieure ; remettez là dans le boîtier prévu." },
  { title: "Équipements", text: "Merci d'utiliser les équipements avec soin. En cas de dommage, perte ou problème, veuillez le signaler immédiatement." },
  { title: "Utilisation responsable", text: "L’eau et l’électricité doivent être utilisés raisonnablement. Ne pas déplacer le mobilier sans nécessité." },
  { title: "Respect du règlement", text: "Un manquement grave peut entraîner la résiliation anticipée du séjour dans les conditions prévues par le contrat et la loi marocaine." },
  { title: "Respect de la loi marocaine", text: "Le locataire s’engage à utiliser le logement conformément à la législation marocaine et aux articles 5 et 6 du contrat." },
];

export const rentalTerms = [
  { title: "Objet du contrat", text: "La location temporaire du logement meublé identifié au contrat est réservée à un usage d’habitation temporaire et privé. Tout usage commercial, professionnel, illicite ou contraire à la destination du logement est interdit." },
  { title: "Durée de la location", text: "Les dates d’arrivée et de départ figurent au contrat. L’arrivée se fait à partir de 14 h et le départ avant 12 h. Toute prolongation nécessite l’accord préalable du bailleur et le paiement correspondant. Le locataire s’engage à libérer le logement à la date et à l’heure convenues." },
  { title: "Prix et modalités de paiement", text: "Le nombre de nuitées et le montant total en dirhams figurent au contrat. Le règlement s’effectue selon les modalités convenues entre les parties. Les frais de réparation ou de remplacement liés à la casse, à la détérioration ou à la perte des biens du logement sont à la charge du locataire lorsqu’ils sont imputables à lui-même ou à ses accompagnants." },
  { title: "Identification des occupants", text: "Le locataire s’engage à déclarer le nombre d’occupants et à communiquer des informations exactes sur leur identité, conformément aux formalités légales applicables. L’hébergement de personnes supplémentaires non déclarées est interdit. Le locataire répond du comportement des personnes qu’il autorise à accéder au logement." },
  { title: "Interdiction de toute activité illégale", text: "Le logement doit être utilisé dans le respect des lois et règlements du Royaume du Maroc. Sont notamment interdits les crimes et délits, les activités liées aux substances illicites, la prostitution, l’exploitation et la traite des personnes, la vente, le stockage ou la distribution de produits interdits, la fraude, l’escroquerie, le blanchiment ainsi que les atteintes à l’ordre public, à la sécurité ou aux bonnes mœurs. Le locataire s’engage à ne pas permettre, faciliter ou tolérer un usage illicite du logement par un tiers. Il répond de ses actes et des actes illicites des personnes qu’il introduit, dans les limites prévues par la loi." },
  { title: "Responsabilité du locataire", text: "Le locataire prend soin du logement, du mobilier et des équipements, signale immédiatement toute panne, anomalie ou détérioration et respecte les règles de sécurité et de bon voisinage. Il répond des actes et dommages qui lui sont imputables, ainsi que de ceux des personnes qu’il autorise à accéder au logement, dans les conditions prévues par la législation marocaine. Le bailleur ne répond pas des conséquences des actes illégaux, des comportements personnels ou des engagements du locataire ou de ses accompagnants lorsque ces faits ne résultent pas d’une faute ou d’un manquement du bailleur à ses obligations légales." },
  { title: "Respect du règlement intérieur", text: "Le locataire reconnaît avoir reçu, lu et accepté le règlement intérieur annexé, qui fait partie intégrante du contrat. Un manquement grave peut entraîner la résiliation du séjour dans les conditions légalement applicables, sans préjudice des réparations éventuellement dues." },
  { title: "Interdiction de sous-location et de cession", text: "Il est interdit de sous-louer, céder ou mettre le logement à disposition d’un tiers, gratuitement ou contre paiement, sans autorisation écrite préalable du bailleur. Il est également interdit de publier ou de proposer le logement à la location au nom du locataire ou d’un tiers." },
  { title: "État du logement et restitution des clés", text: "Le locataire reconnaît prendre possession d’un logement conforme à son usage et s’engage à le restituer dans un état normal de propreté et de conservation, compte tenu de son utilisation habituelle. Les clés sont rendues selon les modalités communiquées par le bailleur. Toute perte ou détérioration doit être signalée immédiatement et peut donner lieu à la facturation des frais réels de remplacement." },
  { title: "Résiliation et non-respect des engagements", text: "En cas de violation grave des obligations contractuelles, notamment en cas d’activité illégale, de dégradation volontaire, de nuisances importantes ou de manquement grave au règlement intérieur, le bailleur peut engager les démarches de résiliation anticipée conformément à la législation marocaine. Les dommages et intérêts éventuels peuvent être réclamés par les voies légales." },
  { title: "Acceptation et signature", text: "Par la mention « Lu et approuvé » et sa signature, le locataire déclare avoir lu et compris le présent contrat et son règlement annexé, en accepter les conditions, respecter les lois marocaines durant le séjour et répondre des actes et dommages qui lui sont imputables. Le contrat est établi en deux exemplaires, un pour chaque partie." },
];

export const houseRulesVersion = "2026-11-30-fr-v3";

export const bookingTermsText = [rentalTerms, houseRules].map((clauses, index) => [
  index === 0 ? "Conditions de location temporaire" : "Annexe — Règlement intérieur",
  ...clauses.map(({ title, text }, number) => `${number + 1}. ${title}\n${text}`),
].join("\n\n")).join("\n\n");

export const houseRulesContact = "+212 629 27 53 82";

export const demoTerms = "Simulation de réservation. Les dates et les tarifs sont indicatifs. Aucun séjour, paiement ou contrat réel ne résulte de cette simulation.";
