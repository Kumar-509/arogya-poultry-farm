// Keep older catalog and editorial records readable with the current product name.
export function cleanDisplayText(value) {
  if (typeof value !== 'string') return value;
  return value.replace(/\bdesi\b[ \t]*/gi, '').replace(/^[ \t]+/, '');
}
