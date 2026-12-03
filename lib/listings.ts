export type Listing = {
  id: number; title: string; city: string; area: string; price: number;
  bedrooms: number; guests: number; wifi: number; airport: number;
  verified: string; host: string; agent: string; generator: boolean;
  water: boolean; aircon: boolean; guard: boolean;
  road: "Praticable" | "Délicat en saison des pluies"; photos: string[];
};

export const IMAGE = {
  doualaVilla: "/listings/douala-villa.webp",
  yaoundeApartment: "/listings/yaounde-appartement.webp",
  yaoundeVilla: "/listings/yaounde-villa-odza.webp",
  librevilleVilla: "/listings/libreville-villa.webp",
  librevilleNew: "/listings/libreville-villa-2.webp",
  librevilleSabliere: "/listings/libreville-villa-sabliere.webp",
  abidjanVilla: "/listings/abidjan-villa.webp",
  abidjanApartment: "/listings/abidjan-appartement-marcory.webp",
  abidjanMbadon: "/listings/abidjan-villa-mbadon.webp",
  dakarVilla: "/listings/dakar-villa.webp",
  dakarApartment: "/listings/dakar-appartement-ngor.webp",
  dakarMamelles: "/listings/dakar-villa-mamelles.webp",
  exterior: "https://images.unsplash.com/photo-1758716768666-2692b302a5e7?auto=format&fit=crop&q=82&w=1800",
  living: "https://images.unsplash.com/photo-1759691555010-7f3f8674d2f2?auto=format&fit=crop&q=82&w=1800",
  living2: "https://images.unsplash.com/photo-1760067537639-0fb475c87657?auto=format&fit=crop&q=82&w=1800",
  bedroom: "https://images.unsplash.com/photo-1771287491132-4954b32210d6?auto=format&fit=crop&q=82&w=1800",
  bedroom2: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&q=82&w=1800",
  kitchen: "https://images.unsplash.com/photo-1749705304144-6905847ad4a0?auto=format&fit=crop&q=82&w=1800",
  bathroom: "https://images.unsplash.com/photo-1771681278369-e2a5480b8c29?auto=format&fit=crop&q=82&w=1800",
  courtyard: "https://images.unsplash.com/photo-1719299224395-d972420665a9?auto=format&fit=crop&q=82&w=1800",
  villa: "https://images.unsplash.com/photo-1766937754720-4d30de201fd1?auto=format&fit=crop&q=82&w=1800",
  apartment: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=82&w=1800",
};
const basePhotos = [IMAGE.exterior, IMAGE.living, IMAGE.bedroom, IMAGE.kitchen, IMAGE.bathroom, IMAGE.bedroom2, IMAGE.courtyard, IMAGE.living2];
const rotate = (n: number) => [...basePhotos.slice(n), ...basePhotos.slice(0, n)];

// Aucun média pilote ne doit être présenté comme la photographie certifiée
// d'un logement réel. Chaque couverture est toutefois unique afin d'éviter
// tout amalgame entre deux biens ou deux villes.
export const VERIFIED_PHOTO_IDS = new Set<number>([]);

const rawListings: Listing[] = [
  { id: 1, title: "Appartement 2 chambres, résidence sécurisée", city: "Douala", area: "Bonamoussadi", price: 32000, bedrooms: 2, guests: 4, wifi: 18, airport: 24, verified: "Non réalisé", host: "Résidence Les Palmiers", agent: "Serge", generator: true, water: true, aircon: true, guard: true, road: "Praticable", photos: rotate(1) },
  { id: 2, title: "Studio meublé d’affaires, immeuble moderne", city: "Douala", area: "Akwa", price: 24000, bedrooms: 1, guests: 2, wifi: 25, airport: 22, verified: "Non réalisé", host: "Résidence Les Palmiers", agent: "Serge", generator: true, water: true, aircon: true, guard: true, road: "Praticable", photos: rotate(2) },
  { id: 3, title: "Villa 4 chambres avec cour, idéale famille", city: "Douala", area: "Logpom", price: 58000, bedrooms: 4, guests: 8, wifi: 12, airport: 35, verified: "Non réalisé", host: "M. Ekambi", agent: "Aminatou", generator: true, water: true, aircon: true, guard: true, road: "Délicat en saison des pluies", photos: [IMAGE.doualaVilla, ...rotate(3).slice(0, 7)] },
  { id: 4, title: "Appartement 3 chambres, vue dégagée sur le Wouri", city: "Douala", area: "Bonapriso", price: 75000, bedrooms: 3, guests: 6, wifi: 30, airport: 20, verified: "Non réalisé", host: "Résidence Les Palmiers", agent: "Serge", generator: true, water: true, aircon: true, guard: true, road: "Praticable", photos: rotate(4) },
  { id: 5, title: "Duplex meublé, résidence avec parking", city: "Douala", area: "Makepe", price: 41000, bedrooms: 3, guests: 6, wifi: 15, airport: 25, verified: "Non réalisé", host: "Mme Ngo Bell", agent: "Aminatou", generator: true, water: true, aircon: true, guard: false, road: "Praticable", photos: rotate(5) },
  { id: 6, title: "Chambre double en résidence hôtelière", city: "Douala", area: "Bonanjo", price: 28000, bedrooms: 1, guests: 2, wifi: 20, airport: 15, verified: "Non réalisé", host: "Hôtel du Port", agent: "Serge", generator: true, water: true, aircon: true, guard: true, road: "Praticable", photos: rotate(6) },
  { id: 7, title: "Grand appartement familial, cinq couchages", city: "Douala", area: "Deido", price: 35000, bedrooms: 3, guests: 5, wifi: 10, airport: 28, verified: "Non réalisé", host: "M. Ekambi", agent: "Aminatou", generator: false, water: true, aircon: true, guard: false, road: "Praticable", photos: rotate(7) },
  { id: 8, title: "Studio calme, proche commerces et transports", city: "Douala", area: "Bonamoussadi", price: 19000, bedrooms: 1, guests: 2, wifi: 10, airport: 20, verified: "Non réalisé", host: "Résidence Les Palmiers", agent: "Serge", generator: false, water: true, aircon: false, guard: true, road: "Praticable", photos: [IMAGE.apartment, ...rotate(0).slice(0, 7)] },
  { id: 9, title: "Appartement meublé avec balcon, quartier résidentiel", city: "Yaoundé", area: "Bastos", price: 52000, bedrooms: 2, guests: 4, wifi: 25, airport: 38, verified: "Non réalisé", host: "Inventaire partenaire", agent: "Équipe Yaoundé", generator: true, water: true, aircon: true, guard: true, road: "Praticable", photos: [IMAGE.yaoundeApartment, ...rotate(2).slice(0, 7)] },
  { id: 10, title: "Villa familiale avec jardin et gardiennage", city: "Yaoundé", area: "Odza", price: 68000, bedrooms: 4, guests: 8, wifi: 18, airport: 18, verified: "Non réalisé", host: "Inventaire partenaire", agent: "Équipe Yaoundé", generator: true, water: true, aircon: true, guard: true, road: "Praticable", photos: [IMAGE.yaoundeVilla, ...rotate(4).slice(0, 7)] },
  { id: 11, title: "Résidence moderne proche du bord de mer", city: "Libreville", area: "Louis", price: 72000, bedrooms: 3, guests: 6, wifi: 30, airport: 16, verified: "Non réalisé", host: "Inventaire partenaire", agent: "Équipe Libreville", generator: true, water: true, aircon: true, guard: true, road: "Praticable", photos: [IMAGE.librevilleVilla, ...rotate(5).slice(0, 7)] },
  { id: 12, title: "Villa tropicale avec terrasse couverte", city: "Libreville", area: "Sablière", price: 88000, bedrooms: 4, guests: 8, wifi: 25, airport: 12, verified: "Non réalisé", host: "Inventaire partenaire", agent: "Équipe Libreville", generator: true, water: true, aircon: true, guard: true, road: "Praticable", photos: [IMAGE.librevilleSabliere, ...rotate(6).slice(0, 7)] },
  { id: 13, title: "Villa avec cour arborée et groupe électrogène", city: "Libreville", area: "Angondjé", price: 95000, bedrooms: 4, guests: 8, wifi: 30, airport: 14, verified: "Non réalisé", host: "Inventaire partenaire", agent: "Équipe Libreville", generator: true, water: true, aircon: true, guard: true, road: "Praticable", photos: [IMAGE.librevilleNew, ...rotate(1).slice(0, 7)] },
  { id: 14, title: "Duplex contemporain dans une résidence gardée", city: "Abidjan", area: "Cocody Riviera", price: 110000, bedrooms: 4, guests: 8, wifi: 35, airport: 30, verified: "Non réalisé", host: "Inventaire partenaire", agent: "Équipe Abidjan", generator: true, water: true, aircon: true, guard: true, road: "Praticable", photos: [IMAGE.abidjanVilla, ...rotate(3).slice(0, 7)] },
  { id: 15, title: "Appartement premium avec terrasse et parking", city: "Abidjan", area: "Marcory Zone 4", price: 78000, bedrooms: 3, guests: 6, wifi: 40, airport: 18, verified: "Non réalisé", host: "Inventaire partenaire", agent: "Équipe Abidjan", generator: true, water: true, aircon: true, guard: true, road: "Praticable", photos: [IMAGE.abidjanApartment, ...rotate(4).slice(0, 7)] },
  { id: 16, title: "Villa côtière avec terrasse ombragée", city: "Dakar", area: "Almadies", price: 120000, bedrooms: 4, guests: 8, wifi: 45, airport: 48, verified: "Non réalisé", host: "Inventaire partenaire", agent: "Équipe Dakar", generator: true, water: true, aircon: true, guard: true, road: "Praticable", photos: [IMAGE.dakarVilla, ...rotate(5).slice(0, 7)] },
  { id: 17, title: "Appartement lumineux proche de l’océan", city: "Dakar", area: "Ngor", price: 85000, bedrooms: 2, guests: 4, wifi: 50, airport: 45, verified: "Non réalisé", host: "Inventaire partenaire", agent: "Équipe Dakar", generator: true, water: true, aircon: true, guard: true, road: "Praticable", photos: [IMAGE.dakarApartment, ...rotate(6).slice(0, 7)] },
  { id: 18, title: "Villa contemporaine avec piscine et cour privée", city: "Abidjan", area: "Cocody M’Badon", price: 135000, bedrooms: 5, guests: 10, wifi: 50, airport: 34, verified: "Non réalisé", host: "Inventaire partenaire", agent: "Équipe Abidjan", generator: true, water: true, aircon: true, guard: true, road: "Praticable", photos: [IMAGE.abidjanMbadon, ...rotate(7).slice(0, 7)] },
  { id: 19, title: "Villa côtière avec patio et bassin privé", city: "Dakar", area: "Les Mamelles", price: 128000, bedrooms: 4, guests: 8, wifi: 55, airport: 42, verified: "Non réalisé", host: "Inventaire partenaire", agent: "Équipe Dakar", generator: true, water: true, aircon: true, guard: true, road: "Praticable", photos: [IMAGE.dakarMamelles, ...rotate(0).slice(0, 7)] },
];

export const africanCities = [
  ["Douala", "Cameroun"], ["Yaoundé", "Cameroun"], ["Kribi", "Cameroun"], ["Limbe", "Cameroun"],
  ["Libreville", "Gabon"], ["Port-Gentil", "Gabon"], ["Pointe-Noire", "Congo"], ["Brazzaville", "Congo"],
  ["Kinshasa", "RDC"], ["Goma", "RDC"], ["Kigali", "Rwanda"], ["Bujumbura", "Burundi"],
  ["Malabo", "Guinée équatoriale"], ["São Tomé", "São Tomé-et-Príncipe"], ["Bangui", "RCA"], ["N'Djamena", "Tchad"],
  ["Abidjan", "Côte d’Ivoire"], ["Grand-Bassam", "Côte d’Ivoire"], ["Assinie", "Côte d’Ivoire"],
  ["Dakar", "Sénégal"], ["Saly", "Sénégal"], ["Saint-Louis", "Sénégal"], ["Cotonou", "Bénin"], ["Lomé", "Togo"],
] as const;


// Showroom uniquement : aucune date de contrôle ni galerie partagée entre les biens.
export const listings: Listing[] = rawListings.map((item) => ({ ...item, verified: "Non réalisé", photos: [item.photos[0]] }));
