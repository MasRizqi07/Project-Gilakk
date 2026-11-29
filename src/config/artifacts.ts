export interface Artifact {
  rank: string;
  name: string;
  chinese: string;
  desc: string;
  lore: string;
  stat: string;
}

export const ARTIFACTS: readonly Artifact[] = [
  {
    rank: 'RANK 6 // TIME PATH',
    name: 'Spring Autumn Cicada',
    chinese: '春秋蝉',
    desc: 'Sacrifices everything to ride the torrent of the River of Time, reversing destiny and rebirth.',
    lore: 'The cornerstone Gu of Fang Yuan’s resurrection. By sacrificing all worldly cultivation, the user enters the chaotic currents of the River of Time to return to a pivotal memory before death.',
    stat: 'CHANCE: 10% // RISK: FATAL',
  },
  {
    rank: 'RANK 9 // SOVEREIGN',
    name: 'Sovereign Immortal Fetus',
    chinese: '至尊仙胎蛊',
    desc: 'Defies heaven by fusing all conflicting dao marks, eliminating aperture conflict entirely.',
    lore: 'Forged over a hundred thousand years by Spectral Soul Demon Venerable. Possesses a body free from all conflicting dao marks, allowing the mastery of every path simultaneously.',
    stat: 'CONFLICT: 0% // TIER: APEX',
  },
  {
    rank: 'RANK 6 // SPACE PATH',
    name: 'Fixed Immortal Travel',
    chinese: '定仙游',
    desc: 'Traverse across the five regions in an instant by envisioning the target coordinate in mind.',
    lore: 'Requires moonlight and refined wine. A solitary Gu that ignores regional walls, transporting the immortal across millions of li so long as the destination remains vivid in memory.',
    stat: 'RANGE: OMNIPRESENT',
  },
  {
    rank: 'RANK 8 // RULE PATH',
    name: 'Attitude Gu',
    chinese: '态度蛊',
    desc: 'The ultimate mask of deceit. Conceals intention and malice behind an impregnable facade.',
    lore: 'Legendary Gu recorded in the Ancestor Ren Zu legends. Attitude is the heart’s mask; with it, no immortal or venerable can pierce the authenticity of one’s emotional expression.',
    stat: 'DECEPTION: 100%',
  },
] as const;
