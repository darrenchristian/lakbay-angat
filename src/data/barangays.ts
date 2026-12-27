/**
 * Canonical PSA list of all 16 official Barangays of the Municipality of Angat, Bulacan.
 * Note: There is NO "Barangay Poblacion" in Angat — the historic town center spans
 * Brgy. Sto. Cristo, Brgy. San Roque, and Brgy. Sta. Cruz.
 */
export const ANGAT_BARANGAYS = [
  'Brgy. Banaban',
  'Brgy. Baybay',
  'Brgy. Binagbag',
  'Brgy. Donacion',
  'Brgy. Encanto',
  'Brgy. Laog',
  'Brgy. Marungko',
  'Brgy. Niugan',
  'Brgy. Paltok',
  'Brgy. Pulong Yantok',
  'Brgy. San Roque',
  'Brgy. Sta. Cruz',
  'Brgy. Sta. Lucia',
  'Brgy. Sto. Cristo',
  'Brgy. Sulucan',
  'Brgy. Taboc',
] as const;

export type AngatBarangay = (typeof ANGAT_BARANGAYS)[number];

export function isOfficialAngatBarangay(value: string): value is AngatBarangay {
  return (ANGAT_BARANGAYS as readonly string[]).includes(value);
}
