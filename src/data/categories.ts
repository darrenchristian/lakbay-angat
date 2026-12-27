import type { Category } from '@/types/tourism';

export const categories: Category[] = [
  {
    id: 'cat-heritage',
    slug: 'heritage-religious',
    brochureHeading: 'HERITAGE & RELIGIOUS TOURISM',
    name: {
      en: 'Heritage & Religious Tourism',
      fil: 'Turismong Pamanang-Kultura at Pananampalataya',
    },
    shortName: {
      en: 'Heritage & Faith',
      fil: 'Pamana at Simbahan',
    },
    tagline: {
      en: 'Centuries of stone, faith, ancestral artistry, and wartime valor',
      fil: 'Mga siglo ng pananampalataya, sining, at kagitingang Angateño',
    },
    description: {
      en: 'Walk through over 340 years of Angateño history—from the 1683 Baroque grandeur of Sta. Monica Parish Church and the 1888 capiz-and-narra elegance of Casa Flordeliza to revered barangay parishes and memorials honoring Filipino heroes.',
      fil: 'Lakbayin ang mahigit 340 taon ng kasaysayan ng Angat—mula sa arkitekturang Baroko ng Simbahan ng Sta. Monica (1683) at Casa Flordeliza (1888) hanggang sa mga parokya at bantayog ng mga bayaning Pilipino.',
    },
    heroImage: '/images/destinations/sta-monica-parish-church.jpg',
    accentHex: '#0B2259',
    badgeClass: 'bg-[#0B2259] text-white',
    pinHex: '#0B2259',
    iconName: 'Landmark',
  },
  {
    id: 'cat-nature',
    slug: 'nature-based',
    brochureHeading: 'NATURE-BASED TOURISM',
    name: {
      en: 'Nature-Based Tourism',
      fil: 'Turismong Pangkalikasan',
    },
    shortName: {
      en: 'Nature & Highlands',
      fil: 'Kalikasan',
    },
    tagline: {
      en: 'Sierra Madre headwaters and sweeping river-valley vistas',
      fil: 'Agos mula Sierra Madre at malalawak na tanawin ng kabundukan',
    },
    description: {
      en: 'Breathe in crisp highland air where the legendary Angat River winds out of the Sierra Madre foothills through emerald river islands and panoramic viewpoints in Pugpog.',
      fil: 'Langhapin ang sariwang hangin kung saan dumadaloy ang makasaysayang Ilog Angat mula sa paanan ng Sierra Madre patungo sa luntiang tanawin ng Pugpog.',
    },
    heroImage: '/images/destinations/angat-river.jpg',
    accentHex: '#0F6B4A',
    badgeClass: 'bg-[#0F6B4A] text-white',
    pinHex: '#0F6B4A',
    iconName: 'Mountain',
  },
  {
    id: 'cat-farm',
    slug: 'farm-tourism',
    brochureHeading: 'FARM TOURISM',
    name: {
      en: 'Farm Tourism',
      fil: 'Turismong Agrikultural at Sakahan',
    },
    shortName: {
      en: 'Farm Tourism',
      fil: 'Sakahan',
    },
    tagline: {
      en: 'Sustainable cultivation, TESDA learning, and exotic harvests',
      fil: 'organikong pagsasaka, pagsasanay sa TESDA, at masaganang ani',
    },
    description: {
      en: 'Get hands-on with Angat’s thriving agricultural heritage—from organic vegetable greenhouses and colorful rice varieties to fruit-picking across more than 100 dragon fruit cultivars.',
      fil: 'Maranasan ang mayamang agrikultura ng Angat—mula sa organikong gulayan at makukulay na palay hanggang sa pamimitas ng mahigit 100 uri ng dragon fruit.',
    },
    heroImage: '/images/destinations/dragon-fruit-depot.jpg',
    accentHex: '#B87314',
    badgeClass: 'bg-[#B87314] text-white',
    pinHex: '#B87314',
    iconName: 'Sprout',
  },
  {
    id: 'cat-leisure',
    slug: 'leisure-recreational',
    brochureHeading: 'LEISURE & RECREATIONAL TOURISM',
    name: {
      en: 'Leisure & Recreational Tourism',
      fil: 'Turismong Panlibangan at Pampamilya',
    },
    shortName: {
      en: 'Leisure & Resorts',
      fil: 'Libangan at Resort',
    },
    tagline: {
      en: 'Welcoming civic spaces, refreshing pools, and family retreats',
      fil: 'Maaliwalas na liwasang-bayan at mga resort para sa pamilya',
    },
    description: {
      en: 'Unwind in Angat’s modern civic spaces and private family resorts—ideal for weekend staycations, poolside celebrations, and laid-back outdoor gatherings.',
      fil: 'Magpahinga at magsaya sa modernong liwasang-bayan at mga pribadong resort sa Angat na akma para sa pampamilyang bakasyon at pagtitipon.',
    },
    heroImage: '/images/destinations/resort-tropical-cabanas.jpg',
    accentHex: '#1D56B8',
    badgeClass: 'bg-[#1D56B8] text-white',
    pinHex: '#1D56B8',
    iconName: 'Trees',
  },
  {
    id: 'cat-food',
    slug: 'food-gastronomy',
    brochureHeading: 'FOOD & GASTRONOMY TOURISM',
    name: {
      en: 'Food & Gastronomy Tourism',
      fil: 'Turismong Pagkain at Kapihan',
    },
    shortName: {
      en: 'Food & Cafés',
      fil: 'Pagkain at Kapihan',
    },
    tagline: {
      en: 'Heirloom Bulakenyo flavors, highland grills, and garden cafés',
      fil: 'Lutong Bulakenyo, kainan sa kabundukan, at mga harding kapihan',
    },
    description: {
      en: 'Savor warm Angateño hospitality across riverside roasteries, botanical garden cafés, biker stopover grills, and beloved family restaurants.',
      fil: 'Tikman ang sarap ng lutong Angateño sa mga kapihan sa tabi ng ilog, harding kainan, paboritong hintuan ng mga siklista, at pampamilyang restawran.',
    },
    heroImage: '/images/destinations/river-and-roast-cafe.jpg',
    accentHex: '#A63A2B',
    badgeClass: 'bg-[#A63A2B] text-white',
    pinHex: '#A63A2B',
    iconName: 'UtensilsCrossed',
  },
];
