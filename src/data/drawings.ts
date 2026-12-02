// Line drawings of vehicles («Чертёж», D-37/38), source design/drawings/build.py, copied to src/assets/drawings/.
// Price-table minis: one scale for every row (0.12 px per SVG unit at 1:100) so sizes stay comparable.
const files = import.meta.glob('../assets/drawings/*.svg', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

const K = 0.12;

export function mini(name: string): string {
  const raw = files[`../assets/drawings/${name}.svg`];
  if (!raw) throw new Error(`No drawing ${name}`);
  const vb = raw.match(/viewBox="([^"]+)"/)![1].split(/\s+/).map(Number);
  const h = Math.round(vb[3] * K);
  return raw
    .replace(/\s*<title>.*?<\/title>/, '')
    .replace(/<svg[^>]*>/, `<svg viewBox="${vb.join(' ')}" style="height:${h}px" aria-hidden="true" focusable="false">`);
}

// Full drawing for a specs block: keeps <title> for screen readers, scales to the container width.
export function drawing(name: string): string {
  const raw = files[`../assets/drawings/${name}.svg`];
  if (!raw) throw new Error(`No drawing ${name}`);
  return raw.replace(/<svg([^>]*)>/, '<svg$1 style="width:100%;height:auto" focusable="false">');
}
