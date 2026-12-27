export const siteConfig = {
  brandName: 'Lakbay Angat',
  municipality: 'Municipality of Angat, Bulacan',
  province: 'Bulacan, Philippines',
  tagline: {
    en: 'Official Tourism Guide of Angat, Bulacan',
    fil: 'Opisyal na Gabay Panturismo ng Angat, Bulacan',
  },
  mayorTagline: 'Patuloy ang Asenso at Reporma',
  logos: {
    angatSeal: '/images/logos/angat-seal.png',
    asensoAtReporma: '/images/logos/asenso-at-reporma.png',
    tourismOffice: '/images/logos/tourism-office.png',
  },
  video: {
    /** Full uncut 3:27 HLS stream used by both the Hero background video and Theater Modal */
    hlsManifestUrl: '/video/hls/angat-film.m3u8',
    posterUrl: '/video/angat-film-poster.jpg',
    durationLabel: '3:27',
    /**
     * Optional external stream or YouTube embed URL (e.g. https://www.youtube.com/embed/... or Cloudflare R2 MP4 URL).
     * Leave empty to stream the bundled HLS stream (`/video/hls/angat-film.m3u8`).
     */
    externalFilmUrl: '',
  },
  tourismOffice: {
    name: {
      en: 'Municipal Tourism, Culture, and Arts Office of Angat',
      fil: 'Tanggapan ng Turismo, Kultura, at Sining ng Bayan ng Angat',
    },
    address: 'Municipal Hall Compound, Brgy. San Roque, Angat, Bulacan 3012',
    officeHours: {
      en: 'Monday – Friday · 8:00 AM – 5:00 PM',
      fil: 'Lunes – Biyernes · 8:00 NU – 5:00 NH',
    },
    // Update these placeholders with official Tourism Office contact channels before launch:
    phonePlaceholder: '(044) 000-0000 · Municipal Hall Trunkline',
    emailPlaceholder: 'tourism@angat.gov.ph',
    facebookUrl: 'https://www.facebook.com/angat.tourism',
    facebookLabel: 'Municipal Tourism Office - Angat (@angat.tourism)',
    googleMapsHallUrl:
      'https://www.google.com/maps/search/?api=1&query=Angat+Municipal+Hall+San+Roque+Angat+Bulacan',
  },
  canvaReference: {
    designId: 'DAHeaUTWUdY',
    title: 'Tourist Destinations in Angat — Official Brochure',
  },
} as const;
