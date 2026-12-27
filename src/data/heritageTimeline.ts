import type { HeritageMilestone } from '@/types/tourism';

export const heritageMilestones: HeritageMilestone[] = [
  {
    id: 'mile-1683',
    eraLabel: '1683',
    title: {
      en: 'Founding of Sta. Monica Parish Church',
      fil: 'Pagkakatatag ng Parokya ni Sta. Monica',
    },
    narrative: {
      en: 'Augustinian missionaries establish the parish of Angat—giving rise to a masterpiece of Baroque stone carvings and Sistine Chapel-inspired ceiling paintings that still anchors Angateño faith today.',
      fil: 'Itinatag ang parokya ng Angat na nagbigay-daan sa obra-maestrang Baroko na may maselang ukit sa adobe at kisameng kahawig ng Sistine Chapel.',
    },
    destinationSlug: 'sta-monica-parish-church',
    imageUrl: '/images/destinations/sta-monica-parish-church.jpg',
  },
  {
    id: 'mile-1888',
    eraLabel: '1888',
    title: {
      en: 'Casa Flordeliza & Ancestral Craftsmanship',
      fil: 'Casa Flordeliza at Sining ng Bahay-na-Bato',
    },
    narrative: {
      en: 'Cabeza Maximo Villarama Fernandez builds Casa Flordeliza in Barangay Marungko, preserving late-19th-century Bulakenyo elegance in luminous capiz windows and enduring narra timber.',
      fil: 'Itinayo ni Cabeza Maximo Villarama Fernandez ang Casa Flordeliza sa Barangay Marungko na nagpapamalas ng husay sa capiz, narra, at antigong kagamitan.',
    },
    destinationSlug: 'casa-flordeliza-ancestral-house',
    imageUrl: '/images/destinations/casa-flordeliza.jpg',
  },
  {
    id: 'mile-1927-wwii',
    eraLabel: '1927 – 1945',
    title: {
      en: 'Civic Patriotism & World War II Valor',
      fil: 'Pagkamakabayan at Kagitingan noong WWII',
    },
    narrative: {
      en: 'From the 1927 Rizal Monument near the Public Market to the wartime heroism honored at Villarama Park and the VFP WWII Marker, Angateños stood steadfast for freedom.',
      fil: 'Mula sa Bantayog ni Rizal (1927) hanggang sa kagitingan ng mga beteranong ginugunita sa Villarama Park at WWII Marker, nanindigan ang mga Angateño para sa kalayaan.',
    },
    destinationSlug: 'villarama-park',
    imageUrl: '/images/destinations/wwii-veterans-marker.jpg',
  },
  {
    id: 'mile-parishes',
    eraLabel: 'Living Faith',
    title: {
      en: 'Devotion Across Angat’s Barangays',
      fil: 'Buhay na Pananampalataya sa mga Barangay',
    },
    narrative: {
      en: 'Vibrant parish communities blossom across Marungko (Immaculate Conception), Binagbag (Sta. Rita de Cascia), and Niugan (St. Paul the Apostle), uniting families in celebration.',
      fil: 'Lumago ang matibay na pananampalataya sa mga barangay ng Marungko, Binagbag, at Niugan na nagbubuklod sa mga pamilyang Angateño.',
    },
    destinationSlug: 'sta-rita-de-cascia-parish',
    imageUrl: '/images/destinations/sta-rita-de-cascia-parish.jpg',
  },
  {
    id: 'mile-today',
    eraLabel: 'Angat Today',
    title: {
      en: 'Eco-Highlands, Agri-Innovation & Culinary Pride',
      fil: 'Kalikasan, Makabagong Sakahan at Masiglang Turismo',
    },
    narrative: {
      en: 'Today’s Angat harmonizes its centuries-old roots with Pugpog’s highland vistas, TESDA-accredited organic farming, 100+ dragon fruit cultivars, welcoming parks, and creative cafés.',
      fil: 'Pinagbubuklod ng kasalukuyang Angat ang mayaman nitong kasaysayan sa ganda ng Ilog Angat at Pugpog, organikong pagsasaka, modernong liwasan, at masisiglang kapihan.',
    },
    destinationSlug: 'angat-river',
    imageUrl: '/images/destinations/angat-river.jpg',
  },
];
