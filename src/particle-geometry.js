const TAU = Math.PI * 2;
const gaussian = (value, width) => Math.exp(-((value / width) ** 2));
function faceDepth(x, y, base) {
  const eye = gaussian(Math.abs(x) - .29, .16);
  return base - .17 * eye * gaussian(y - .58, .092)
    + .13 * eye * gaussian(y - .75, .075)
    + .44 * gaussian(x, .107) * gaussian(y - .26, .24)
    + .09 * gaussian(Math.abs(x) - .145, .06) * gaussian(y - .14, .07)
    + .15 * gaussian(x, .24) * gaussian(y + .11, .069)
    - .12 * gaussian(x, .30) * gaussian(y + .20, .038)
    + .17 * gaussian(x, .28) * gaussian(y + .27, .078)
    + .12 * gaussian(x, .25) * gaussian(y + .49, .11);
}

function randomSource(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const continents = [
  [[-165, 61], [-143, 71], [-105, 78], [-59, 53], [-54, 46], [-82, 24], [-83, 9], [-98, 17], [-124, 37]],
  [[-81, 10], [-60, 13], [-34, -6], [-46, -25], [-64, -55], [-77, -27]],
  [[-54, 59], [-74, 80], [-28, 85], [-15, 73], [-33, 64]],
  [[-12, 36], [-9, 59], [17, 72], [53, 68], [89, 77], [155, 72], [175, 59], [134, 43], [142, 35], [117, 19], [103, 4], [91, 20], [79, 8], [56, 25], [31, 33], [15, 45]],
  [[-17, 36], [30, 36], [51, 12], [40, -14], [28, -35], [11, -30], [-6, 5], [-17, 14]],
  [[113, -21], [130, -11], [152, -15], [155, -28], [146, -43], [118, -35]],
  [[95, 6], [115, 1], [136, -5], [153, -4], [150, -11], [118, -8], [101, -6]],
];

function isLand(x, y) {
  return continents.some(shape => {
    let inside = false;
    for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
      const [xi, yi] = shape[i], [xj, yj] = shape[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  });
}

export function createShapes(count) {
  const random = randomSource(2518);
  const bust = [], card = [], globe = [], map = [], coins = [];
  const finance = [], medical = [], molecule = [], scales = [], gear = [], book = [];
  for (let i = 0; i < count; i++) {
    const k = random();
    const a = random() * TAU;
    if (k < 0.55) {
      const y = random() * 2.7 - .82;
      const h = (y - .52) / 1.36;
      const jaw = .75 + .24 / (1 + Math.exp(-(y + .12) * 7));
      const radius = Math.sqrt(Math.max(0, 1 - h * h));
      const x = Math.sin(a) * radius * .91 * jaw;
      let z = Math.cos(a) * radius * .71;
      if (z > 0) z = faceDepth(x, y, z);
      bust.push(x, y, z);
    } else if (k < .62) {
      const side = i % 2 === 0 ? 1 : -1;
      const feature = Math.floor(random() * 5);
      const v = random() - .5;
      const x = feature < 2 ? side * (.30 + v * .30) : v * (feature === 2 ? .23 : .56);
      const y = [ .68, .57, .23, -.13, -.23 ][feature]
        + (feature < 2 ? .08 : .12) * (.25 - v * v)
        + (random() - .5) * .033;
      const h = (y - .52) / 1.36;
      const radius = Math.sqrt(Math.max(0, 1 - h * h));
      const jaw = .75 + .24 / (1 + Math.exp(-(y + .12) * 7));
      const base = .71 * Math.sqrt(Math.max(0, radius * radius - (x / (.91 * jaw)) ** 2));
      bust.push(x, y, faceDepth(x, y, base) + .013);
    } else if (k < .66) {
      const side = i % 2 === 0 ? 1 : -1;
      const r = Math.sqrt(random());
      bust.push(side * (.82 + Math.sin(a) * .17 * r), .28 + Math.cos(a) * .29 * r, .01 + r * .15);
    } else if (k < .83) {
      const y = -.52 - random() * .95;
      const width = .34 + Math.max(0, -.9 - y) * .75;
      bust.push(Math.sin(a) * width, y, Math.cos(a) * width * .74);
    } else {
      const x = (random() * 2 - 1) * 1.8;
      const y = -1.14 - random() * .52 + .28 * (1 - Math.abs(x) / 1.8);
      bust.push(x, y, Math.cos(a) * .64 * Math.sqrt(1 - (x / 1.8) ** 2));
    }

    const edge = random();
    let x = random() * 3.5 - 1.75, y = random() * 2.25 - 1.125;
    if (edge < .27) x = random() < .5 ? -1.75 : 1.75;
    if (edge >= .27 && edge < .53) y = random() < .5 ? -1.125 : 1.125;
    if (edge >= .53 && edge < .74) {
      const r = Math.sqrt(random()) * .43;
      x = -.97 + r * Math.cos(a); y = .28 + r * Math.sin(a);
    }
    if (edge >= .74 && edge < .94) {
      x = random() * 1.55 - .42;
      y = .59 - Math.floor(random() * 5) * .27 + (random() - .5) * .03;
    }
    card.push(x, y, (random() - .5) * .15);

    let lon, lat;
    do { lon = random() * 360 - 180; lat = random() * 146 - 63; }
    while (random() < .94 && !isLand(lon, lat));
    const theta = (lon + 35) * Math.PI / 180, phi = lat * Math.PI / 180;
    globe.push(1.64 * Math.cos(phi) * Math.sin(theta), 1.64 * Math.sin(phi), 1.64 * Math.cos(phi) * Math.cos(theta));
    map.push(lon / 89, lat / 65, (random() - .5) * .25);

    const coin = i % 5, radius = random() < .58 ? .39 : Math.sqrt(random()) * .39;
    const bx = (coin - 2) * .63, by = Math.sin(coin * 1.15) * .72;
    coins.push(bx + Math.cos(a) * radius, by + Math.sin(a) * radius, (coin - 2) * .13 + (random() - .5) * .14);

    const noise = (random() - .5) * .18;
    const bar = i % 5;
    finance.push((bar - 2) * .61 + (random() - .5) * .42, random() * (.62 + .41 * bar) - 1.05, noise);
    const cross = i % 2 === 0;
    medical.push((random() - .5) * (cross ? .9 : 2.9), (random() - .5) * (cross ? 2.9 : .9), noise);
    const node = i % 6, nodeAngle = node / 6 * TAU, nodeRadius = i % 4 === 0 ? random() * 1.1 : 1.1;
    molecule.push(Math.cos(nodeAngle) * nodeRadius + Math.cos(a) * .24, Math.sin(nodeAngle) * nodeRadius + Math.sin(a) * .24, noise * 2);
    const pole = i % 4 === 0, side = i % 2 === 0 ? -1 : 1, slide = random();
    if (pole) scales.push(noise, slide * 2.4 - 1.2, noise);
    else if (i % 4 === 1) scales.push(slide * 3 - 1.5, .76 + noise, noise);
    else scales.push(side * .99 + Math.cos(a) * .51, -.38 - Math.abs(Math.sin(a)) * .31, noise);
    const tooth = 1.12 + .18 * Math.sign(Math.cos(a * 12));
    const gearRadius = .61 + random() * (tooth - .61);
    gear.push(Math.cos(a) * gearRadius, Math.sin(a) * gearRadius, noise * 3);
    const pageSide = i % 2 === 0 ? 1 : -1;
    const pageX = random() * 1.45;
    const pageY = (random() - .5) * 1.9;
    book.push(pageSide * pageX, pageY + Math.sin(pageX * 1.7) * .22, Math.sin(pageX * 1.3) * .47 + noise);
  }
  return [bust, card, globe, map, coins, finance, medical, molecule, scales, gear, book].map(shape => new Float32Array(shape));
}
