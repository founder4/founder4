// Draws the header: entropy of a firmware image, measured with FirmLab's own code.
// node assets/header.mjs <firmlab folder> <fullimage.elf>
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [firmlab, elf] = process.argv.slice(2);
const { computeEntropyProfile } = await import(pathToFileURL(resolve(firmlab, 'packages/core/dist/index.js')));

// Keep only what ends up in flash: the loadable segments of the ELF, in address order.
const file = readFileSync(elf);
const segments = [];
for (let i = 0; i < file.readUInt16LE(0x2c); i++) {
  const p = file.readUInt32LE(0x1c) + i * file.readUInt16LE(0x2a);
  const [type, offset, , address, size] = [0, 4, 8, 12, 16].map((o) => file.readUInt32LE(p + o));
  if (type === 1 && size > 0) segments.push({ address, bytes: file.subarray(offset, offset + size) });
}
segments.sort((a, b) => a.address - b.address);
const base = segments[0].address;
const end = Math.max(...segments.map((s) => s.address + s.bytes.length));
const image = new Uint8Array(end - base);
for (const s of segments) image.set(s.bytes, s.address - base);

// Addresses of this build (2b427737a), taken from its symbols.
const marks = [
  { from: 0x0802d56c, to: 0x0802e170, label: 'command switch' },
  { from: 0x08053210, to: 0x08053f38, label: 'DES and AES tables' },
];

const WINDOW = 1024;
const W = 846, TOP = 44, PLOT = 128, H = TOP + PLOT + 34;
// The last few bytes don't fill a step, and a short step always looks less random than it is.
const samples = computeEntropyProfile(image, { windowSize: WINDOW }).samples.filter((s) => s.offset + WINDOW <= image.length);
const x = (address) => ((address - base) / (end - base)) * W;
const y = (entropy) => TOP + PLOT * (1 - entropy / 8);
const n = (v) => +v.toFixed(2);

const skyline = (list) => {
  const right = (s) => Math.min(base + s.offset + WINDOW, end);
  const steps = list.map((s) => `V${n(y(s.entropy))}H${n(x(right(s)))}`).join('');
  return `M${n(x(base + list[0].offset))} ${TOP + PLOT}${steps}V${TOP + PLOT}Z`;
};
const outline = (list) => skyline(list).replace(/^M(\S+) \S+?V([\d.]+)/, 'M$1 $2').replace(/V[\d.]+Z$/, '');
const inside = (m) => samples.filter((s) => base + s.offset < m.to && base + s.offset + WINDOW > m.from);
const hex = (v) => '0x' + v.toString(16).padStart(8, '0');

const themes = {
  light: { fill: '#e6eaef', line: '#818b98', mark: '#008a17', text: '#1f2328', muted: '#59636e' },
  dark: { fill: '#212830', line: '#656c76', mark: '#0aac23', text: '#f0f6fc', muted: '#9198a1' },
};
for (const [name, c] of Object.entries(themes)) {
  const labels = marks.map((m) => {
    const list = inside(m);
    const at = n((x(base + list[0].offset) + x(base + list.at(-1).offset + WINDOW)) / 2);
    const top = n(Math.min(...list.map((s) => y(s.entropy))) - 4);
    return `<path d="${skyline(list)}" fill="${c.mark}"/>
<path d="M${at} 8V${top}" stroke="${c.muted}"/>
<text x="${at - 9}" y="20" text-anchor="end" fill="${c.text}">${m.label}</text>`;
  });
  writeFileSync(new URL(`./header-${name}.svg`, import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Entropy of the Proxmark5 firmware">
<style>
text{font:14px -apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans",Helvetica,Arial,sans-serif}
.a{font:12px ui-monospace,SFMono-Regular,"SF Mono",Menlo,Consolas,monospace}
@media (max-width:600px){text{font-size:25px}.a{font-size:22px}}
</style>
<path d="${skyline(samples)}" fill="${c.fill}"/>
<path d="${outline(samples)}" fill="none" stroke="${c.line}" stroke-width="1.25"/>
${labels.join('\n')}
<text class="a" x="0" y="${H - 8}" fill="${c.muted}">${hex(base)}</text>
<text class="a" x="${W}" y="${H - 8}" text-anchor="end" fill="${c.muted}">${hex(end)}</text>
</svg>
`);
}
console.log(`${image.length} bytes, ${samples.length} steps`);
