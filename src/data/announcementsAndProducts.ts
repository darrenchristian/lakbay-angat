import type { Announcement, LocalProduct } from '@/types/tourism';

export const defaultAnnouncements: Announcement[] = [
  {
    id: 'ann-fiesta-heritage',
    slug: 'angat-heritage-and-fiesta-advisory',
    title: {
      en: 'Visit Angat: Heritage Parish & Town Fiesta Advisory',
      fil: 'Paalala sa Bisita: Pamana ng Simbahan at Pista sa Angat',
    },
    body: {
      en: 'Visitors joining morning Masses and fiesta celebrations around Sta. Monica Parish Church and Brgy. Sto. Cristo are encouraged to park along designated civic bays near the Public Market and observe modest attire inside sacred spaces.',
      fil: 'Inaanyayahan ang mga bisitang dadalo sa Misa at pagdiriwang sa Parokya ni Sta. Monica at Brgy. Sto. Cristo na pumarada sa nakatalagang lugar at magsuot ng angkop na kasuotan sa loob ng simbahan.',
    },
    tag: {
      en: 'Visitor Advisory',
      fil: 'Paalala sa Bisita',
    },
    eventDate: 'Year-Round · Peak May & Dec',
    ctaLabel: {
      en: 'View Heritage Route',
      fil: 'Tingnan ang Ruta ng Pamana',
    },
    ctaUrl: '/categories/heritage-religious',
    imageUrl: '/images/media/cinema-festival-dance.jpg',
    pinned: true,
    featured: true,
    status: 'published',
  },
  {
    id: 'ann-dragon-fruit-season',
    slug: 'dragon-fruit-peak-harvest-notice',
    title: {
      en: 'Dragon Fruit Picking & Farm Learning Season',
      fil: 'Panahon ng Pamimitas ng Dragon Fruit at Pagsasanay',
    },
    body: {
      en: 'Experience picking from 100+ hybrid and variegated dragon fruit varieties at Pulong Yantok during peak harvest months (June–November). Group tours and TESDA workshops at Munting Paraiso ni Yolly Farm are best coordinated ahead of time.',
      fil: 'Maranasan ang pamimitas mula sa mahigit 100 uri ng dragon fruit sa Pulong Yantok (Hunyo–Nobyembre). Mainam na magpa-iskedyul muna para sa mga panggrupong tour at TESDA workshop.',
    },
    tag: {
      en: 'Agri-Tourism',
      fil: 'Sakahan at Ani',
    },
    eventDate: 'Peak Season · Jun – Nov',
    ctaLabel: {
      en: 'Explore Farm Tourism',
      fil: 'Tuklasin ang Sakahan',
    },
    ctaUrl: '/categories/farm-tourism',
    imageUrl: '/images/destinations/dragon-fruit-depot.jpg',
    pinned: false,
    status: 'published',
  },
  {
    id: 'ann-river-cycling-safety',
    slug: 'weekend-river-and-highland-cycling-notice',
    title: {
      en: 'Clean River & Safe Highland Riding Reminder',
      fil: 'Paalala sa Malinis na Ilog at Ligtas na Pagbibisikleta',
    },
    body: {
      en: 'Enjoy sunrise walks along the Angat River esplanade and Pugpog scenic viewpoints! Please bring reusable tumblers, stay mindful along Gen. Alejo G. Santos Highway, and keep our riverside clean for future generations.',
      fil: 'Sulitin ang umaga sa tabi ng Ilog Angat at Pugpog! Magdala ng sariling lagayan ng tubig, mag-ingat sa highway, at panatilihing malinis ang ating kalikasan.',
    },
    tag: {
      en: 'Eco-Tourism',
      fil: 'Kalikasan at Kaligtasan',
    },
    eventDate: 'Every Weekend · 5:30 AM Onwards',
    ctaLabel: {
      en: 'Open Angat Map',
      fil: 'Buksan ang Mapa',
    },
    ctaUrl: '/map',
    imageUrl: '/images/media/cinema-river-sunrise.jpg',
    pinned: false,
    status: 'published',
  },
];

export const defaultLocalProducts: LocalProduct[] = [
  {
    id: 'prod-dragon-fruit',
    slug: 'fresh-dragon-fruit-and-preserves',
    name: {
      en: 'Fresh Dragon Fruit & Cultivars',
      fil: 'Sariwang Dragon Fruit at mga Punla',
    },
    description: {
      en: 'Hand-picked sweet red, white, golden, and rare hybrid dragon fruits straight from Angat’s specialty orchards—plus rooted cuttings for home gardeners.',
      fil: 'Bagong pitas na matamis na dragon fruit at mga bihirang hybrid na punla direkta mula sa mga taniman sa Pulong Yantok.',
    },
    categoryLabel: {
      en: 'Fresh Harvest',
      fil: 'Sariwang Ani',
    },
    priceRange: '₱150 – ₱350 / kg',
    sellerName: 'Bulacan Dragon Fruit Depot',
    barangay: 'Brgy. Pulong Yantok',
    contactNote: 'Seasonal picking · Ask onsite for cuttings & bulk orders',
    coordinates: { lat: 14.891838, lng: 121.018589 },
    googleMapsQuery: 'Bulacan Dragon Fruit Depot Pulong Yantok Angat Bulacan',
    imageUrl: '/images/destinations/dragon-fruit-depot.jpg',
    featured: true,
    status: 'published',
  },
  {
    id: 'prod-organic-rice-veg',
    slug: 'organic-vegetables-and-colorful-rice',
    name: {
      en: 'Organic Vegetables & Colorful Rice',
      fil: 'Organikong Gulay at Makukulay na Bigas',
    },
    description: {
      en: 'Naturally grown greenhouse vegetables and heirloom pigmented rice varieties cultivated through sustainable agricultural training in Barangay Sta. Cruz.',
      fil: 'Likas na pinalaking mga gulay mula sa greenhouse at makukulay na uri ng bigas mula sa Barangay Sta. Cruz.',
    },
    categoryLabel: {
      en: 'Organic Farm',
      fil: 'Organikong Sakahan',
    },
    priceRange: '₱60 – ₱220',
    sellerName: 'Munting Paraiso ni Yolly Farm',
    barangay: 'Brgy. Sta. Cruz',
    contactNote: 'Available on scheduled farm visits & local market days',
    coordinates: { lat: 14.923451, lng: 121.029969 },
    googleMapsQuery: 'Munting Paraiso ni Yolly Farm Sta Cruz Angat Bulacan',
    imageUrl: '/images/destinations/munting-paraiso-ni-yolly-farm.jpg',
    featured: true,
    status: 'published',
  },
  {
    id: 'prod-specialty-coffee',
    slug: 'angat-roasted-coffee-and-bakes',
    name: {
      en: 'Angat Café Roasts & Pastries',
      fil: 'Lokal na Kape at Tinapay sa Angat',
    },
    description: {
      en: 'House-crafted espresso blends, iced signature brews, and freshly baked accompaniments served across Angat’s contemporary and botanical garden cafés.',
      fil: 'Masarap na kape, malamig na inumin, at bagong lutong pastries mula sa mga kilalang kapihan sa Angat.',
    },
    categoryLabel: {
      en: 'Local Brew',
      fil: 'Kape at Meryenda',
    },
    priceRange: '₱110 – ₱260',
    sellerName: 'River & Roast · Pong’s Garden Café',
    barangay: 'Brgy. Marungko',
    contactNote: 'Dine-in & takeaway available daily',
    coordinates: { lat: 14.94344, lng: 121.01694 },
    googleMapsQuery: 'Pongs Garden Cafe Marungko Angat Bulacan',
    imageUrl: '/images/destinations/river-and-roast-cafe.jpg',
    featured: true,
    status: 'published',
  },
  {
    id: 'prod-bulakenyo-delicacies',
    slug: 'homegrown-angat-delicacies',
    name: {
      en: 'Angat Homegrown Pasalubong & Kakanin',
      fil: 'Mga Pasalubong at Kakaning Angateño',
    },
    description: {
      en: 'Classic Bulakenyo rice delicacies, savory snacks, and weekend grilled specialties prepared lovingly by local kitchens and market vendors.',
      fil: 'Mga tradisyunal na kakanin, matamis na pasalubong, at inihaw na putaheng tatak-Angat mula sa aming lokal na kusina.',
    },
    categoryLabel: {
      en: 'Pasalubong',
      fil: 'Pasalubong',
    },
    priceRange: '₱80 – ₱300',
    sellerName: 'Angat Public Market & Local Kitchens',
    barangay: 'Brgy. Sto. Cristo',
    contactNote: 'Best picked up early morning near the town plaza',
    coordinates: { lat: 14.92788, lng: 121.02892 },
    googleMapsQuery: 'Angat Public Market Sto. Cristo Angat Bulacan',
    imageUrl: '/images/destinations/pongs-garden-cafe.jpg',
    featured: false,
    status: 'published',
  },
];
