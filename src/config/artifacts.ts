export type ArtifactPath = 'all' | 'sovereign' | 'time' | 'space' | 'rule';
export type RelicGeometryKind = 'cicada' | 'fetus' | 'travel' | 'attitude';

export interface Artifact {
  id: string;
  rank: string;
  path: Exclude<ArtifactPath, 'all'>;
  pathLabel: string;
  relicKind: RelicGeometryKind;
  featured?: boolean;
  name: string;
  chinese: string;
  desc: string;
  lore: string;
  stat: string;
}

export const ARTIFACT_FILTERS: readonly { id: ArtifactPath; label: string }[] = [
  { id: 'all', label: 'All Relics' },
  { id: 'sovereign', label: 'Sovereign' },
  { id: 'time', label: 'Time Path' },
  { id: 'space', label: 'Space Path' },
  { id: 'rule', label: 'Rule Path' },
] as const;

export const ARTIFACTS: readonly Artifact[] = [
  {
    id: 'sovereign-immortal-fetus',
    rank: 'RANK 9 // SOVEREIGN',
    path: 'sovereign',
    pathLabel: 'Sovereign Body',
    relicKind: 'fetus',
    featured: true,
    name: 'Sovereign Immortal Fetus',
    chinese: '至尊仙胎蛊',
    desc: 'Fuses all conflicting dao marks into a single immortal aperture, allowing simultaneous mastery across every path.',
    lore: 'Refined across a hundred thousand years by Spectral Soul Demon Venerable, this single-use Gu forms a body with non-conflicting dao marks. Fang Yuan seized it at Yi Tian Mountain and rebuilt his entire cultivation foundation around its boundless aperture.',
    stat: 'DAO CONFLICT: 0% // RANK 9 APEX',
  },
  {
    id: 'spring-autumn-cicada',
    rank: 'RANK 6 // TIME PATH',
    path: 'time',
    pathLabel: 'Time Path',
    relicKind: 'cicada',
    name: 'Spring Autumn Cicada',
    chinese: '春秋蝉',
    desc: 'Sacrifices the holder and carries a single will upstream through the River of Time toward an earlier turning point.',
    lore: 'The signature Gu behind Fang Yuan’s rebirth. Activating it detonates the immortal aperture to propel consciousness backward through chaotic temporal currents, trading every accumulated resource for one more throw of the dice.',
    stat: 'SUCCESS RATE: LOW // COST: FULL SACRIFICE',
  },
  {
    id: 'fixed-immortal-travel',
    rank: 'RANK 6 // SPACE PATH',
    path: 'space',
    pathLabel: 'Space Path',
    relicKind: 'travel',
    name: 'Fixed Immortal Travel',
    chinese: '定仙游',
    desc: 'Crosses the Five Regions in a single step whenever the user holds a clear memory of the destination.',
    lore: 'Refined from moonlight, rare wine, and jade light during the Three Kings Inheritance. It bypasses regional walls across millions of li, turning any remembered landmark into an immediate escape or ambush point.',
    stat: 'RANGE: FIVE REGIONS // MEMORY LOCKED',
  },
  {
    id: 'attitude-gu',
    rank: 'RANK 8 // RULE PATH',
    path: 'rule',
    pathLabel: 'Rule Path',
    relicKind: 'attitude',
    name: 'Attitude Gu',
    chinese: '态度蛊',
    desc: 'A mask of composure that hides intent and hostility behind a convincing emotional surface.',
    lore: 'Recorded in The Legends of Ren Zu as the mask worn by the heart. Consuming only mental energy rather than immortal essence, it lets a schemer deceive rival immortals without triggering investigative killer moves.',
    stat: 'CONSUMPTION: MENTAL ENERGY // RANK 8',
  },
] as const;

export function filterArtifactsByPath(
  artifacts: readonly Artifact[],
  path: ArtifactPath
): readonly Artifact[] {
  if (path === 'all') return artifacts;
  return artifacts.filter((artifact) => artifact.path === path);
}
