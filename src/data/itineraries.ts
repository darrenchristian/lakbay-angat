import type { Itinerary } from '@/types/tourism';

export const itineraries: Itinerary[] = [
  {
    id: 'itin-heritage-walk',
    slug: 'heritage-and-faith-walk',
    title: {
      en: 'Heritage & Faith Trail',
      fil: 'Ruta ng Pamana at Pananampalataya',
    },
    subtitle: {
      en: '340+ years of Baroque churches, 1888 ancestral architecture, and wartime memorials',
      fil: 'Mahigit 340 taon ng mga simbahan, sinaunang bahay, at bantayog ng kagitingan',
    },
    durationLabel: {
      en: 'Full Day · 6–7 Hours',
      fil: 'Buong Araw · 6–7 Oras',
    },
    audienceLabel: {
      en: 'Culture Lovers, Pilgrims & Photographers',
      fil: 'Mahilig sa Kasaysayan, Deboto at Litratista',
    },
    coverImage: '/images/destinations/sta-monica-parish-church.jpg',
    accentCategory: 'heritage-religious',
    stops: [
      {
        timeLabel: { en: '8:00 AM', fil: '8:00 NU' },
        destinationSlug: 'sta-monica-parish-church',
        activityNote: {
          en: 'Begin in Brgy. Sto. Cristo admiring the 1683 Baroque adobe facade and Sistine Chapel-inspired ceiling murals.',
          fil: 'Simulan sa Brgy. Sto. Cristo at pagmasdan ang harapang adobe mula 1683 at ang kisameng Baroko.',
        },
      },
      {
        timeLabel: { en: '9:30 AM', fil: '9:30 NU' },
        destinationSlug: 'rizal-monument',
        activityNote: {
          en: 'Stroll across the plaza to the 1927 Rizal Monument and nearby WWII Veterans Marker.',
          fil: 'Maglakad patungo sa Bantayog ni Rizal (1927) at karatig na Bantayog ng mga Beterano ng WWII.',
        },
      },
      {
        timeLabel: { en: '10:30 AM', fil: '10:30 NU' },
        destinationSlug: 'villarama-park',
        activityNote: {
          en: 'Visit Villarama Park to view preserved World War II relics honoring Filipino defenders.',
          fil: 'Bisitahin ang Villarama Park upang makita ang mga relikya ng Ikalawang Digmaang Pandaigdig.',
        },
      },
      {
        timeLabel: { en: '1:00 PM', fil: '1:00 NH' },
        destinationSlug: 'casa-flordeliza-ancestral-house',
        activityNote: {
          en: 'Head to Barangay Marungko to admire the 1888 capiz-and-narra craftsmanship of Casa Flordeliza.',
          fil: 'Magtungo sa Barangay Marungko upang masilayan ang 1888 bahay-na-bato ng Casa Flordeliza.',
        },
      },
      {
        timeLabel: { en: '3:00 PM', fil: '3:00 NH' },
        destinationSlug: 'sta-rita-de-cascia-parish',
        activityNote: {
          en: 'Continue your Visita Iglesia through Immaculate Conception (Marungko) and Sta. Rita de Cascia (Binagbag).',
          fil: 'Ipagpatuloy ang Visita Iglesia sa Immaculate Conception (Marungko) at Sta. Rita de Cascia (Binagbag).',
        },
      },
    ],
  },
  {
    id: 'itin-nature-farm-food',
    slug: 'nature-farm-and-food-trail',
    title: {
      en: 'Sierra Madre Nature, Farm & Café Trail',
      fil: 'Ruta ng Kalikasan, Sakahan at Kapihan',
    },
    subtitle: {
      en: 'Sunrise river vistas, organic agri-tourism farms, dragon fruit orchards, and local cafés',
      fil: 'Tanawin ng ilog sa umaga, organikong sakahan, dragon fruit farm, at lokal na kapihan',
    },
    durationLabel: {
      en: 'Full Day · 7–8 Hours',
      fil: 'Buong Araw · 7–8 Oras',
    },
    audienceLabel: {
      en: 'Road-Trippers, Cyclists & Eco-Explorers',
      fil: 'Mga Siklista, Biyahero at Mahilig sa Kalikasan',
    },
    coverImage: '/images/destinations/pugpog-scenic-landscape.jpg',
    accentCategory: 'nature-based',
    stops: [
      {
        timeLabel: { en: '6:30 AM', fil: '6:30 NU' },
        destinationSlug: 'pugpog-scenic-landscape',
        activityNote: {
          en: 'Catch the crisp morning mist over Pugpog’s emerald river islets and highland viewpoints.',
          fil: 'Salubungin ang malamig na umaga sa luntiang tanawin ng Pugpog.',
        },
      },
      {
        timeLabel: { en: '8:30 AM', fil: '8:30 NU' },
        destinationSlug: 'angat-river',
        activityNote: {
          en: 'Pause along scenic Angat River overlooks framing the Sierra Madre foothills.',
          fil: 'Huminto sa mga tanawin ng Ilog Angat na nakaharap sa Sierra Madre.',
        },
      },
      {
        timeLabel: { en: '10:00 AM', fil: '10:00 NU' },
        destinationSlug: 'munting-paraiso-ni-yolly-farm',
        activityNote: {
          en: 'Explore TESDA-accredited organic vegetable greenhouses and colorful rice varieties in Brgy. Sta. Cruz.',
          fil: 'Silipin ang organikong gulayan at makukulay na palay sa Brgy. Sta. Cruz.',
        },
      },
      {
        timeLabel: { en: '2:00 PM', fil: '2:00 NH' },
        destinationSlug: 'dragon-fruit-depot',
        activityNote: {
          en: 'Discover 100+ hybrid and variegated dragon fruit cultivars in Brgy. Pulong Yantok.',
          fil: 'Kilalanin ang mahigit 100 uri ng dragon fruit sa Brgy. Pulong Yantok.',
        },
      },
      {
        timeLabel: { en: '4:30 PM', fil: '4:30 NH' },
        destinationSlug: 'restaurants-and-cafes-in-angat',
        activityNote: {
          en: 'Cap off the afternoon with sunset coffee or grilled specialties at River & Roast, Pong’s Garden Café, or Pugpog.',
          fil: 'Tapusin ang araw sa masarap na kape o hapunan sa River & Roast, Pong’s Garden Café, o Pugpog.',
        },
      },
    ],
  },
  {
    id: 'itin-family-leisure',
    slug: 'weekend-family-leisure-escape',
    title: {
      en: 'Weekend Family Leisure & Gastronomy Escape',
      fil: 'Pampamilyang Pasyal, Kainan at Staycation',
    },
    subtitle: {
      en: 'Relaxed resort pools, welcoming civic parks, parish blessings, and Bulakenyo dining',
      fil: 'Masayang swimming sa resort, pasyal sa liwasang-bayan, at salu-salo ng pamilya',
    },
    durationLabel: {
      en: 'Half Day to Overnight',
      fil: 'Kalahating Araw hanggang Magdamag',
    },
    audienceLabel: {
      en: 'Families, Barkadas & Staycationers',
      fil: 'Mga Pamilya at Magkakaibigan',
    },
    coverImage: '/images/destinations/resort-tropical-cabanas.jpg',
    accentCategory: 'leisure-recreational',
    stops: [
      {
        timeLabel: { en: '9:00 AM', fil: '9:00 NU' },
        destinationSlug: 'st-paul-the-apostle-parish',
        activityNote: {
          en: 'Enter via Barangay Niugan for a quiet morning prayer before heading into town.',
          fil: 'Dumaan sa Barangay Niugan para sa tahimik na panalangin sa umaga.',
        },
      },
      {
        timeLabel: { en: '11:30 AM', fil: '11:30 NU' },
        destinationSlug: 'restaurants-and-cafes-in-angat',
        activityNote: {
          en: 'Gather for a hearty family lunch at Portillo Angat or Pong’s Garden Café.',
          fil: 'Magsalu-salo sa masaganang tanghalian sa Portillo Angat o Pong’s Garden Café.',
        },
      },
      {
        timeLabel: { en: '2:00 PM', fil: '2:00 NH' },
        destinationSlug: 'resorts-and-recreational-facilities',
        activityNote: {
          en: 'Check in at one of Angat’s private villas or lagoon-pool resorts for an afternoon swim.',
          fil: 'Magpahinga at lumangoy sa isa sa mga pribadong resort at villa sa Angat.',
        },
      },
      {
        timeLabel: { en: '5:30 PM', fil: '5:30 NH' },
        destinationSlug: 'angat-municipal-park',
        activityNote: {
          en: 'Enjoy a golden-hour stroll and family photos at Angat Municipal Park in Brgy. San Roque.',
          fil: 'Maglakad-lakad at kumuha ng larawan sa Angat Municipal Park sa Brgy. San Roque.',
        },
      },
    ],
  },
];
