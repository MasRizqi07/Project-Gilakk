import { describe, expect, it } from 'vitest';
import { ARTIFACTS, filterArtifactsByPath } from './artifacts';

describe('filterArtifactsByPath', () => {
  it('returns all relics when path is all', () => {
    expect(filterArtifactsByPath(ARTIFACTS, 'all')).toHaveLength(4);
  });

  it('filters relics accurately by cultivation path', () => {
    const timeRelics = filterArtifactsByPath(ARTIFACTS, 'time');
    expect(timeRelics).toHaveLength(1);
    expect(timeRelics[0].id).toBe('spring-autumn-cicada');

    const sovereignRelics = filterArtifactsByPath(ARTIFACTS, 'sovereign');
    expect(sovereignRelics).toHaveLength(1);
    expect(sovereignRelics[0].featured).toBe(true);
  });
});
