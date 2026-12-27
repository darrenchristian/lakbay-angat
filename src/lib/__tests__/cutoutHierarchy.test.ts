import { describe, expect, it } from 'vitest';
import { municipalOfficials } from '@/config/officialsConfig';
import {
  buildFloatingPyramid,
  buildLeadershipShowcaseRows,
  resolveCutoutHierarchyTier,
  sortCutoutsByHierarchy,
} from '@/lib/cutoutHierarchy';
import type { OfficialRecord } from '@/types/tourism';

function makePerson(partial: Partial<OfficialRecord> & { id: string; name: string }): OfficialRecord {
  return {
    roleTitle: { en: '', fil: '' },
    officeBadge: { en: '', fil: '' },
    welcomeQuote: { en: '', fil: '' },
    cutoutImageUrl: '/images/officials/tourism-officer-cutout.png',
    showInFloatingCorner: true,
    ...partial,
  };
}

describe('cutoutHierarchy — Centered Mayor & V-Formation Floating Pyramid', () => {
  it('resolves exact tiers for default officials and legacy records without hierarchyTier', () => {
    const mayor = makePerson({ id: 'mayor', name: 'Hon. Mayor', isMayorFeatured: true });
    const officer = makePerson({ id: 'tourism-officer', name: 'Tourism Officer' });
    const councilor = makePerson({ id: 'tourism-councilor', name: 'SB Councilor' });
    const staff = makePerson({ id: 'staff-1', name: 'Tourism Staff', group: 'tourism-staff' });
    const partner = makePerson({ id: 'cso-1', name: 'CSO Partner', group: 'cso-partners' });

    expect(resolveCutoutHierarchyTier(mayor)).toBe('mayor');
    expect(resolveCutoutHierarchyTier(officer)).toBe('tourism-officer');
    expect(resolveCutoutHierarchyTier(councilor)).toBe('councilor');
    expect(resolveCutoutHierarchyTier(staff)).toBe('staff-partner');
    expect(resolveCutoutHierarchyTier(partner)).toBe('staff-partner');
  });

  it('sorts any shuffled list strictly as Mayor > Tourism Officer > Councilor > Staff & Partners', () => {
    const shuffled = [
      makePerson({ id: 's1', name: 'Staff A', group: 'tourism-staff' }),
      makePerson({ id: 'c1', name: 'Councilor', hierarchyTier: 'councilor' }),
      makePerson({ id: 'p1', name: 'Partner B', group: 'cso-partners' }),
      makePerson({ id: 'o1', name: 'Tourism Officer', hierarchyTier: 'tourism-officer' }),
      makePerson({ id: 'm1', name: 'Mayor', hierarchyTier: 'mayor', isMayorFeatured: true }),
    ];
    expect(sortCutoutsByHierarchy(shuffled).map((p) => p.id)).toEqual([
      'm1',
      'o1',
      'c1',
      's1',
      'p1',
    ]);
  });

  it('centers the Municipal Mayor on Row 1 and places Staff & Partners on Row 2', () => {
    const staff = makePerson({ id: 'staff-1', name: 'Paulyn', group: 'tourism-staff' });
    const { leadershipRow, teamRow } = buildLeadershipShowcaseRows([
      staff,
      ...municipalOfficials,
    ]);

    expect(leadershipRow.map((p) => p.id)).toEqual([
      'tourism-officer',
      'mayor',
      'tourism-councilor',
    ]);
    expect(teamRow.map((p) => p.id)).toEqual(['staff-1']);
  });

  it('arranges floating cutouts in a visible V-formation pyramid with strict z-index hierarchy', () => {
    const staff1 = makePerson({ id: 'staff-1', name: 'Staff 1', group: 'tourism-staff' });
    const staff2 = makePerson({ id: 'staff-2', name: 'Staff 2', group: 'cso-partners' });

    const singleStaffPyramid = buildFloatingPyramid([...municipalOfficials, staff1]);
    expect(singleStaffPyramid.map((x) => x.official.id)).toEqual([
      'tourism-officer',
      'mayor',
      'tourism-councilor',
      'staff-1',
    ]);
    expect(singleStaffPyramid.map((x) => x.baseZIndex)).toEqual([30, 40, 20, 10]);

    const twoStaffPyramid = buildFloatingPyramid([...municipalOfficials, staff1, staff2]);
    expect(twoStaffPyramid.map((x) => x.official.id)).toEqual([
      'staff-2',
      'tourism-officer',
      'mayor',
      'tourism-councilor',
      'staff-1',
    ]);
    expect(twoStaffPyramid.map((x) => x.baseZIndex)).toEqual([10, 30, 40, 20, 10]);
    expect(twoStaffPyramid.filter((x) => x.mobileVisible)).toHaveLength(5);

    const staff3 = makePerson({ id: 'staff-3', name: 'Staff 3', group: 'tourism-staff' });
    const staff4 = makePerson({ id: 'staff-4', name: 'Staff 4', group: 'cso-partners' });
    const sevenPersonPyramid = buildFloatingPyramid([
      ...municipalOfficials,
      staff1,
      staff2,
      staff3,
      staff4,
    ]);
    expect(sevenPersonPyramid).toHaveLength(7);
    expect(sevenPersonPyramid.filter((x) => x.mobileVisible)).toHaveLength(5);
    expect(
      sevenPersonPyramid.filter((x) => !x.mobileVisible).map((x) => x.official.id)
    ).toEqual(['staff-4', 'staff-3']);
  });
});
