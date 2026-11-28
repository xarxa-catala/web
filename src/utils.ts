
export function removeNumericPrefix(str: string): string {
  return str.replace(/^\d+\s*[-–—]?\s*/, '');
}