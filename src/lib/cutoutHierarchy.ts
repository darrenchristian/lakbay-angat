import type { CutoutHierarchyTier, OfficialRecord } from '@/types/tourism';

export const CUTOUT_HIERARCHY_RANK: Record<CutoutHierarchyTier, number> = {
  mayor: 1,
  'tourism-officer': 2,
  councilor: 3,
  'staff-partner': 4,
};

export const CUTOUT_HIERARCHY_OPTIONS: {
  value: CutoutHierarchyTier;
  label: string;
  helper: string;
}[] = [
  {
    value: 'mayor',
    label: '1 · Municipal Mayor (Front Center)',
    helper: 'Always centered in front and tallest.',
  },
  {
    value: 'tourism-officer',
    label: '2 · Tourism Officer (Front Left)',
    helper: 'Front row left, ahead of Councilor & Staff.',
  },
  {
    value: 'councilor',
    label: '3 · Councilor (Front Right)',
    helper: 'Front row right, always ahead of Staff & Partners.',
  },
  {
    value: 'staff-partner',
    label: '4 · Staff & Partners (Always Back Row)',
    helper: 'Tucked cleanly behind the outer shoulders of the officials.',
  },
];

/**
 * Determine a cutout's hierarchy tier using explicit `hierarchyTier` when saved,
 * or safely inferring it from existing fields so legacy records keep exact order:
 * Municipal Mayor > Tourism Officer > Councilor > Staff & Partners.
 */
export function resolveCutoutHierarchyTier(official: OfficialRecord): CutoutHierarchyTier {
  if (official.hierarchyTier && official.hierarchyTier in CUTOUT_HIERARCHY_RANK) {
    return official.hierarchyTier;
  }
  if (official.isMayorFeatured || official.id === 'mayor') {
    return 'mayor';
  }
  const roleEn = official.roleTitle?.en?.toLowerCase() ?? '';
  const nameLower = official.name?.toLowerCase() ?? '';
  if (official.group === 'tourism-staff' || official.group === 'cso-partners') {
    return 'staff-partner';
  }
  if (roleEn.includes('mayor') || nameLower.includes('mayor')) {
    return 'mayor';
  }
  if (
    official.id === 'tourism-officer' ||
    roleEn.includes('tourism officer') ||
    nameLower.includes('tourism officer')
  ) {
    return 'tourism-officer';
  }
  if (
    official.id === 'tourism-councilor' ||
    roleEn.includes('councilor') ||
    roleEn.includes('sangguniang bayan') ||
    nameLower.includes('councilor')
  ) {
    return 'councilor';
  }
  return 'staff-partner';
}

/**
 * Stable sort so flat lists always follow:
 * Municipal Mayor > Tourism Officer > Councilor > Staff & Partners.
 */
export function sortCutoutsByHierarchy(officials: OfficialRecord[]): OfficialRecord[] {
  return officials
    .map((official, index) => ({
      official,
      rank: CUTOUT_HIERARCHY_RANK[resolveCutoutHierarchyTier(official)],
      index,
    }))
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .map((entry) => entry.official);
}

/**
 * Build the two balanced rows for the full Leadership Showcase section:
 * - Row 1 (`leadershipRow`): podium order [Tourism Officer(s), Mayor(s), Councilor(s)]
 *   so the Municipal Mayor stands dead-center on desktop.
 * - Row 2 (`teamRow`): Staff & Partners centered neatly below Row 1.
 */
export function buildLeadershipShowcaseRows(officials: OfficialRecord[]): {
  leadershipRow: OfficialRecord[];
  teamRow: OfficialRecord[];
} {
  const mayors: OfficialRecord[] = [];
  const officers: OfficialRecord[] = [];
  const councilors: OfficialRecord[] = [];
  const teamRow: OfficialRecord[] = [];

  for (const person of officials) {
    const tier = resolveCutoutHierarchyTier(person);
    if (tier === 'mayor') mayors.push(person);
    else if (tier === 'tourism-officer') officers.push(person);
    else if (tier === 'councilor') councilors.push(person);
    else teamRow.push(person);
  }

  return {
    leadershipRow: [...officers, ...mayors, ...councilors],
    teamRow,
  };
}

export interface PositionedFloatingCutout {
  official: OfficialRecord;
  tier: CutoutHierarchyTier;
  row: 'front' | 'back';
  baseZIndex: number;
  isCenter: boolean;
  /** True for front-row officials + first 2 outer-wing staff (keeps mobile corner <= 5 silhouettes). */
  mobileVisible: boolean;
}

/**
 * Build a visible classic V-formation pyramid for the floating corner cutout so
 * 1, 2, or more Staff & Partners are NEVER hidden dead-center behind the Mayor:
 * - Center front: Municipal Mayor (z-40, tallest)
 * - Front left:   Tourism Officer (z-30, medium-tall)
 * - Front right:  Councilor (z-20, medium)
 * - Outer wings:  Staff & Partners alternating right then left (z-10, 9, 8...)
 */
export function buildFloatingPyramid(pinned: OfficialRecord[]): PositionedFloatingCutout[] {
  const mayors: OfficialRecord[] = [];
  const officers: OfficialRecord[] = [];
  const councilors: OfficialRecord[] = [];
  const backStaff: OfficialRecord[] = [];

  for (const person of pinned) {
    const tier = resolveCutoutHierarchyTier(person);
    if (tier === 'mayor') mayors.push(person);
    else if (tier === 'tourism-officer') officers.push(person);
    else if (tier === 'councilor') councilors.push(person);
    else backStaff.push(person);
  }

  const leftWing: PositionedFloatingCutout[] = [];
  const rightWing: PositionedFloatingCutout[] = [];

  backStaff.forEach((official, idx) => {
    const entry: PositionedFloatingCutout = {
      official,
      tier: 'staff-partner',
      row: 'back',
      baseZIndex: Math.max(1, 10 - Math.floor(idx / 2)),
      isCenter: false,
      mobileVisible: idx < 2,
    };
    // 1st staff steps out behind right outer shoulder; 2nd behind left; alternating
    if (idx % 2 === 0) rightWing.push(entry);
    else leftWing.unshift(entry);
  });

  const centerFront: PositionedFloatingCutout[] = [
    ...officers.map((official) => ({
      official,
      tier: 'tourism-officer' as const,
      row: 'front' as const,
      baseZIndex: 30,
      isCenter: false,
      mobileVisible: true,
    })),
    ...mayors.map((official) => ({
      official,
      tier: 'mayor' as const,
      row: 'front' as const,
      baseZIndex: 40,
      isCenter: true,
      mobileVisible: true,
    })),
    ...councilors.map((official) => ({
      official,
      tier: 'councilor' as const,
      row: 'front' as const,
      baseZIndex: 20,
      isCenter: false,
      mobileVisible: true,
    })),
  ];

  return [...leftWing, ...centerFront, ...rightWing];
}
