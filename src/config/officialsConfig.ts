import type { CutoutGroup, CutoutHierarchyTier, LocalizedText } from '@/types/tourism';

export interface MunicipalOfficial {
  id: string;
  name: string;
  roleTitle: LocalizedText;
  officeBadge: LocalizedText;
  welcomeQuote: LocalizedText;
  cutoutImageUrl: string;
  dropInFileName?: string;
  group?: CutoutGroup;
  hierarchyTier?: CutoutHierarchyTier;
  showInFloatingCorner?: boolean;
  isMayorFeatured?: boolean;
  isPlaceholder?: boolean;
}

export const municipalOfficials: MunicipalOfficial[] = [
  {
    id: 'tourism-officer',
    name: 'Municipal Tourism Officer',
    roleTitle: {
      en: 'Municipal Tourism Officer',
      fil: 'Pinuno ng Tanggapan ng Turismo',
    },
    officeBadge: {
      en: 'Tourism, Culture & Arts',
      fil: 'Turismo, Kultura at Sining',
    },
    welcomeQuote: {
      en: 'Every barangay in Angat holds a living story—from our TESDA farms and river cafés to centuries-old parishes waiting to welcome your family.',
      fil: 'Bawat barangay sa Angat ay may buhay na kuwento—mula sa aming mga sakahan at kapihan hanggang sa mga makasaysayang simbahang handang sumalubong sa inyo.',
    },
    cutoutImageUrl: '/images/officials/tourism-officer-cutout.png',
    dropInFileName: 'tourism-officer-cutout.png',
    group: 'officials',
    hierarchyTier: 'tourism-officer',
    showInFloatingCorner: true,
    isPlaceholder: true,
  },
  {
    id: 'mayor',
    name: 'Hon. Municipal Mayor',
    roleTitle: {
      en: 'Municipal Mayor of Angat',
      fil: 'Punong Bayan ng Angat, Bulacan',
    },
    officeBadge: {
      en: 'Office of the Municipal Mayor',
      fil: 'Tanggapan ng Punong Bayan',
    },
    welcomeQuote: {
      en: 'Mabuhay at maligayang pagdating sa Bayan ng Angat! Through Patuloy ang Asenso at Reporma, we proudly open our heritage, highlands, and warm Angateño hospitality to the world.',
      fil: 'Mabuhay at maligayang pagdating sa Bayan ng Angat! Sa ilalim ng Patuloy ang Asenso at Reporma, buong pagmamalaki naming binubuksan ang aming pamana, kalikasan, at kultura sa lahat.',
    },
    cutoutImageUrl: '/images/officials/mayor-cutout.png',
    dropInFileName: 'mayor-cutout.png',
    group: 'officials',
    hierarchyTier: 'mayor',
    showInFloatingCorner: true,
    isMayorFeatured: true,
    isPlaceholder: true,
  },
  {
    id: 'tourism-councilor',
    name: 'Hon. SB Councilor for Tourism',
    roleTitle: {
      en: 'Sangguniang Bayan Member · Committee on Tourism',
      fil: 'Konsehal ng Bayan · Komite sa Turismo',
    },
    officeBadge: {
      en: 'Sangguniang Bayan · Tourism',
      fil: 'Sangguniang Bayan · Turismo',
    },
    welcomeQuote: {
      en: 'Together with our local farmers, artisans, parishes, and entrepreneurs, we champion sustainable tourism that uplifts every Angateño community.',
      fil: 'Katuwang ang ating mga magsasaka, parokya, at lokal na negosyante, isinusulong natin ang turismong nagpapasigla sa kabuhayan ng bawat Angateño.',
    },
    cutoutImageUrl: '/images/officials/tourism-councilor-cutout.png',
    dropInFileName: 'tourism-councilor-cutout.png',
    group: 'officials',
    hierarchyTier: 'councilor',
    showInFloatingCorner: true,
    isPlaceholder: true,
  },
];
