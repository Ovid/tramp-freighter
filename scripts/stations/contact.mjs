/** @fileoverview One labelled sheet of the same picture for many stations, in id order. usage: node contact.mjs ROUND opening|black|phone|sun [id ...] */
import { execFileSync } from 'node:child_process';
import { LIST, picked } from './ids.mjs';
const [round, name] = process.argv.slice(2),
  dir = `${import.meta.dirname}/shots/${round}`,
  ids = picked(2),
  out = `${dir}/all-${name}${process.argv.length > 4 ? `-${ids.join('-').slice(0, 60)}` : ''}.png`;
execFileSync('magick', [
  'montage',
  '-font',
  '/System/Library/Fonts/Supplemental/Arial.ttf',
  '-pointsize',
  '22',
  '-fill',
  '#ece5d3',
  '-background',
  '#181c18',
  ...ids.flatMap((id) => [
    '(',
    `${dir}/${id}-${name}.webp`,
    ...(name === 'phone' ? [] : ['-crop', '1260x960+480+130', '+repage']),
    '-resize',
    '400x',
    '-set',
    'label',
    `${id} ${LIST.find((s) => s.id === id).name}`,
    ')',
  ]),
  '-tile',
  ids.length > 12 ? '7x' : ids.length > 6 ? '4x' : '3x',
  '-geometry',
  '+4+4',
  out,
]);
console.log(out);
