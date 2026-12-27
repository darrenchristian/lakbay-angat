import { siteConfig } from '@/config/siteConfig';
import type { FeaturedBanner, FeaturedImage, FeaturedVideo } from '@/types/tourism';

/**
 * Featured Media Datasets — V1 Static Adapter (Supabase-Ready Seam)
 *
 * Maps 1:1 to future Supabase tables:
 * - `featured_banners`
 * - `featured_videos`
 * - `featured_images`
 */

export const featuredBanners: FeaturedBanner[] = [
  {
    id: 'banner-heritage-1683',
    slug: 'centuries-of-faith-and-baroque-artistry',
    badge: {
      en: 'Heritage Spotlight · Est. 1683',
      fil: 'Tampok na Pamana · Itinatag 1683',
    },
    title: {
      en: 'Walk Through Over Three Centuries of Faith & Craftsmanship',
      fil: 'Lakbayin ang Mahigit Tatlong Siglo ng Pananampalataya at Sining',
    },
    subtitle: {
      en: 'Discover Sta. Monica Parish Church, Casa Flordeliza (1888), WWII memorials, and our revered barangay parishes.',
      fil: 'Tuklasin ang Simbahan ng Sta. Monica, Casa Flordeliza (1888), mga bantayog ng WWII, at mga parokya sa barangay.',
    },
    ctaLabel: {
      en: 'Explore Heritage Sites',
      fil: 'Tuklasin ang Pamana',
    },
    ctaTo: '/categories/heritage-religious',
    imageUrl: '/images/destinations/sta-monica-parish-church.jpg',
    accentHex: '#081840',
    active: true,
  },
  {
    id: 'banner-nature-river',
    slug: 'golden-mornings-angat-river-sierra-madre',
    badge: {
      en: 'Nature & Highlands Campaign',
      fil: 'Kampanya sa Kalikasan at Kabundukan',
    },
    title: {
      en: 'Golden Mornings Along the Angat River & Pugpog Highlands',
      fil: 'Gintong Umaga sa Ilog Angat at Tanawin ng Pugpog',
    },
    subtitle: {
      en: 'Unwind beneath Sierra Madre mountain breezes, emerald river islets, and scenic sunrise overlooks.',
      fil: 'Magpahinga sa sariwang simoy ng Sierra Madre, luntiang kapuluan, at magagandang tanawin sa bukang-liwayway.',
    },
    ctaLabel: {
      en: 'View Nature Escapes',
      fil: 'Tingnan ang Kalikasan',
    },
    ctaTo: '/categories/nature-based',
    imageUrl: '/images/media/cinema-river-aerial.jpg',
    accentHex: '#0F6B4A',
    active: true,
  },
  {
    id: 'banner-farm-harvest',
    slug: 'farm-learning-and-dragon-fruit-orchards',
    badge: {
      en: 'Agri-Tourism Feature',
      fil: 'Tampok na Agrikultura',
    },
    title: {
      en: 'TESDA Farm Learning & 100+ Dragon Fruit Varieties',
      fil: 'Pagsasanay sa TESDA at 100+ Uri ng Dragon Fruit',
    },
    subtitle: {
      en: 'Visit organic vegetable greenhouses in Sta. Cruz and experience seasonal fruit-picking in Pulong Yantok.',
      fil: 'Bisitahin ang organikong greenhouse sa Sta. Cruz at mamitas ng dragon fruit sa Pulong Yantok.',
    },
    ctaLabel: {
      en: 'Visit Our Farms',
      fil: 'Bisitahin ang Sakahan',
    },
    ctaTo: '/categories/farm-tourism',
    imageUrl: '/images/destinations/dragon-fruit-depot.jpg',
    accentHex: '#B87314',
    active: true,
  },
  {
    id: 'banner-weekend-trails',
    slug: 'curated-weekend-trails-food-resorts',
    badge: {
      en: 'Plan Your Weekend Escape',
      fil: 'Planuhin ang Iyong Biyahe',
    },
    title: {
      en: 'Curated Day-Trip Trails: Cafés, Heritage & Family Resorts',
      fil: 'Mga Inihandang Ruta: Kapihan, Pamana at Resort',
    },
    subtitle: {
      en: 'Follow ready-made itineraries connecting River & Roast, Pong’s Garden Café, Pugpog grills, and private pools.',
      fil: 'Sundan ang mga rutang nag-uugnay sa River & Roast, Pong’s Garden Café, Pugpog, at mga pribadong resort.',
    },
    ctaLabel: {
      en: 'View Day-Trip Trails',
      fil: 'Tingnan ang mga Ruta',
    },
    ctaTo: '/itineraries',
    imageUrl: '/images/media/cinema-river-sunrise.jpg',
    accentHex: '#1D56B8',
    active: true,
  },
];

export const featuredVideos: FeaturedVideo[] = [
  {
    id: 'vid-official-film',
    slug: 'lakbay-angat-official-showcase-film',
    title: {
      en: 'Lakbay Angat — Official Tourism Showcase Film',
      fil: 'Lakbay Angat — Opisyal na Pampromosyong Video',
    },
    description: {
      en: 'The complete 3:27 journey through Angat’s centuries-old parishes, Sierra Madre river valleys, local farms, festivals, and warm community life.',
      fil: 'Ang kumpletong 3:27 na paglalakbay sa mga makasaysayang simbahan, Ilog Angat, mga sakahan, pistahan, at mainit na pamayanan ng Angat.',
    },
    categoryLabel: {
      en: 'Official Film',
      fil: 'Opisyal na Video',
    },
    durationLabel: siteConfig.video.durationLabel,
    thumbnailUrl: '/images/media/cinema-river-aerial.jpg',
    sourceType: 'hls',
    sourceUrl: siteConfig.video.hlsManifestUrl,
    startSeconds: 0,
    featured: true,
  },
  {
    id: 'vid-reel-river-dawn',
    slug: 'dawn-on-the-angat-river',
    title: {
      en: 'Dawn on the Angat River & Sierra Madre',
      fil: 'Bukang-Liwayway sa Ilog Angat at Sierra Madre',
    },
    description: {
      en: 'Aerial golden-hour sweeps over calm river bends, lush hills, and sunrise reflections across Angat.',
      fil: 'Malawak na tanawin ng ilog at kabundukan sa bukang-liwayway ng Angat.',
    },
    categoryLabel: {
      en: 'Nature Reel',
      fil: 'Kalikasan',
    },
    durationLabel: 'Chapter · 0:11',
    thumbnailUrl: '/images/media/cinema-parish-sunlight.jpg',
    sourceType: 'hls',
    sourceUrl: siteConfig.video.hlsManifestUrl,
    startSeconds: 11,
  },
  {
    id: 'vid-reel-heritage',
    slug: 'living-heritage-and-festivals',
    title: {
      en: 'Living Heritage, Parishes & Festivals',
      fil: 'Buhay na Pamana, Simbahan at Pistahan',
    },
    description: {
      en: 'From the iconic Welcome to Angat arch and heritage streets to vibrant festival spirit celebrating Angateño pride.',
      fil: 'Mula sa makasaysayang arko ng Angat at mga lumang kalsada hanggang sa masiglang pistahan ng bayan.',
    },
    categoryLabel: {
      en: 'Heritage Reel',
      fil: 'Pamana',
    },
    durationLabel: 'Chapter · 0:21',
    thumbnailUrl: '/images/media/cinema-festival-dance.jpg',
    sourceType: 'hls',
    sourceUrl: siteConfig.video.hlsManifestUrl,
    startSeconds: 21,
  },
  {
    id: 'vid-reel-ancestral-hospitality',
    slug: 'ancestral-homes-and-hospitality',
    title: {
      en: 'Ancestral Homes, Resorts & Hospitality',
      fil: 'Sinaunang Tahanan, Resort at Pagtanggap',
    },
    description: {
      en: 'Step inside heirloom wooden halls, tranquil resorts, and warm family dining that make visitors feel at home.',
      fil: 'Silipin ang mga antigong tahanan, maaliwalas na resort, at masarap na kainan sa Angat.',
    },
    categoryLabel: {
      en: 'Culture & Leisure',
      fil: 'Kultura at Libangan',
    },
    durationLabel: 'Chapter · 1:44',
    thumbnailUrl: '/images/destinations/resort-tropical-cabanas.jpg',
    sourceType: 'hls',
    sourceUrl: siteConfig.video.hlsManifestUrl,
    startSeconds: 104,
  },
];

export const featuredImages: FeaturedImage[] = [
  {
    id: 'img-sta-monica',
    title: { en: 'Sta. Monica Parish Church', fil: 'Parokya ni Sta. Monica' },
    caption: {
      en: 'Intricate Baroque adobe facade and belfry founded in 1683.',
      fil: 'Makasaysayang harapang batong adobe at kampanaryo mula 1683.',
    },
    locationLabel: 'Brgy. Sto. Cristo',
    categorySlug: 'heritage-religious',
    imageUrl: '/images/destinations/sta-monica-parish-church.jpg',
    spanWide: true,
    destinationSlug: 'sta-monica-parish-church',
  },
  {
    id: 'img-river-aerial',
    title: { en: 'Golden Hour on Angat River', fil: 'Gintong Hapon sa Ilog Angat' },
    caption: {
      en: 'Sunlight cascading across the Angat River valley from the Sierra Madre.',
      fil: 'Liwanag ng araw sa ibabaw ng Ilog Angat mula sa Sierra Madre.',
    },
    locationLabel: 'Angat River Basin',
    categorySlug: 'nature-based',
    imageUrl: '/images/media/cinema-river-aerial.jpg',
    spanWide: true,
    destinationSlug: 'angat-river',
  },
  {
    id: 'img-festival',
    title: { en: 'Welcome to Angat Arch', fil: 'Arko ng Bayan ng Angat' },
    caption: {
      en: 'A classic jeepney passing beneath the iconic Welcome to Angat arch during festival season.',
      fil: 'Isang dyip na dumaraan sa ilalim ng sikat na arko ng Welcome to Angat tuwing pistahan.',
    },
    locationLabel: 'Angat Gateway',
    categorySlug: 'heritage-religious',
    imageUrl: '/images/media/cinema-festival-dance.jpg',
  },
  {
    id: 'img-casa-flordeliza',
    title: { en: 'Casa Flordeliza (1888)', fil: 'Casa Flordeliza (1888)' },
    caption: {
      en: 'Capiz windows and carved eaves preserving 19th-century elegance.',
      fil: 'Mga bintanang capiz at ukit na sumasalamin sa husay noong 1888.',
    },
    locationLabel: 'Brgy. Marungko',
    categorySlug: 'heritage-religious',
    imageUrl: '/images/destinations/casa-flordeliza.jpg',
    destinationSlug: 'casa-flordeliza-ancestral-house',
  },
  {
    id: 'img-pugpog',
    title: { en: 'Pugpog Emerald Wetlands', fil: 'Luntiang Tanawin ng Pugpog' },
    caption: {
      en: 'Panoramic green islets and cool highland air in eastern Angat.',
      fil: 'Luntiang kapuluan at sariwang hangin sa silangang bahagi ng Angat.',
    },
    locationLabel: 'Pugpog Highlands',
    categorySlug: 'nature-based',
    imageUrl: '/images/destinations/pugpog-scenic-landscape.jpg',
    destinationSlug: 'pugpog-scenic-landscape',
  },
  {
    id: 'img-dragon-fruit',
    title: { en: 'Dragon Fruit Trellises', fil: 'Taniman ng Dragon Fruit' },
    caption: {
      en: 'Over 100 hybrid, variegated, and local cultivars thriving in Pulong Yantok.',
      fil: 'Mahigit 100 uri ng dragon fruit sa Pulong Yantok.',
    },
    locationLabel: 'Brgy. Pulong Yantok',
    categorySlug: 'farm-tourism',
    imageUrl: '/images/destinations/dragon-fruit-depot.jpg',
    destinationSlug: 'dragon-fruit-depot',
  },
  {
    id: 'img-yolly-farm',
    title: { en: 'Organic Farm Greenhouse', fil: 'Organikong Greenhouse' },
    caption: {
      en: 'Hands-on sustainable agriculture at Munting Paraiso ni Yolly Farm.',
      fil: 'Likas-kayang pagsasaka sa Munting Paraiso ni Yolly Farm.',
    },
    locationLabel: 'Brgy. Santa Cruz',
    categorySlug: 'farm-tourism',
    imageUrl: '/images/destinations/munting-paraiso-ni-yolly-farm.jpg',
    destinationSlug: 'munting-paraiso-ni-yolly-farm',
  },
  {
    id: 'img-municipal-park',
    title: { en: 'Angat Municipal Park', fil: 'Liwasang Bayan ng Angat' },
    caption: {
      en: 'Modern civic plaza framed by warm woven architectural panels.',
      fil: 'Makabagong liwasang-bayan sa Barangay San Roque.',
    },
    locationLabel: 'Brgy. San Roque',
    categorySlug: 'leisure-recreational',
    imageUrl: '/images/destinations/angat-municipal-park.jpg',
    destinationSlug: 'angat-municipal-park',
  },
  {
    id: 'img-tropical-cabanas',
    title: { en: 'Tropical Cabana Retreat', fil: 'Tropikal na Resort' },
    caption: {
      en: 'Lagoon-style pools and thatched villas built for family weekends.',
      fil: 'Maaliwalas na pool at kubo para sa pampamilyang bakasyon.',
    },
    locationLabel: 'Angat Resorts',
    categorySlug: 'leisure-recreational',
    imageUrl: '/images/destinations/resort-tropical-cabanas.jpg',
    destinationSlug: 'resorts-and-recreational-facilities',
  },
  {
    id: 'img-river-roast',
    title: { en: 'River & Roast at Dusk', fil: 'River & Roast sa Takip-Silim' },
    caption: {
      en: 'Warm glowing glasshouse café celebrating Angat’s modern coffee culture.',
      fil: 'Makabagong kapihan na mainam na pahingahan sa gabi.',
    },
    locationLabel: 'Angat Corridor',
    categorySlug: 'food-gastronomy',
    imageUrl: '/images/destinations/river-and-roast-cafe.jpg',
    destinationSlug: 'restaurants-and-cafes-in-angat',
  },
  {
    id: 'img-pongs-garden',
    title: { en: 'Pong’s Garden Café', fil: 'Pong’s Garden Café' },
    caption: {
      en: 'Lush botanical dining nestled along scenic Marungko Road.',
      fil: 'Harding kapihan sa tabi ng magandang tanawin ng Marungko.',
    },
    locationLabel: 'Brgy. Marungko',
    categorySlug: 'food-gastronomy',
    imageUrl: '/images/destinations/pongs-garden-cafe.jpg',
    destinationSlug: 'restaurants-and-cafes-in-angat',
  },
  {
    id: 'img-fisherman-sunrise',
    title: { en: 'Cast at Sunrise, Angat River', fil: 'Pangingisda sa Bukang-Liwayway' },
    caption: {
      en: 'A local fisherman casting his net against golden sunrise rays on the tranquil Angat River.',
      fil: 'Lokal na mangingisda sa gitna ng gintong sikat ng araw sa Ilog Angat.',
    },
    locationLabel: 'Angat River',
    categorySlug: 'nature-based',
    imageUrl: '/images/media/cinema-parish-sunlight.jpg',
    destinationSlug: 'angat-river',
  },
];
