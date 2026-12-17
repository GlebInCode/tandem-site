// Line drawings of vehicles («Чертёж», D-37/38), source design/drawings/build.py, copied to src/assets/drawings/.
const files = import.meta.glob('../assets/drawings/*.svg', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

// Full drawing for a specs block: keeps <title> for screen readers, scales to the container width.
export function drawing(name: string): string {
  const raw = files[`../assets/drawings/${name}.svg`];
  if (!raw) throw new Error(`No drawing ${name}`);
  return raw.replace(/<svg([^>]*)>/, '<svg$1 style="width:100%;height:auto" focusable="false">');
}
