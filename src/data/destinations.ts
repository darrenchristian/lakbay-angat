import type { Destination } from '@/types/tourism';

export const destinations: Destination[] = [
  // =========================================================================
  // 1. HERITAGE & RELIGIOUS TOURISM (8 entries)
  // =========================================================================
  {
    id: 'dest-sta-monica',
    slug: 'sta-monica-parish-church',
    categorySlug: 'heritage-religious',
    name: {
      en: 'Sta. Monica Parish Church',
      fil: 'Simbahan ng Parokya ni Sta. Monica',
    },
    tagline: {
      en: 'The 1683 Baroque jewel of Angat with Sistine Chapel-inspired ceilings',
      fil: 'Ang hiyas na Baroko ng Angat mula 1683 na may kisameng tulad ng Sistine Chapel',
    },
    brochureDescription: {
      en: 'Established in 1683, this historic parish is distinguished by its Baroque architecture, intricate adobe carvings, and magnificent ceiling paintings reminiscent of the Sistine Chapel.',
      fil: 'Itinatag noong 1683, ang makasaysayang parokyang ito ay kilala sa arkitekturang Baroko, maselang ukit sa batong adobe, at kahanga-hangang pinta sa kisame na kahawig ng Sistine Chapel.',
    },
    visitorNotes: {
      en: 'Standing proudly along Matias A. Fernando Avenue in Barangay Sto. Cristo, Sta. Monica Parish Church is the spiritual and architectural heart of Angat. Visitors marvel at its weathered stone facade, octagonal belfry, gilded retablos, and trompe-l’œil ceiling murals depicting biblical scenes.',
      fil: 'Matatagpuan sa puso ng Barangay Sto. Cristo, ang Simbahan ng Sta. Monica ang sentro ng pananampalataya at sining-arkitektura ng Angat. Hinahangaan dito ang harapang batong adobe, kampanaryo, ginintuang retablo, at detalyadong pinta sa kisame.',
    },
    barangay: 'Brgy. Sto. Cristo',
    addressLabel: {
      en: 'Matias A. Fernando Ave, Brgy. Sto. Cristo, Angat, Bulacan',
      fil: 'Matias A. Fernando Ave, Brgy. Sto. Cristo, Angat, Bulacan',
    },
    coordinates: { lat: 14.927263, lng: 121.028728 },
    googleMapsQuery: 'Sta. Monica Parish Church Angat Bulacan',
    bestTimeToVisit: {
      en: 'Early morning or late afternoon outside Mass hours for quiet architectural viewing',
      fil: 'Umaga o bandang hapon sa labas ng oras ng Misa para sa tahimik na pagmasid',
    },
    highlights: [
      {
        en: 'Magnificent Sistine Chapel-inspired ceiling murals and gilded Baroque retablos',
        fil: 'Kahanga-hangang pinta sa kisame at ginintuang retablong Baroko',
      },
      {
        en: 'Hand-carved 17th–18th century volcanic adobe facade and historic bell tower',
        fil: 'Inukit na harapang batong adobe at makasaysayang kampanaryo',
      },
      {
        en: 'Steps away from Rizal Monument, Villarama Park, and the historic town plaza',
        fil: 'Malapit sa Bantayog ni Rizal, Villarama Park, at kabayanan',
      },
    ],
    heroImage: '/images/destinations/sta-monica-parish-church.jpg',
    gallery: [
      {
        id: 'media-sta-monica-1',
        url: '/images/destinations/sta-monica-parish-church.jpg',
        caption: {
          en: 'Baroque stone facade and belfry of Sta. Monica Parish Church (Est. 1683)',
          fil: 'Harapang batong adobe at kampanaryo ng Parokya ni Sta. Monica (1683)',
        },
        alt: {
          en: 'Sta. Monica Parish Church stone facade in Brgy. Sto. Cristo, Angat',
          fil: 'Simbahan ng Parokya ni Sta. Monica sa Brgy. Sto. Cristo, Angat',
        },
        isPrimary: true,
      },
    ],
    featured: true,
    yearEstablished: '1683',
  },
  {
    id: 'dest-casa-flordeliza',
    slug: 'casa-flordeliza-ancestral-house',
    categorySlug: 'heritage-religious',
    name: {
      en: 'Casa Flordeliza Ancestral House',
      fil: 'Sinaunang Tahanan ng Casa Flordeliza',
    },
    tagline: {
      en: 'An 1888 bahay-na-bato preserving 19th-century Bulakenyo craftsmanship',
      fil: 'Sinaunang bahay-na-bato mula 1888 na nagtatampok ng husay sa capiz at narra',
    },
    brochureDescription: {
      en: 'Built in 1888 by Cabeza Maximo Villarama Fernandez, this ancestral house preserves Angat’s rich cultural heritage through its capiz windows, narra interiors, and antique furnishings.',
      fil: 'Itinayo noong 1888 ni Cabeza Maximo Villarama Fernandez, pinangangalagaan ng sinaunang tahanang ito ang mayamang pamana ng Angat sa pamamagitan ng mga bintanang capiz, sahig na narra, at antigong kagamitan.',
    },
    visitorNotes: {
      en: 'Situated in historic Barangay Marungko, Casa Flordeliza exemplifies classic late-Spanish-era domestic architecture in Bulacan—complete with intricate wooden fretwork (calado), sliding capiz-shell panels that filter tropical sunlight, and polished hardwood planks.',
      fil: 'Matatagpuan sa makasaysayang Barangay Marungko, ipinapakita ng Casa Flordeliza ang klasikong arkitektura noong panahon ng Espanyol—mula sa detalyadong kahoy na ukit hanggang sa mga bintanang capiz at makikintab na kahoy na narra.',
    },
    barangay: 'Brgy. Marungko',
    addressLabel: {
      en: 'Dr. A. Villarama St., Brgy. Marungko, Angat, Bulacan',
      fil: 'Dr. A. Villarama St., Brgy. Marungko, Angat, Bulacan',
    },
    coordinates: { lat: 14.9522, lng: 121.0138 },
    googleMapsQuery: 'Casa Flordeliza Marungko Angat Bulacan',
    bestTimeToVisit: {
      en: 'Daytime hours for exterior heritage photography; coordinate with Tourism Office for group heritage walks',
      fil: 'Araw para sa pagkuha ng larawan sa labas; makipag-ugnayan sa Tourism Office para sa heritage tour',
    },
    highlights: [
      {
        en: 'Authentic 1888 bahay-na-bato silhouette with ornate eaves and wrought-iron grillwork',
        fil: 'Tunay na disenyo ng bahay-na-bato mula 1888 na may maselang bakal at kahoy na palamuti',
      },
      {
        en: 'Traditional capiz-shell windows, wide narra floorboards, and heirloom furnishings',
        fil: 'Tradisyunal na bintanang capiz, malalapad na tabla ng narra, at antigong kasangkapan',
      },
      {
        en: 'Located along Angat’s scenic Marungko heritage corridor near Immaculate Conception Quasi-Parish',
        fil: 'Nasa makasaysayang ruta ng Barangay Marungko malapit sa Simbahan ng Immaculate Conception',
      },
    ],
    heroImage: '/images/destinations/casa-flordeliza.jpg',
    gallery: [
      {
        id: 'media-casa-1',
        url: '/images/destinations/casa-flordeliza.jpg',
        caption: {
          en: 'Casa Flordeliza Ancestral House (1888) in Barangay Marungko',
          fil: 'Sinaunang Tahanan ng Casa Flordeliza (1888) sa Barangay Marungko',
        },
        alt: {
          en: 'Casa Flordeliza ancestral wooden and stone house in Angat, Bulacan',
          fil: 'Casa Flordeliza sa Angat, Bulacan',
        },
        isPrimary: true,
      },
    ],
    featured: true,
    yearEstablished: '1888',
  },
  {
    id: 'dest-villarama-park',
    slug: 'villarama-park',
    categorySlug: 'heritage-religious',
    name: {
      en: 'Villarama Park',
      fil: 'Liwasang Villarama (Villarama Park)',
    },
    tagline: {
      en: 'Living schoolyard memorial preserving World War II relics and veteran valor',
      fil: 'Makasaysayang liwasan na nangangalaga sa mga alaala ng Ikalawang Digmaang Pandaigdig',
    },
    brochureDescription: {
      en: 'Located within Dr. Antonio C. Villarama Memorial School, this historical park preserves World War II relics and commemorates the courage and sacrifices of Filipino war veterans.',
      fil: 'Matatagpuan sa loob ng Dr. Antonio C. Villarama Memorial School, pinangangalagaan ng makasaysayang parkeng ito ang mga relikya ng Ikalawang Digmaang Pandaigdig at ginugunita ang katapangan at sakripisyo ng mga beteranong Pilipino.',
    },
    visitorNotes: {
      en: 'Named in honor of distinguished Angateño physician and statesman Dr. Antonio C. Villarama, this civic and educational park connects younger generations directly with Angat’s wartime history.',
      fil: 'Ipinangalan bilang parangal sa kilalang manggagamot at lingkod-bayan na si Dr. Antonio C. Villarama, nagsisilbi itong buhay na paalala sa kabataan tungkol sa kabayanihan ng mga Angateño.',
    },
    barangay: 'Brgy. Marungko',
    addressLabel: {
      en: 'Dr. Antonio C. Villarama Memorial School, Brgy. Marungko, Angat, Bulacan',
      fil: 'Dr. Antonio C. Villarama Memorial School, Brgy. Marungko, Angat, Bulacan',
    },
    coordinates: { lat: 14.951849, lng: 121.012617 },
    googleMapsQuery: 'Dr. Antonio C. Villarama Memorial School Angat Bulacan',
    bestTimeToVisit: {
      en: 'Daytime; please coordinate at the school gate during regular class days',
      fil: 'Umaga hanggang hapon; magpaalam nang magalang sa pasukan ng paaralan kapag may klase',
    },
    highlights: [
      {
        en: 'Preserved World War II historical relics and commemorative statues',
        fil: 'Mga napangalagaang relikya at monumento mula sa Ikalawang Digmaang Pandaigdig',
      },
      {
        en: 'Tribute to Dr. Antonio C. Villarama and Angat’s wartime defenders',
        fil: 'Pagkilala kay Dr. Antonio C. Villarama at sa mga tagapagtanggol ng Angat',
      },
    ],
    heroImage: '/images/destinations/villarama-park.jpg',
    gallery: [
      {
        id: 'media-villarama-1',
        url: '/images/destinations/villarama-park.jpg',
        caption: {
          en: 'Villarama Park inside Dr. Antonio C. Villarama Memorial School',
          fil: 'Villarama Park sa loob ng Dr. Antonio C. Villarama Memorial School',
        },
        alt: {
          en: 'Villarama Park monument and grounds in Angat, Bulacan',
          fil: 'Villarama Park sa Angat, Bulacan',
        },
        isPrimary: true,
      },
    ],
  },
  {
    id: 'dest-wwii-marker',
    slug: 'veterans-federation-wwii-marker',
    categorySlug: 'heritage-religious',
    name: {
      en: 'Veterans Federation of the Philippines Marker for WWII',
      fil: 'Bantayog ng mga Beterano ng Ikalawang Digmaang Pandaigdig',
    },
    tagline: {
      en: 'Obelisk of remembrance honoring Angat’s WWII soldiers and guerrilla fighters',
      fil: 'Bantayog ng pagkilala sa kagitingan ng mga sundalo at beteranong Angateño',
    },
    brochureDescription: {
      en: 'A World War II memorial honoring the bravery, patriotism, and sacrifices of Filipino soldiers who fought to defend the nation’s freedom.',
      fil: 'Isang bantayog ng Ikalawang Digmaang Pandaigdig na nagbibigay-pugay sa katapangan, pagmamahal sa bayan, at sakripisyo ng mga sundalong Pilipino na lumaban para sa kalayaan ng bansa.',
    },
    visitorNotes: {
      en: 'Dedicated to Gen. Alejo Santos and the Veterans Federation of the Philippines (Post 104 Angat Chapter), this obelisk and its flanking soldier statues bear engraved rosters of local veterans who defended freedom during World War II.',
      fil: 'Iniaalay kina Gen. Alejo Santos at sa Veterans Federation of the Philippines (Post 104 Angat Chapter), makikita sa bantayog na ito ang mga nakaukit na pangalan ng mga beteranong nagtanggol sa kalayaan.',
    },
    barangay: 'Brgy. Sto. Cristo',
    addressLabel: {
      en: 'Town Center near Angat Public Market, Brgy. Sto. Cristo, Angat, Bulacan',
      fil: 'Kabayanan malapit sa Pamilihang Bayan ng Angat, Brgy. Sto. Cristo, Angat, Bulacan',
    },
    coordinates: { lat: 14.92788, lng: 121.02892 },
    googleMapsQuery: 'Angat Public Market Sto. Cristo Angat Bulacan',
    bestTimeToVisit: {
      en: 'Anytime during daylight hours as part of a town-center heritage walk',
      fil: 'Anumang oras sa araw bilang bahagi ng paglalakad sa kabayanan ng Angat',
    },
    highlights: [
      {
        en: 'Engraved marble honor rolls of Post 104 Angat Chapter World War II veterans',
        fil: 'Mga nakaukit na pangalan ng mga beterano ng Post 104 Angat Chapter',
      },
      {
        en: 'Central obelisk crowned with a laurel wreath and flanked by Filipino soldier statues',
        fil: 'Matayog na obelisko at mga rebulto ng magigiting na sundalong Pilipino',
      },
    ],
    heroImage: '/images/destinations/wwii-veterans-marker.jpg',
    gallery: [
      {
        id: 'media-wwii-1',
        url: '/images/destinations/wwii-veterans-marker.jpg',
        caption: {
          en: 'Veterans Federation of the Philippines WWII Memorial Marker in Angat town center',
          fil: 'Bantayog ng Veterans Federation of the Philippines para sa WWII sa kabayanan ng Angat',
        },
        alt: {
          en: 'WWII Veterans Memorial obelisk and soldier statues in Angat, Bulacan',
          fil: 'Bantayog ng mga beterano ng WWII sa Angat, Bulacan',
        },
        isPrimary: true,
      },
    ],
  },
  {
    id: 'dest-rizal-monument',
    slug: 'rizal-monument',
    categorySlug: 'heritage-religious',
    name: {
      en: 'Rizal Monument',
      fil: 'Bantayog ni Dr. José Rizal',
    },
    tagline: {
      en: 'Historic 1927 civic landmark of patriotism in the heart of Brgy. Sto. Cristo',
      fil: 'Makasaysayang bantayog mula 1927 na sagisag ng pagkamakabayan sa Brgy. Sto. Cristo',
    },
    brochureDescription: {
      en: 'Located near the Angat Public Market, this monument honors Dr. José Rizal and serves as a symbol of patriotism, national pride, and Filipino heritage.',
      fil: 'Matatagpuan malapit sa Pamilihang Bayan ng Angat, ang bantayog na ito ay nagbibigay-parangal kay Dr. José Rizal bilang sagisag ng pagkamakabayan, dangal ng lahi, at pamanang Pilipino.',
    },
    visitorNotes: {
      en: 'Bearing a historic plaque dated December 30, 1927, Angat’s Rizal Monument stands at the lively crossroads between Sta. Monica Parish Church and the Angat Public Market—linking nearly a century of civic commemorations.',
      fil: 'May makasaysayang plake na may petsang Disyembre 30, 1927, nakatayo ang Bantayog ni Rizal sa pagitan ng Simbahan ng Sta. Monica at Pamilihang Bayan ng Angat.',
    },
    barangay: 'Brgy. Sto. Cristo',
    addressLabel: {
      en: 'Plaza / Near Angat Public Market & Sta. Monica Parish, Brgy. Sto. Cristo, Angat',
      fil: 'Malapit sa Pamilihang Bayan at Parokya ni Sta. Monica, Brgy. Sto. Cristo, Angat',
    },
    coordinates: { lat: 14.927945, lng: 121.029266 },
    googleMapsQuery: 'Jose Rizal Statue Sto. Cristo Angat Bulacan',
    bestTimeToVisit: {
      en: 'Morning walk paired with Sta. Monica Parish Church and local market delicacies',
      fil: 'Umaga kasabay ng pagbisita sa Simbahan ng Sta. Monica at pamilihang bayan',
    },
    highlights: [
      {
        en: 'Historic December 30, 1927 commemorative emblem at the brick pedestal base',
        fil: 'Makasaysayang sagisag na may petsang Disyembre 30, 1927',
      },
      {
        en: 'Framed view looking straight toward the 1683 Sta. Monica Parish belfry',
        fil: 'Magandang tanawin na nakaharap sa kampanaryo ng Simbahan ng Sta. Monica',
      },
    ],
    heroImage: '/images/destinations/rizal-monument.jpg',
    gallery: [
      {
        id: 'media-rizal-1',
        url: '/images/destinations/rizal-monument.jpg',
        caption: {
          en: 'Rizal Monument (1927 plaque) near Angat Public Market and Sta. Monica Parish',
          fil: 'Bantayog ni Dr. José Rizal malapit sa Pamilihang Bayan ng Angat',
        },
        alt: {
          en: 'Dr. Jose Rizal statue and pedestal in Angat, Bulacan',
          fil: 'Rebulto ni Dr. Jose Rizal sa Angat, Bulacan',
        },
        isPrimary: true,
      },
    ],
    yearEstablished: '1927',
  },
  {
    id: 'dest-immaculate-conception',
    slug: 'immaculate-conception-quasi-parish',
    categorySlug: 'heritage-religious',
    name: {
      en: 'Immaculate Conception Quasi-Parish',
      fil: 'Quasi-Parokya ng Inmaculada Concepcion',
    },
    tagline: {
      en: 'Terracotta-red sanctuary of Marian devotion in Barangay Marungko',
      fil: 'Tahanan ng taimtim na debosyon kay Maria sa Barangay Marungko',
    },
    brochureDescription: {
      en: 'A religious landmark in Barangay Marungko dedicated to the Immaculate Conception, serving as a center of faith, devotion, and community worship.',
      fil: 'Isang mahalagang pook-pananampalataya sa Barangay Marungko na iniaalay sa Inmaculada Concepcion at nagsisilbing sentro ng debosyon at pagsamba ng komunidad.',
    },
    visitorNotes: {
      en: 'Recognizable by its warm terracotta-red facade, modern bell tower, and central Marian relief flanked by stained-glass panels, this church anchors community life along the riverine barangay of Marungko.',
      fil: 'Kilala sa kulay-terracotta nitong harapan, tore ng kampana, at imahen ng Inmaculada Concepcion na napapalamutian ng stained glass sa Barangay Marungko.',
    },
    barangay: 'Brgy. Marungko',
    addressLabel: {
      en: 'Marungko Road, Brgy. Marungko, Angat, Bulacan',
      fil: 'Marungko Road, Brgy. Marungko, Angat, Bulacan',
    },
    coordinates: { lat: 14.952222, lng: 121.013333 },
    googleMapsQuery: 'Immaculate Conception Quasi Parish Marungko Angat Bulacan',
    bestTimeToVisit: {
      en: 'Morning or late afternoon; pairs seamlessly with Casa Flordeliza and Pong’s Garden Café',
      fil: 'Umaga o hapon; mainam isabay sa Casa Flordeliza at Pong’s Garden Café',
    },
    highlights: [
      {
        en: 'Distinctive terracotta facade featuring a sculpted Marian medallion and stained glass',
        fil: 'Natatanging harapan na may imahen ni Birheng Maria at makukulay na salamin',
      },
      {
        en: 'Peaceful stop along Marungko’s heritage and riverside café route',
        fil: 'Payapang hintuan sa ruta ng Marungko malapit sa mga sinaunang bahay at kapihan',
      },
    ],
    heroImage: '/images/destinations/immaculate-conception-quasi-parish.jpg',
    gallery: [
      {
        id: 'media-immaculate-1',
        url: '/images/destinations/immaculate-conception-quasi-parish.jpg',
        caption: {
          en: 'Immaculate Conception Quasi-Parish in Barangay Marungko',
          fil: 'Quasi-Parokya ng Inmaculada Concepcion sa Barangay Marungko',
        },
        alt: {
          en: 'Immaculate Conception Quasi-Parish facade in Marungko, Angat',
          fil: 'Simbahan ng Immaculate Conception sa Marungko, Angat',
        },
        isPrimary: true,
      },
    ],
  },
  {
    id: 'dest-sta-rita',
    slug: 'sta-rita-de-cascia-parish',
    categorySlug: 'heritage-religious',
    name: {
      en: 'Sta. Rita de Cascia Parish',
      fil: 'Parokya ni Sta. Rita de Cascia',
    },
    tagline: {
      en: 'Graceful white classical facade honoring the patroness of impossible causes',
      fil: 'Marangal na puting simbahan sa Binagbag na alay sa patrona ng mga imposible',
    },
    brochureDescription: {
      en: 'Located in Barangay Binagbag, this church is dedicated to Saint Rita of Cascia, the patroness of impossible causes, and reflects the community’s deep religious devotion.',
      fil: 'Matatagpuan sa Barangay Binagbag, ang simbahang ito ay iniaalay kay Santa Rita ng Cascia, ang patrona ng mga tila imposibleng kahilingan, na sumasalamin sa malalim na pananampalataya ng pamayanan.',
    },
    visitorNotes: {
      en: 'Pilgrims and heritage travelers admire Sta. Rita de Cascia Parish for its luminous cream-white neoclassical columns, arched stained-glass centerpiece, rose window motif, and serene palm-lined courtyard.',
      fil: 'Hinahangaan ng mga deboto at bisita ang Parokya ni Sta. Rita de Cascia dahil sa puting kolumna nito, makulay na stained-glass sa gitna, at payapang patyo.',
    },
    barangay: 'Brgy. Binagbag',
    addressLabel: {
      en: 'Brgy. Binagbag, Angat, Bulacan',
      fil: 'Brgy. Binagbag, Angat, Bulacan',
    },
    coordinates: { lat: 14.951846, lng: 121.023531 },
    googleMapsQuery: 'Sta. Rita de Cascia Parish Binagbag Angat Bulacan',
    bestTimeToVisit: {
      en: 'Daylight hours or May feast days when Barangay Binagbag celebrates its patroness',
      fil: 'Sa araw o tuwing Mayo sa kapistahan ng Barangay Binagbag',
    },
    highlights: [
      {
        en: 'Luminous neoclassical white facade with Corinthian columns and stained-glass arch',
        fil: 'Marikit na puting arkitektura na may matataas na haligi at stained-glass',
      },
      {
        en: 'Beloved pilgrimage site for devotees of Saint Rita of Cascia',
        fil: 'Kilalang dambana ng mga deboto ni Santa Rita de Cascia',
      },
    ],
    heroImage: '/images/destinations/sta-rita-de-cascia-parish.jpg',
    gallery: [
      {
        id: 'media-sta-rita-1',
        url: '/images/destinations/sta-rita-de-cascia-parish.jpg',
        caption: {
          en: 'Sta. Rita de Cascia Parish Church in Barangay Binagbag',
          fil: 'Simbahan ng Parokya ni Sta. Rita de Cascia sa Barangay Binagbag',
        },
        alt: {
          en: 'White neoclassical facade of Sta. Rita de Cascia Parish in Angat',
          fil: 'Harapan ng Parokya ni Sta. Rita de Cascia sa Angat',
        },
        isPrimary: true,
      },
    ],
  },
  {
    id: 'dest-st-paul',
    slug: 'st-paul-the-apostle-parish',
    categorySlug: 'heritage-religious',
    name: {
      en: 'St. Paul the Apostle Parish',
      fil: 'Parokya ni San Pablo Apostol',
    },
    tagline: {
      en: 'Welcoming western-gateway parish celebrating faith and unity in Barangay Niugan',
      fil: 'Simbahan sa Barangay Niugan na sagisag ng pagkakaisa at pananampalataya',
    },
    brochureDescription: {
      en: 'Located in Barangay Niugan, this church is dedicated to Saint Paul the Apostle and stands as a testament to the faith and unity of the local community.',
      fil: 'Matatagpuan sa Barangay Niugan, ang simbahang ito ay iniaalay kay San Pablo Apostol at nagsisilbing patunay ng matibay na pananampalataya at pagkakaisa ng lokal na komunidad.',
    },
    visitorNotes: {
      en: 'Set on a spacious courtyard in Barangay Niugan along Angat’s western approach from Bustos, St. Paul the Apostle Parish welcomes travelers with festive buntings, a rose-wheel window, and a warm parish community.',
      fil: 'May malawak na patyo sa Barangay Niugan sa kanlurang pasukan ng Angat mula Bustos, mainit na sumasalubong ang Parokya ni San Pablo Apostol sa mga manlalakbay at deboto.',
    },
    barangay: 'Brgy. Niugan',
    addressLabel: {
      en: 'Francisco Illescas St., Brgy. Niugan, Angat, Bulacan',
      fil: 'Francisco Illescas St., Brgy. Niugan, Angat, Bulacan',
    },
    coordinates: { lat: 14.944599, lng: 120.968266 },
    googleMapsQuery: 'St. Paul the Apostle Parish Niugan Angat Bulacan',
    bestTimeToVisit: {
      en: 'Convenient first stop when entering Angat from Bustos / NLEX via Gen. Alejo Santos Highway',
      fil: 'Magandang unang hintuan pagpasok ng Angat mula sa direksyon ng Bustos at NLEX',
    },
    highlights: [
      {
        en: 'Spacious parish plaza often adorned with colorful community fiesta buntings',
        fil: 'Malawak na patyo ng simbahan na madalas napapalamutian ng makukulay na banderitas',
      },
      {
        en: 'Central rose window and sculpted facade relief of Saint Paul the Apostle',
        fil: 'Bilog na bintanang salamin at imahen ni San Pablo Apostol sa harapan',
      },
    ],
    heroImage: '/images/destinations/st-paul-the-apostle-parish.jpg',
    gallery: [
      {
        id: 'media-st-paul-1',
        url: '/images/destinations/st-paul-the-apostle-parish.jpg',
        caption: {
          en: 'St. Paul the Apostle Parish in Barangay Niugan, Angat',
          fil: 'Parokya ni San Pablo Apostol sa Barangay Niugan, Angat',
        },
        alt: {
          en: 'St. Paul the Apostle Parish church courtyard in Niugan, Angat',
          fil: 'Simbahan ni San Pablo Apostol sa Niugan, Angat',
        },
        isPrimary: true,
      },
    ],
  },

  // =========================================================================
  // 2. NATURE-BASED TOURISM (2 entries)
  // =========================================================================
  {
    id: 'dest-angat-river',
    slug: 'angat-river',
    categorySlug: 'nature-based',
    name: {
      en: 'Angat River',
      fil: 'Ilog Angat (Angat River)',
    },
    tagline: {
      en: 'Lifeblood of Bulacan flowing from the Sierra Madre mountains through emerald valleys',
      fil: 'Makasaysayang ilog mula Sierra Madre na bumubuhay sa kalikasan at pamayanan ng Bulacan',
    },
    brochureDescription: {
      en: 'Originating in the Sierra Madre mountain range, the Angat River features picturesque landscapes and rich natural surroundings while serving as a vital resource for local communities.',
      fil: 'Nagmumula sa bulubundukin ng Sierra Madre, itinatampok ng Ilog Angat ang magagandang tanawin at mayamang kalikasan habang nagsisilbing mahalagang yamang-tubig para sa mga lokal na komunidad.',
    },
    visitorNotes: {
      en: 'Snaking gracefully across the municipality from the lush Sierra Madre foothills, the Angat River shapes Angat’s fertile farmlands, cool breezes, and dramatic riverside overlooks—offering golden-hour views beloved by photographers, cyclists, and nature lovers.',
      fil: 'Umaagos nang payapa mula sa paanan ng Sierra Madre, hinuhubog ng Ilog Angat ang matatabang sakahan at magagandang tanawin sa bayan—paboritong kunan ng larawan lalo na sa bukang-liwayway at takip-silim.',
    },
    barangay: 'Brgy. Marungko',
    addressLabel: {
      en: 'Angat River Viewpoints (Marungko, San Roque & Sta. Cruz Bends), Angat, Bulacan',
      fil: 'Mga Tanawin ng Ilog Angat (Marungko, San Roque at Sta. Cruz), Angat, Bulacan',
    },
    coordinates: { lat: 14.929146, lng: 121.034607 },
    googleMapsQuery: 'Angat River Angat Bulacan',
    bestTimeToVisit: {
      en: 'Sunrise (5:30–7:30 AM) or golden hour (4:30–6:00 PM) for misty mountain-and-river vistas',
      fil: 'Bukang-liwayway (5:30–7:30 NU) o takip-silim (4:30–6:00 NH) para sa pinakamagandang tanawin',
    },
    highlights: [
      {
        en: 'Sweeping river bends framed by rolling farmland and distant Sierra Madre ridges',
        fil: 'Malawak na liko ng ilog na napapaligiran ng luntiang bukirin at kabundukan ng Sierra Madre',
      },
      {
        en: 'Scenic riverside cafés and bridge viewpoints ideal for sunrise photography and cycling stops',
        fil: 'Mga tanawin at kapihan sa tabi ng ilog na paborito ng mga siklista at litratista',
      },
    ],
    heroImage: '/images/destinations/angat-river.jpg',
    gallery: [
      {
        id: 'media-river-1',
        url: '/images/destinations/angat-river.jpg',
        caption: {
          en: 'Aerial panorama of the Angat River winding from the Sierra Madre foothills',
          fil: 'Malawak na tanawin ng Ilog Angat mula sa himpapawid patungong Sierra Madre',
        },
        alt: {
          en: 'Aerial view of Angat River winding through green valleys in Angat, Bulacan',
          fil: 'Tanawin ng Ilog Angat sa Bulacan',
        },
        isPrimary: true,
      },
    ],
    featured: true,
  },
  {
    id: 'dest-pugpog',
    slug: 'pugpog-scenic-landscape',
    categorySlug: 'nature-based',
    name: {
      en: 'Pugpog Scenic Landscape',
      fil: 'Tanawing Pangkalikasan ng Pugpog',
    },
    tagline: {
      en: 'Panoramic highland retreat of emerald islets, tranquil waters, and mountain air',
      fil: 'Payapang mataas na tanawin ng luntiang kapuluan, tubig, at sariwang hangin',
    },
    brochureDescription: {
      en: 'With its panoramic highland views and lush greenery, Pugpog offers a tranquil retreat and highlights the natural beauty of Angat.',
      fil: 'Sa malawak nitong tanawin sa mataas na bahagi at masaganang luntian, nag-aalok ang Pugpog ng payapang pahingahan na nagpapamalas ng likas na kagandahan ng Angat.',
    },
    visitorNotes: {
      en: 'Positioned along Angat’s eastern upland corridor toward the Sierra Madre gateway, Pugpog captivates riders, road-trippers, and nature seekers with verdant river islets, calm reflective channels, and cool breezes.',
      fil: 'Matatagpuan sa silangang mataas na bahagi ng Angat, paboritong destinasyon ng mga bumibiyahe at siklista ang Pugpog dahil sa mga luntiang pulo sa tubig at malamig na simoy ng hangin.',
    },
    barangay: 'Brgy. Sta. Cruz',
    addressLabel: {
      en: 'Sitio Pugpog Scenic Corridor, Gen. Alejo G. Santos Hwy, Brgy. Sta. Cruz, Angat, Bulacan',
      fil: 'Sitio Pugpog Scenic Corridor, Gen. Alejo G. Santos Hwy, Brgy. Sta. Cruz, Angat, Bulacan',
    },
    coordinates: { lat: 14.91175, lng: 121.03227 },
    googleMapsQuery: 'Pugpog Angat Bulacan',
    bestTimeToVisit: {
      en: 'Early morning ride or late afternoon sunset session followed by dinner at Pugpog cafés/grills',
      fil: 'Maagang umaga o hapon bago kumain sa mga kainan at kapihan sa Pugpog',
    },
    highlights: [
      {
        en: 'Unobstructed highland panorama of emerald river islands and cloud-kissed mountains',
        fil: 'Walang-harang na tanawin ng mga luntiang pulo at kabundukan',
      },
      {
        en: 'Beloved weekend stopover for cyclists, motorists, and landscape photographers',
        fil: 'Tanyag na hintuan tuwing Sabado at Linggo para sa mga siklista at motorista',
      },
    ],
    heroImage: '/images/destinations/pugpog-scenic-landscape.jpg',
    gallery: [
      {
        id: 'media-pugpog-1',
        url: '/images/destinations/pugpog-scenic-landscape.jpg',
        caption: {
          en: 'Lush green river islets and mountain horizon at Pugpog Scenic Landscape',
          fil: 'Luntiang tanawin at payapang katubigan sa Pugpog, Angat',
        },
        alt: {
          en: 'Pugpog Scenic Landscape panoramic green wetlands and river view in Angat',
          fil: 'Tanawin ng Pugpog sa Angat, Bulacan',
        },
        isPrimary: true,
      },
    ],
    featured: true,
  },

  // =========================================================================
  // 3. FARM TOURISM (2 entries)
  // =========================================================================
  {
    id: 'dest-munting-paraiso',
    slug: 'munting-paraiso-ni-yolly-farm',
    categorySlug: 'farm-tourism',
    name: {
      en: 'Munting Paraiso ni Yolly Farm',
      fil: 'Munting Paraiso ni Yolly Farm',
    },
    tagline: {
      en: 'TESDA-accredited organic farming sanctuary cultivating sustainable livelihoods',
      fil: 'Sakahang akreditado ng TESDA para sa organikong gulay, makukulay na palay, at edukasyon',
    },
    brochureDescription: {
      en: 'A TESDA-accredited agricultural training institution featuring organic vegetables and colorful rice varieties, offering hands-on training in sustainable farming and promoting agricultural education and livelihood development.',
      fil: 'Isang institusyong pang-agrikultura na akreditado ng TESDA na nagtatampok ng mga organikong gulay at makukulay na uri ng palay, nagbibigay ng aktuwal na pagsasanay sa likas-kayang pagsasaka at nagsusulong ng edukasyon at kabuhayan.',
    },
    visitorNotes: {
      en: 'Located in Barangay Sta. Cruz, Munting Paraiso ni Yolly Farm & Training Center welcomes students, agri-enthusiasts, and curious families eager to see tunnel greenhouses, heirloom pigmented rice varieties, and regenerative soil practices in action.',
      fil: 'Matatagpuan sa Barangay Sta. Cruz, bukas ang Munting Paraiso ni Yolly Farm para sa mga mag-aaral, pamilya, at mahilig sa agrikultura na nais makakita ng organikong greenhouse at makukulay na uri ng palay.',
    },
    barangay: 'Brgy. Sta. Cruz',
    addressLabel: {
      en: 'Pundicion St., Brgy. Sta. Cruz, Angat, Bulacan',
      fil: 'Pundicion St., Brgy. Sta. Cruz, Angat, Bulacan',
    },
    coordinates: { lat: 14.923451, lng: 121.029969 },
    googleMapsQuery: 'Munting Paraiso ni Yolly Farm Sta Cruz Angat Bulacan',
    bestTimeToVisit: {
      en: 'Morning hours (7:00–11:00 AM); book ahead for group tours and TESDA workshops',
      fil: 'Umaga (7:00–11:00 NU); makipag-ugnayan muna para sa panggrupong tour o pagsasanay',
    },
    highlights: [
      {
        en: 'TESDA-accredited hands-on training in sustainable & organic agriculture',
        fil: 'Akreditadong pagsasanay ng TESDA sa organikong pagsasaka',
      },
      {
        en: 'Lush protective greenhouses and rare colorful/pigmented rice varieties',
        fil: 'Maayos na greenhouse ng mga gulay at natatanging makukulay na palay',
      },
    ],
    heroImage: '/images/destinations/munting-paraiso-ni-yolly-farm.jpg',
    gallery: [
      {
        id: 'media-yolly-1',
        url: '/images/destinations/munting-paraiso-ni-yolly-farm.jpg',
        caption: {
          en: 'Organic vegetable tunnel greenhouse at Munting Paraiso ni Yolly Farm',
          fil: 'Organikong taniman sa loob ng greenhouse ng Munting Paraiso ni Yolly Farm',
        },
        alt: {
          en: 'Greenhouse rows of organic crops at Munting Paraiso ni Yolly Farm in Angat',
          fil: 'Greenhouse sa Munting Paraiso ni Yolly Farm sa Angat',
        },
        isPrimary: true,
      },
    ],
    featured: true,
  },
  {
    id: 'dest-dragon-fruit-depot',
    slug: 'dragon-fruit-depot',
    categorySlug: 'farm-tourism',
    name: {
      en: 'Dragon Fruit Depot',
      fil: 'Bulacan Dragon Fruit Depot',
    },
    tagline: {
      en: 'Over 100 rare hybrid, variegated, and local dragon fruit cultivars in one farm',
      fil: 'Tahanan ng mahigit 100 uri ng hybrid, variegated, at lokal na dragon fruit',
    },
    brochureDescription: {
      en: 'Home to over 100 varieties of hybrid, variegated, and local dragon fruits, this farm offers fruit-picking experiences and opportunities to learn about dragon fruit cultivation.',
      fil: 'Tahanan ng mahigit 100 uri ng hybrid, variegated, at lokal na dragon fruit, nag-aalok ang sakahang ito ng karanasan sa pamimitas ng prutas at pagkatuto sa wastong pagtatanim ng dragon fruit.',
    },
    visitorNotes: {
      en: 'Known across the province as the Bulacan Dragon Fruit Depot in Barangay Pulong Yantok, this specialty farm showcases a remarkable living collection of sweet, rare, and collector-grade dragon fruit varieties alongside guided cultivation demos.',
      fil: 'Kilala sa buong lalawigan bilang Bulacan Dragon Fruit Depot sa Barangay Pulong Yantok, tampok dito ang pambihirang koleksyon ng matatamis at bihirang uri ng dragon fruit.',
    },
    barangay: 'Brgy. Pulong Yantok',
    addressLabel: {
      en: 'Talbak Rd, Purok 4, Brgy. Pulong Yantok, Angat, Bulacan',
      fil: 'Talbak Rd, Purok 4, Brgy. Pulong Yantok, Angat, Bulacan',
    },
    coordinates: { lat: 14.891838, lng: 121.018589 },
    googleMapsQuery: 'Bulacan Dragon Fruit Depot Pulong Yantok Angat Bulacan',
    bestTimeToVisit: {
      en: 'Peak fruiting season (June–November) for fruit-picking; year-round for cuttings & farm learning',
      fil: 'Panahon ng pamumunga (Hunyo–Nobyembre) para sa pamimitas; buong taon para sa pagkatuto',
    },
    highlights: [
      {
        en: 'Living collection of 100+ hybrid, variegated, and local dragon fruit varieties',
        fil: 'Mahigit 100 uri ng hybrid, variegated, at lokal na dragon fruit',
      },
      {
        en: 'Seasonal hands-on fruit picking and propagation tips direct from local growers',
        fil: 'Pana-panahong pamimitas ng sariwang prutas at gabay sa pagtatanim',
      },
    ],
    heroImage: '/images/destinations/dragon-fruit-depot.jpg',
    gallery: [
      {
        id: 'media-dragon-1',
        url: '/images/destinations/dragon-fruit-depot.jpg',
        caption: {
          en: 'Rows of thriving dragon fruit trellises at Bulacan Dragon Fruit Depot',
          fil: 'Mga hanay ng tanim na dragon fruit sa Bulacan Dragon Fruit Depot',
        },
        alt: {
          en: 'Bulacan Dragon Fruit Depot emblem framed by green dragon fruit cactus rows',
          fil: 'Bulacan Dragon Fruit Depot sa Angat, Bulacan',
        },
        isPrimary: true,
      },
    ],
    featured: true,
  },

  // =========================================================================
  // 4. LEISURE & RECREATIONAL TOURISM (2 entries)
  // =========================================================================
  {
    id: 'dest-municipal-park',
    slug: 'angat-municipal-park',
    categorySlug: 'leisure-recreational',
    name: {
      en: 'Angat Municipal Park',
      fil: 'Liwasang Bayan ng Angat (Angat Municipal Park)',
    },
    tagline: {
      en: 'Modern civic plaza and community gathering heart in Barangay San Roque',
      fil: 'Makabagong liwasang-bayan at sentro ng pagtitipon ng komunidad sa San Roque',
    },
    brochureDescription: {
      en: 'A public recreational space providing a welcoming environment for relaxation, outdoor leisure, and community gatherings.',
      fil: 'Isang pampublikong espasyong panlibangan na nagbibigay ng maaliwalas at bukas na kapaligiran para sa pamamahinga, ehersisyo, at pagtitipon ng komunidad.',
    },
    visitorNotes: {
      en: 'Framing Angat’s striking modern Municipal Government complex in Barangay San Roque—adorned with warm golden architectural panels inspired by traditional Filipino weaving—the park invites families, joggers, and visitors to stroll manicured lawns and evening promenades.',
      fil: 'Nakaharap sa makabagong Gusaling Pamahalaan ng Angat sa Barangay San Roque na may disenyong hango sa habing Pilipino, paborito itong pasyalan ng mga pamilya tuwing hapon at gabi.',
    },
    barangay: 'Brgy. San Roque',
    addressLabel: {
      en: 'Municipal Hall Compound, Brgy. San Roque, Angat, Bulacan',
      fil: 'Municipal Hall Compound, Brgy. San Roque, Angat, Bulacan',
    },
    coordinates: { lat: 14.930889, lng: 121.026901 },
    googleMapsQuery: 'Angat Municipal Hall San Roque Angat Bulacan',
    bestTimeToVisit: {
      en: 'Late afternoon through evening (4:30–8:30 PM) when breezes cool the plaza',
      fil: 'Bandang hapon hanggang gabi (4:30–8:30 NG) kapag presko ang simoy ng hangin',
    },
    highlights: [
      {
        en: 'Iconic modern Angat Municipal Hall backdrop with traditional woven facade motifs',
        fil: 'Magandang tanawin ng bagong Munisipyo ng Angat na may disenyong habi',
      },
      {
        en: 'Open landscaped lawns, pedestrian walkways, and regular civic festivities',
        fil: 'Malawak na damuhan, lakaran, at lugar para sa mga pambayang pagdiriwang',
      },
    ],
    heroImage: '/images/destinations/angat-municipal-park.jpg',
    gallery: [
      {
        id: 'media-park-1',
        url: '/images/destinations/angat-municipal-park.jpg',
        caption: {
          en: 'Angat Municipal Park and modern Municipal Government Hall in Barangay San Roque',
          fil: 'Liwasang Bayan at makabagong Munisipyo ng Angat sa Barangay San Roque',
        },
        alt: {
          en: 'Angat Municipal Park lawn and modern yellow-and-glass municipal building',
          fil: 'Angat Municipal Park sa Barangay San Roque',
        },
        isPrimary: true,
      },
    ],
    featured: true,
  },
  {
    id: 'dest-resorts-collection',
    slug: 'resorts-and-recreational-facilities',
    categorySlug: 'leisure-recreational',
    name: {
      en: 'Resorts and Recreational Facilities in Angat',
      fil: 'Mga Resort at Pasilidad Panlibangan sa Angat',
    },
    tagline: {
      en: 'Tropical cabanas, private villa pools, and sun-drenched family getaways',
      fil: 'Mga tropikal na kubo, pribadong pool, at masayang bakasyunan ng pamilya',
    },
    brochureDescription: {
      en: 'Angat offers a variety of resorts and recreational facilities where families and visitors can enjoy relaxation, leisure activities, and memorable experiences.',
      fil: 'Nag-aalok ang Angat ng iba’t ibang resort at pasilidad panlibangan kung saan maaaring magpahinga, maglibang, at bumuo ng masasayang alaala ang mga pamilya at bisita.',
    },
    visitorNotes: {
      en: 'Tucked across Angat’s peaceful barangays are inviting private villas, lagoon-style pools, night-swimming retreats, and open-air pavilions—making Angat a favorite weekend staycation choice in eastern Bulacan.',
      fil: 'Matatagpuan sa iba’t ibang payapang barangay ng Angat ang magagandang resort, lagoon pool, night-swimming venue, at villa na patok sa pampamilyang staycation.',
    },
    barangay: 'Brgy. San Roque',
    addressLabel: {
      en: 'Featured Resort Escapes across San Roque, Marungko & Surrounding Barangays, Angat, Bulacan',
      fil: 'Mga Tampok na Resort sa San Roque, Marungko at Iba’t Ibang Barangay ng Angat, Bulacan',
    },
    coordinates: { lat: 14.93614, lng: 121.001987 },
    googleMapsQuery: 'Resorts in Angat Bulacan',
    bestTimeToVisit: {
      en: 'Year-round for weekend staycations; book ahead during summer (March–May) and holidays',
      fil: 'Buong taon; mainam na magpa-reserba nang maaga tuwing tag-init (Marso–Mayo) at pista opisyal',
    },
    highlights: [
      {
        en: 'Lagoon-style pools with thatched tropical cabanas and wooden sun decks',
        fil: 'Mga pool na napapaligiran ng tropikal na kubo at kahoy na pahingahan',
      },
      {
        en: 'Serene private villas and shaded kiddie waterfall pools for multi-generational outings',
        fil: 'Tahimik na pribadong villa at mga pool na may talon na ligtas para sa mga bata',
      },
      {
        en: 'Ambient evening pool lighting for relaxing night-swimming celebrations',
        fil: 'Magandang ilaw sa gabi para sa masayang night swimming at okasyon',
      },
    ],
    heroImage: '/images/destinations/resort-tropical-cabanas.jpg',
    gallery: [
      {
        id: 'media-resort-1',
        url: '/images/destinations/resort-tropical-cabanas.jpg',
        caption: {
          en: 'Tropical thatched cabanas and curved lagoon pool getaway in Angat',
          fil: 'Tropikal na mga kubo at lagoon pool sa Angat',
        },
        alt: {
          en: 'Tropical resort cabanas and curved lagoon swimming pool in Angat',
          fil: 'Tropikal na resort sa Angat, Bulacan',
        },
        isPrimary: true,
      },
      {
        id: 'media-resort-2',
        url: '/images/destinations/resort-lakehouse-villa.jpg',
        caption: {
          en: 'Countryside architectural villa mirrored across a tranquil lap pool',
          fil: 'Maaliwalas na pribadong villa na nakaharap sa tahimik na pool',
        },
        alt: {
          en: 'Modern white countryside villa reflected in swimming pool in Angat',
          fil: 'Pribadong villa resort sa Angat, Bulacan',
        },
      },
      {
        id: 'media-resort-3',
        url: '/images/destinations/resort-waterfall-pools.jpg',
        caption: {
          en: 'Family-friendly tiered pools with rock waterfalls and sun-sail canopies',
          fil: 'Pampamilyang pool na may talon at lilim',
        },
        alt: {
          en: 'Shaded resort pools with stone waterfall features in Angat',
          fil: 'Pool na may talon sa Angat, Bulacan',
        },
      },
      {
        id: 'media-resort-4',
        url: '/images/destinations/resort-evening-pool.jpg',
        caption: {
          en: 'Illuminated evening pool retreat ideal for intimate family celebrations',
          fil: 'Maliwanag at payapang pool para sa panggabing pagtitipon',
        },
        alt: {
          en: 'Nighttime lit blue swimming pool and lounge chairs in Angat',
          fil: 'Night swimming resort sa Angat, Bulacan',
        },
      },
    ],
    spotlights: [
      {
        id: 'spot-resort-cabanas',
        name: 'Tropical Cabana & Lagoon Retreats',
        subtitle: {
          en: 'Resort-style villas & island-inspired pools',
          fil: 'Mga kubong tropikal at lagoon pool',
        },
        locationNote: {
          en: 'Day-tour & overnight family bookings in Angat',
          fil: 'Pang-araw at magdamag na pahingahan ng pamilya',
        },
        imageUrl: '/images/destinations/resort-tropical-cabanas.jpg',
        googleMapsQuery: 'Resort Cabanas Angat Bulacan',
      },
      {
        id: 'spot-resort-villa',
        name: 'Private Estate & Garden Villas',
        subtitle: {
          en: 'Exclusive nature-framed event & staycation venues',
          fil: 'Eksklusibong villa na napapaligiran ng halaman',
        },
        locationNote: {
          en: 'Ideal for family reunions & milestone retreats',
          fil: 'Akma para sa reunion at pribadong okasyon',
        },
        imageUrl: '/images/destinations/resort-lakehouse-villa.jpg',
        googleMapsQuery: 'Private Villa Resort Angat Bulacan',
      },
      {
        id: 'spot-resort-waterfalls',
        name: 'Shaded Family & Kiddie Pool Resorts',
        subtitle: {
          en: 'Sun-sail shaded pools & cascading rock waterfalls',
          fil: 'May lilim na pool at maliliit na talon para sa bata',
        },
        locationNote: {
          en: 'Comfortable all-day summer swimming',
          fil: 'Preskong paliguan kahit tanghaling-tapat',
        },
        imageUrl: '/images/destinations/resort-waterfall-pools.jpg',
        googleMapsQuery: 'Family Swimming Pool Resort Angat Bulacan',
      },
      {
        id: 'spot-resort-evening',
        name: 'Evening & Night-Swimming Venues',
        subtitle: {
          en: 'Warmly lit poolside lounges & private pavilions',
          fil: 'Maliwanag na poolside lounge sa gabi',
        },
        locationNote: {
          en: 'Popular for evening birthdays & barkada getaways',
          fil: 'Patok sa panggabing salu-salo ng pamilya at barkada',
        },
        imageUrl: '/images/destinations/resort-evening-pool.jpg',
        googleMapsQuery: 'Private Pool Angat Bulacan',
      },
    ],
  },

  // =========================================================================
  // 5. FOOD & GASTRONOMY TOURISM (1 entry + 4 named brochure spotlights)
  // =========================================================================
  {
    id: 'dest-restaurants-cafes',
    slug: 'restaurants-and-cafes-in-angat',
    categorySlug: 'food-gastronomy',
    name: {
      en: 'Restaurants and Cafés in Angat',
      fil: 'Mga Restawran at Kapihan sa Angat',
    },
    tagline: {
      en: 'From botanical garden cafés and contemporary roasteries to highland biker grills',
      fil: 'Mula sa harding kapihan at modernong roastery hanggang sa kainan sa Pugpog',
    },
    brochureDescription: {
      en: 'Angat offers diverse dining experiences, from traditional Filipino cuisine to contemporary cafés, showcasing local flavors, culinary creativity, and warm hospitality.',
      fil: 'Nag-aalok ang Angat ng iba’t ibang karanasan sa pagkain, mula sa tradisyunal na lutong Pilipino hanggang sa makabagong kapihan, na nagpapamalas ng lokal na lasa, pagkamalikhain, at mainit na pagtanggap.',
    },
    visitorNotes: {
      en: 'Whether you are craving specialty coffee in a glowing glasshouse café, dining surrounded by lush tropical blooms overlooking the river in Marungko, refueling after a highland ride in Pugpog, or sharing classic Filipino platters with family, Angat’s culinary scene delivers memorable meals.',
      fil: 'Naghahanap ka man ng masarap na kape sa modernong kapihan, pagkain sa gitna ng malagong hardin sa Marungko, masaganang ihaw-ihaw sa Pugpog matapos magbisikleta, o pampamilyang salu-salo, siguradong mabubusog ka sa Angat.',
    },
    barangay: 'Brgy. Sta. Cruz',
    addressLabel: {
      en: 'Culinary Hubs across Sta. Cruz (Sitio Pugpog), Marungko & San Roque, Angat',
      fil: 'Mga Tampok na Kainan sa Sta. Cruz (Sitio Pugpog), Marungko at San Roque, Angat',
    },
    coordinates: { lat: 14.94344, lng: 121.01694 },
    googleMapsQuery: 'Pongs Garden Cafe Marungko Angat Bulacan',
    bestTimeToVisit: {
      en: 'Morning coffee rides (6:30–10:00 AM) or golden-hour & evening dining (4:30–9:00 PM)',
      fil: 'Kape sa umaga (6:30–10:00 NU) o hapunan sa hapon at gabi (4:30–9:00 NG)',
    },
    highlights: [
      {
        en: 'Contemporary specialty coffeehouses with warm architectural lighting',
        fil: 'Makabagong kapihan na may maaliwalas na disenyo at ilaw',
      },
      {
        en: 'Lush garden dining along Marungko Road overlooking the Angat River',
        fil: 'Kainan sa gitna ng luntiang hardin sa Marungko na tanaw ang Ilog Angat',
      },
      {
        en: 'Iconic Pugpog biker & road-tripper grill hubs and family Filipino restaurants',
        fil: 'Kilalang kainan ng mga siklista sa Pugpog at mga pampamilyang restawran',
      },
    ],
    heroImage: '/images/destinations/river-and-roast-cafe.jpg',
    gallery: [
      {
        id: 'media-food-1',
        url: '/images/destinations/river-and-roast-cafe.jpg',
        caption: {
          en: 'River & Roast Cafe — Contemporary two-story glasshouse café in Angat',
          fil: 'River & Roast Cafe — Makabagong dalawang-palapag na kapihan sa Angat',
        },
        alt: {
          en: 'River and Roast Cafe illuminated exterior at dusk in Angat, Bulacan',
          fil: 'River and Roast Cafe sa Angat, Bulacan',
        },
        isPrimary: true,
      },
      {
        id: 'media-food-2',
        url: '/images/destinations/pongs-garden-cafe.jpg',
        caption: {
          en: 'Pong’s Garden Café — Nature & Blooms botanical dining along Marungko Road',
          fil: 'Pong’s Garden Café — Kainan sa gitna ng mga halaman at bulaklak sa Marungko',
        },
        alt: {
          en: 'Pongs Garden Cafe Nature and Blooms rustic wooden sign surrounded by plants',
          fil: 'Pongs Garden Cafe sa Marungko, Angat',
        },
      },
      {
        id: 'media-food-3',
        url: '/images/destinations/pugpog-bikers-bar-and-grill.jpg',
        caption: {
          en: 'Pugpog Bikers Bar & Grill — Favorite highland stopover for cyclists & motorists',
          fil: 'Pugpog Bikers Bar & Grill — Paboritong hintuan ng mga siklista at bumibiyahe',
        },
        alt: {
          en: 'Pugpog Bikers Bar and Grill marquee signage in Angat, Bulacan',
          fil: 'Pugpog Bikers Bar and Grill sa Angat, Bulacan',
        },
      },
      {
        id: 'media-food-4',
        url: '/images/destinations/portillo-angat.jpg',
        caption: {
          en: 'Portillo Angat — Modern family dining venue in Angat, Bulacan',
          fil: 'Portillo Angat — Makabagong pampamilyang kainan sa Angat, Bulacan',
        },
        alt: {
          en: 'Portillo Angat modern restaurant facade in Angat, Bulacan',
          fil: 'Portillo Angat restawran sa Angat, Bulacan',
        },
      },
    ],
    spotlights: [
      {
        id: 'spot-river-roast',
        name: 'River & Roast Cafe',
        subtitle: {
          en: 'Contemporary specialty coffee & twilight lounge',
          fil: 'Makabagong kapihan at panggabing tambayan',
        },
        locationNote: {
          en: 'Highland / River corridor, Angat, Bulacan',
          fil: 'Angat, Bulacan',
        },
        imageUrl: '/images/destinations/river-and-roast-cafe.jpg',
        googleMapsQuery: 'River and Roast Cafe Angat Bulacan',
      },
      {
        id: 'spot-pugpog-grill',
        name: 'Pugpog Bikers Bar & Grill',
        subtitle: {
          en: 'Hearty grilled favorites & highland rider stopover',
          fil: 'Masasarap na inihaw at paboritong hintuan sa Pugpog',
        },
        locationNote: {
          en: 'Gen. Alejo G. Santos Hwy, Pugpog, Angat',
          fil: 'Gen. Alejo G. Santos Hwy, Pugpog, Angat',
        },
        imageUrl: '/images/destinations/pugpog-bikers-bar-and-grill.jpg',
        googleMapsQuery: 'Pugpog Bikers Highlands Angat Bulacan',
      },
      {
        id: 'spot-portillo',
        name: 'Portillo Angat',
        subtitle: {
          en: 'Modern Filipino & celebratory family dining',
          fil: 'Makabagong kainang pampamilya sa Angat',
        },
        locationNote: {
          en: 'Angat, Bulacan',
          fil: 'Angat, Bulacan',
        },
        imageUrl: '/images/destinations/portillo-angat.jpg',
        googleMapsQuery: 'Portillo Angat Bulacan',
      },
      {
        id: 'spot-pongs-garden',
        name: 'Pong’s Garden Café',
        subtitle: {
          en: 'Nature & Blooms garden café overlooking Angat River',
          fil: 'Harding kapihan sa Marungko na tanaw ang Ilog Angat',
        },
        locationNote: {
          en: 'Marungko Road, Brgy. Marungko, Angat',
          fil: 'Marungko Road, Brgy. Marungko, Angat',
        },
        imageUrl: '/images/destinations/pongs-garden-cafe.jpg',
        googleMapsQuery: 'Pongs Garden Cafe Marungko Angat Bulacan',
      },
    ],
    featured: true,
  },
];
