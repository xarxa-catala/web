
export function removeNumericPrefix(str: string): string {
  return str.replace(/^\d+\s*[-–—]?\s*/, '');
}

export function parseEpisodeName(name: string): EpisodeNameParts | null {
  
  const index = name.indexOf(".");

  const firstPart = index === -1 ? name : name.slice(0, index);
  const secondPart = index === -1 ? null : name.slice(index + 1)

  if (secondPart == null) {
    return {
      epNum: null,
      title: firstPart,
    };
  } else {
    return {
      epNum: Number(firstPart),
      title: secondPart,
    };
  }
}

export interface EpisodeNameParts {
  epNum: number | null,
  title: string,
}