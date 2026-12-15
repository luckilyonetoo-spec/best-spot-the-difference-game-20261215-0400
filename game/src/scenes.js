// The three gallery pictures and the differences hidden in each twin.
// A difference is data: where it sits in 600x560 scene units, how big its
// click target is, and a name the painters switch on. The left panel is
// painted with no differences applied, the right with all of them, so the
// two pictures can only ever differ exactly where this list says.

import { paintReadingNook } from './paint-room.js';
import { paintHarborDusk } from './paint-harbor.js';
import { paintGardenParty } from './paint-garden.js';

export const LEVELS = [
  {
    id: 'nook',
    name: 'The Reading Nook',
    tagline: 'A lamplit corner and a sleeping cat.',
    seconds: 150,
    paint: paintReadingNook,
    differences: [
      { id: 'lamp-shade', name: 'the lamp shade', x: 405, y: 182, r: 48 },
      { id: 'clock-time', name: 'the clock hands', x: 295, y: 100, r: 42 },
      { id: 'moon', name: 'the moon', x: 152, y: 112, r: 36 },
      { id: 'cat-patch', name: "the cat's patch", x: 302, y: 480, r: 44 },
      { id: 'book-gap', name: 'a missing book', x: 498, y: 222, r: 38 },
      { id: 'picture', name: 'the little painting', x: 392, y: 112, r: 40 },
      { id: 'teapot', name: 'the teapot', x: 158, y: 368, r: 38 },
    ],
  },
  {
    id: 'harbor',
    name: 'Harbor at Dusk',
    tagline: 'Sails, gulls and a lighthouse.',
    seconds: 150,
    paint: paintHarborDusk,
    differences: [
      { id: 'lighthouse-stripes', name: 'the lighthouse stripes', x: 512, y: 278, r: 64 },
      { id: 'sun-cloud', name: 'the cloud on the sun', x: 178, y: 258, r: 46 },
      { id: 'sail-emblem', name: 'the sail emblem', x: 280, y: 348, r: 42 },
      { id: 'gull', name: 'a missing gull', x: 332, y: 108, r: 38 },
      { id: 'lantern', name: 'the dock lantern', x: 110, y: 418, r: 42 },
      { id: 'buoy', name: 'the buoy', x: 432, y: 458, r: 34 },
      { id: 'crates', name: 'the crate stack', x: 172, y: 462, r: 56 },
      { id: 'pennant', name: 'the mast pennant', x: 254, y: 262, r: 32 },
    ],
  },
  {
    id: 'garden',
    name: 'The Garden Party',
    tagline: 'Cake, balloons and one small dog.',
    seconds: 180,
    paint: paintGardenParty,
    differences: [
      { id: 'apples', name: 'the apples', x: 150, y: 150, r: 62 },
      { id: 'balloon', name: 'a balloon', x: 505, y: 140, r: 46 },
      { id: 'cherries', name: 'the cake cherries', x: 330, y: 420, r: 44 },
      { id: 'dog-spot', name: "the dog's spot", x: 466, y: 464, r: 40 },
      { id: 'bunting', name: 'a bunting flag', x: 353, y: 158, r: 38 },
      { id: 'sunflower', name: 'the sunflower', x: 556, y: 378, r: 38 },
      { id: 'butterfly', name: 'the butterfly', x: 392, y: 248, r: 32 },
      { id: 'jug-stripe', name: 'the jug stripe', x: 274, y: 478, r: 32 },
      { id: 'swing-teddy', name: 'the swing', x: 188, y: 332, r: 40 },
    ],
  },
];

export function levelByIndex(index) {
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, index))];
}
