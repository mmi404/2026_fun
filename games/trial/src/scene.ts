/**
 * The sketch itself: hand-placed shapes, stacked in layers that main.ts and style.css move.
 */
import { group, hatch, line, loop, patch, reseed, type Pt } from './pastel';

/** Broad side-of-the-stick strokes: the artist blocking in tone behind him. */
function backdrop(): string {
  const chalk = (pts: Pt[], c: 'white' | 'ink' | 'blue', w: number, o: number) =>
    Array.from({ length: Math.round(w / 2.2) }, (_, i) => {
      const off = (i - w / 4.4) * 3.1;
      const strand = pts.map(([x, y], k): Pt => [x + off + (k === 1 ? (i % 3) * 2 : 0), y + off * 0.5 + (i % 2) * (k ? -5 : 9)]);
      return line(strand, { c, w: 2.6, o: o * 1.7, n: 1, j: 3 });
    }).join('');
  return (
    chalk([[66, 118], [88, 66], [132, 24]], 'white', 17, 0.34) +
    chalk([[52, 158], [76, 108], [112, 56]], 'white', 10, 0.28) +
    chalk([[232, 22], [262, 44], [268, 92]], 'white', 13, 0.22) +
    chalk([[20, 210], [60, 150], [96, 122]], 'blue', 15, 0.2) +
    chalk([[268, 112], [276, 170], [262, 206]], 'ink', 20, 0.16) +
    chalk([[346, 96], [356, 180], [350, 250]], 'blue', 16, 0.2) +
    hatch([[2, 130], [60, 96], [96, 150], [62, 214], [6, 236]], 68, 8, { o: 0.2, w: 1.2 }) +
    hatch([[264, 160], [296, 130], [300, 190], [270, 206]], -58, 6, { o: 0.3, w: 1.2 }) +
    hatch([[322, 150], [360, 130], [360, 250], [338, 252]], 62, 7, { o: 0.25, w: 1.2 })
  );
}

function construction(): string {
  const thin = { w: 0.8, o: 0.3, n: 1, j: 0.5, t: 0 } as const;
  return group(
    'construction',
    line([[180, 4], [181, 62]], thin) +
      line(loop(180, 108, 72, 80, 200, 150), { ...thin, t: 1 }) +
      line([[2, 262], [80, 258]], thin) +
      line([[286, 259], [358, 264]], thin) +
      line([[70, 228], [-4, 398]], thin) +
      line([[290, 228], [364, 398]], thin) +
      line([[6, 384], [120, 388]], thin) +
      line([[250, 392], [356, 380]], thin) +
      line([[20, 236], [66, 188], [110, 164]], thin) +
      line([[96, 14], [138, 40]], thin),
  );
}

function robe(): string {
  const body: Pt[] = [
    [136, 164], [92, 178], [62, 206], [46, 262], [120, 266], [240, 266], [318, 262], [300, 208], [268, 180], [224, 164], [180, 196],
  ];
  const shade: Pt[] = [[226, 168], [270, 182], [300, 210], [316, 262], [244, 262], [232, 214]];
  const fold: Pt[] = [[96, 186], [126, 196], [112, 262], [66, 262], [68, 214]];
  return (
    patch(body, 'oxblood', 0.95) +
    patch(body, 'oxblood', 0.45, 1, 7) +
    hatch(shade, 62, 4.5, { w: 1.4, o: 0.65 }) +
    hatch(fold, -64, 6, { w: 1.1, o: 0.45 }) +
    hatch([[140, 200], [164, 208], [152, 262], [126, 262]], 70, 5, { o: 0.5 }) +
    hatch([[70, 206], [100, 184], [130, 172], [96, 214]], 40, 5, { c: 'white', o: 0.3, w: 1.6 }) +
    line([[138, 166], [92, 180], [62, 208], [45, 262]], { w: 3 }) +
    line([[222, 166], [268, 180], [300, 208], [320, 262]], { w: 3.4 }) +
    line([[104, 188], [118, 214], [108, 262]], { w: 2, o: 0.8 }) +
    line([[136, 196], [148, 226], [138, 262]], { w: 1.6, o: 0.7 }) +
    line([[222, 198], [214, 232], [226, 262]], { w: 2.2, o: 0.8 }) +
    line([[252, 208], [262, 232], [258, 262]], { w: 1.6, o: 0.7 }) +
    line([[72, 214], [96, 196], [126, 184]], { c: 'white', w: 7, o: 0.22, n: 3, j: 4 }) +
    line([[120, 210], [126, 236], [120, 262]], { c: 'ink', w: 9, o: 0.3, n: 3, j: 3 }) +
    line([[232, 204], [240, 232], [238, 262]], { c: 'ink', w: 11, o: 0.34, n: 3, j: 3 }) +
    line([[276, 196], [296, 224], [302, 260]], { c: 'ink', w: 10, o: 0.28, n: 3, j: 4 }) +
    line([[62, 204], [90, 180], [134, 162]], { w: 1, o: 0.6, n: 2, j: 3 }) +
    // facings of the gown
    line([[144, 170], [158, 222], [160, 262]], { w: 2.4, o: 0.8 }) +
    line([[216, 170], [204, 220], [203, 262]], { w: 2.4, o: 0.8 })
  );
}

/** Long wig: a cap and two falls of tight rolls. */
function wig(): string {
  const cap: Pt[] = [
    [128, 108], [126, 70], [144, 42], [178, 30], [214, 40], [234, 68], [233, 108], [220, 80], [200, 66], [180, 62], [158, 68], [141, 82],
  ];
  let out =
    patch([[128, 80], [106, 112], [103, 156], [114, 180], [134, 182], [146, 150], [142, 92]], 'white', 0.85) +
    patch([[232, 80], [254, 112], [257, 156], [246, 180], [226, 182], [214, 150], [218, 92]], 'white', 0.8) +
    patch(cap, 'white', 0.96) +
    hatch([[214, 46], [234, 72], [232, 104], [218, 76]], 50, 4, { o: 0.45 }) +
    line([[127, 106], [126, 70], [144, 42], [178, 30], [214, 40], [234, 68], [234, 106]], { w: 2.2 }) +
    line([[141, 84], [158, 69], [180, 63], [202, 68], [220, 82]], { w: 1.8 }) +
    line([[180, 32], [179, 62]], { w: 1.4, o: 0.7 }) +
    line([[168, 37], [148, 50], [136, 74]], { w: 1.1, o: 0.6 }) +
    line([[192, 37], [212, 50], [224, 72]], { w: 1.1, o: 0.6 });
  const rolls: [number, number, number][] = [
    [130, 94, 11], [122, 115, 13], [116, 140, 14], [113, 166, 15], [121, 192, 15],
    [230, 94, 11], [238, 115, 13], [244, 140, 14], [247, 166, 15], [239, 192, 15],
  ];
  for (const [x, y, r] of rolls) {
    const left = x < 180;
    out +=
      patch(loop(x, y, r + 1, r * 0.8, 0, 320), 'white', 1) +
      line(loop(x, y, r, r * 0.78, left ? 20 : 160, left ? 300 : -300), { w: 1.8, n: 2 }) +
      line(loop(x + (left ? 1 : -1), y + 1, r * 0.45, r * 0.35, left ? 0 : 180, left ? 290 : -290), { w: 1.2, n: 1 });
  }
  return out;
}

function face(): { skin: string; browLeft: string; browRight: string; features: string } {
  const skin: Pt[] = [
    [141, 92], [156, 72], [180, 66], [204, 71], [219, 90], [221, 122], [217, 150], [204, 173], [182, 182], [159, 175], [144, 153], [139, 122],
  ];
  const base =
    patch(skin, 'buff', 1, 1, 1) +
    patch(skin, 'white', 0.5) +
    // nose, cheeks and jowls get a warm rub of red
    patch(loop(178, 133, 13, 10), 'oxblood', 0.38) +
    patch(loop(153, 137, 10, 7), 'oxblood', 0.2) +
    patch(loop(208, 133, 10, 7), 'oxblood', 0.2) +
    hatch([[205, 90], [220, 100], [219, 150], [203, 172], [204, 150], [212, 126]], 55, 3.4, { o: 0.5 }) +
    hatch([[150, 168], [182, 176], [208, 166], [198, 186], [166, 188]], -50, 3.6, { o: 0.45 }) +
    line([[214, 100], [214, 134], [202, 164]], { c: 'oxblood', w: 7, o: 0.13, n: 2, j: 2 }) +
    line([[146, 100], [147, 106], [172, 106]], { c: 'blue', w: 4, o: 0.14, n: 2 }) +
    line([[190, 100], [212, 94], [219, 100]], { c: 'blue', w: 4, o: 0.14, n: 2 }) +
    line([[164, 172], [182, 176], [200, 168]], { c: 'oxblood', w: 6, o: 0.14, n: 2 }) +
    line([[148, 118], [146, 134], [150, 146]], { c: 'white', w: 5, o: 0.45, n: 2 }) +
    hatch([[144, 92], [172, 104], [150, 106]], 40, 2.8, { o: 0.45 }) +
    hatch([[188, 104], [218, 86], [218, 100]], -40, 2.8, { o: 0.45 }) +
    // white chalk on forehead and nose
    hatch([[158, 76], [192, 72], [190, 84], [162, 86]], 20, 3, { c: 'white', w: 1.6, o: 0.9 }) +
    line([[142, 96], [139, 124], [145, 154], [160, 175], [182, 183], [204, 173], [216, 152], [221, 122], [219, 98]], { w: 2 }) +
    // second chin
    line([[153, 178], [180, 192], [208, 175]], { w: 1.8 }) +
    // frown lines
    line([[174, 88], [176, 96], [175, 102]], { w: 1.6 }) +
    line([[185, 86], [183, 95], [185, 101]], { w: 1.4 }) +
    line([[164, 76], [180, 79], [196, 74]], { w: 1, o: 0.6 });
  // eyebrows: heavy, one hauled up in disbelief. Separate so the judge can move them.
  const patchLeft = patch([[140, 92], [152, 89], [174, 100], [173, 106], [156, 100], [141, 99]], 'ink', 0.95, 0.7, 1);
  const patchRight = patch([[186, 99], [196, 87], [214, 77], [224, 83], [211, 87], [190, 104]], 'ink', 0.95, 0.7, 1);
  const lineLeft = line([[137, 95], [152, 91], [175, 103]], { w: 3.4, n: 4, j: 2.4 });
  const lineRight =
    line([[185, 102], [202, 84], [226, 81]], { w: 3.4, n: 4, j: 2.4 }) +
    line([[190, 98], [203, 82], [221, 74]], { w: 1.4, c: 'white', n: 2, j: 2 });
  const features =
    // heavy-lidded eyes, looking down over the spectacles
    patch([[151, 109], [160, 106], [170, 110], [161, 115]], 'white', 1, 1, 0.4) +
    patch([[190, 108], [200, 102], [211, 104], [201, 112]], 'white', 1, 1, 0.4) +
    line([[149, 109], [160, 107], [172, 111]], { w: 3, j: 0.6 }) +
    line([[188, 109], [199, 104], [212, 104]], { w: 3, j: 0.6 }) +
    line([[153, 114], [162, 116], [169, 113]], { w: 1.2, j: 0.5 }) +
    line([[192, 112], [201, 113], [209, 108]], { w: 1.2, j: 0.5 }) +
    patch(loop(164, 112.5, 3.2, 3.2), 'ink', 1, 1, 0.3) +
    patch(loop(195, 109, 3.2, 3.2), 'ink', 1, 1, 0.3) +
    line([[154, 120], [160, 122], [166, 120]], { w: 0.9, o: 0.6, n: 1 }) +
    // nose, seen from underneath
    line([[176, 104], [173, 118], [167, 131], [164, 139], [170, 143]], { w: 2.4, j: 0.8 }) +
    line([[170, 143], [178, 147], [188, 142], [193, 137], [189, 129]], { w: 2.4, j: 0.8 }) +
    patch(loop(171, 140, 3.6, 2), 'ink', 1, 1, 0.3) +
    patch(loop(185, 139, 3.6, 2), 'ink', 1, 1, 0.3) +
    line([[179, 106], [178, 128]], { w: 3, c: 'white', o: 0.9 }) +
    // tiny spectacles perched at the end of the nose
    group(
      'spectacles',
      patch(loop(160, 129, 9, 7.5), 'white', 0.35, 1, 0.3) +
        patch(loop(197, 127, 9, 7.5), 'white', 0.35, 1, 0.3) +
        line(loop(160, 129, 10, 8.5), { w: 2.2, j: 0.4 }) +
        line(loop(197, 127, 10, 8.5), { w: 2.2, j: 0.4 }) +
        line([[170, 127], [178, 123], [187, 126]], { w: 1.8, j: 0.4 }) +
        line([[150, 127], [141, 116]], { w: 1.4, j: 0.4 }) +
        line([[207, 124], [219, 112]], { w: 1.4, j: 0.4 }) +
        line([[154, 126], [159, 124]], { w: 1.8, c: 'white', n: 1 }) +
        line([[191, 124], [196, 122]], { w: 1.8, c: 'white', n: 1 }),
    ) +
    // a mouth that has heard it all
    line([[158, 164], [166, 156], [180, 153], [192, 155], [203, 162]], { w: 3.2, j: 0.7 }) +
    line([[171, 162], [181, 160], [191, 162]], { w: 1.8, j: 0.6 }) +
    line([[157, 143], [151, 154], [152, 166]], { w: 1.5 }) +
    line([[201, 140], [208, 151], [207, 164]], { w: 1.5 });
  return { skin: base, browLeft: patchLeft + lineLeft, browRight: patchRight + lineRight, features };
}

/** White neck bands, the unmistakable mark of the bench. */
function bands(): string {
  const left: Pt[] = [[166, 190], [179, 192], [176, 238], [157, 235]];
  const right: Pt[] = [[182, 192], [195, 190], [205, 235], [186, 238]];
  return (
    patch([[160, 183], [180, 188], [202, 182], [196, 196], [166, 196]], 'white', 0.95, 0.4, 1) +
    patch(left, 'white', 0.97, 0.15, 1) +
    patch(right, 'white', 0.97, 0.15, 1) +
    line([...left, left[0] as Pt], { w: 1.8, t: 0.15, j: 0.8 }) +
    line([...right, right[0] as Pt], { w: 1.8, t: 0.15, j: 0.8 }) +
    line([[168, 200], [164, 228]], { w: 0.9, o: 0.5, n: 1 }) +
    line([[193, 200], [197, 228]], { w: 0.9, o: 0.5, n: 1 })
  );
}

function bench(): string {
  const ledge: Pt[] = [[52, 258], [308, 255], [322, 278], [38, 280]];
  const front: Pt[] = [[54, 278], [306, 278], [362, 402], [330, 388], [304, 401], [262, 384], [226, 399], [184, 387], [140, 402], [102, 383], [66, 398], [30, 386], [-2, 402]];
  let out =
    patch(front, 'buff', 1, 0, 1) +
    patch(front, 'ink', 0.5, 0, 4) +
    hatch(front, 86, 4.6, { w: 1.3, o: 0.55 }) +
    hatch([[264, 280], [306, 280], [360, 400], [288, 400]], 45, 4.5, { o: 0.65 }) +
    line([[72, 290], [48, 340], [30, 392]], { c: 'white', w: 12, o: 0.14, n: 3, j: 5 }) +
    line([[296, 290], [316, 340], [338, 396]], { c: 'ink', w: 18, o: 0.25, n: 3, j: 5 }) +
    patch(ledge, 'buff', 1, 0, 1) +
    patch(ledge, 'ink', 0.3, 0, 1) +
    hatch(ledge, 3, 3.6, { o: 0.45 }) +
    line([[44, 260], [180, 255], [316, 256]], { w: 3, j: 2 }) +
    line([[32, 280], [180, 277], [330, 278]], { w: 4, j: 2 }) +
    line([[50, 266], [180, 262], [310, 263]], { w: 2, c: 'white', o: 0.8 }) +
    line([[24, 283], [96, 279]], { w: 1.4, o: 0.6 }) +
    line([[262, 253], [336, 257]], { w: 1.4, o: 0.6 }) +
    line([[52, 258], [38, 280]], { w: 2.4, t: 0 }) +
    line([[308, 255], [322, 278]], { w: 2.4, t: 0 }) +
    line([[55, 280], [2, 398]], { w: 3, t: 0, n: 3, j: 2.5 }) +
    line([[305, 280], [358, 398]], { w: 3, t: 0, n: 3, j: 2.5 });
  // three sunk panels, narrowing upwards as the bench towers over us
  const panels: Pt[][] = [
    [[72, 293], [132, 293], [115, 394], [26, 394]],
    [[146, 293], [214, 293], [226, 394], [134, 394]],
    [[228, 293], [288, 293], [334, 394], [245, 394]],
  ];
  for (const [a, b, c, d] of panels as [Pt, Pt, Pt, Pt][]) {
    out +=
      patch([a, b, c, d], 'ink', 0.2, 0, 2) +
      line([d, a, b], { w: 2.8, t: 0, j: 2 }) +
      line([b, c, d], { w: 2, c: 'white', o: 0.5, t: 0 }) +
      line([[a[0] + 6, a[1] + 8], [b[0] - 6, b[1] + 8], [c[0] - 9, c[1] - 9]], { w: 1, o: 0.6, t: 0 });
  }
  return out;
}

/** Left hand over the ledge, one long finger aimed at the accused. */
function pointingArm(): string {
  const sleeve: Pt[] = [[98, 184], [60, 206], [40, 250], [58, 276], [106, 268], [112, 238], [118, 208]];
  const hand: Pt[] = [[66, 268], [96, 262], [108, 276], [106, 292], [99, 297], [106, 334], [101, 340], [94, 336], [86, 298], [70, 296], [60, 282]];
  return (
    patch(sleeve, 'oxblood', 0.97) +
    hatch([[46, 244], [96, 240], [104, 266], [60, 272]], 35, 4.5, { o: 0.6 }) +
    line([[100, 184], [60, 206], [40, 250], [57, 275]], { w: 3.2 }) +
    line([[118, 208], [112, 240], [106, 266]], { w: 2.6 }) +
    line([[60, 232], [78, 240], [100, 232]], { w: 1.6, o: 0.8 }) +
    patch([[55, 268], [103, 258], [110, 272], [62, 284]], 'white', 0.95, 0.3, 1) +
    line([[55, 268], [103, 258], [110, 272], [62, 284], [55, 268]], { w: 1.6, t: 0.2 }) +
    patch(hand, 'buff', 1, 0.6, 0.5) +
    patch(hand, 'white', 0.65, 0.6, 1) +
    line([...hand.slice(2), hand[0] as Pt], { w: 2.4, j: 0.7, t: 0.7 }) +
    // folded fingers
    line([[70, 284], [69, 296], [76, 298], [78, 288]], { w: 1.7, j: 0.5 }) +
    line([[78, 290], [78, 300], [85, 300], [87, 292]], { w: 1.7, j: 0.5 }) +
    line([[96, 280], [90, 290], [94, 298]], { w: 1.7, j: 0.5 }) +
    line([[96, 334], [101, 334]], { w: 1.2, n: 1 }) +
    // jab marks
    line([[110, 340], [118, 346]], { w: 2, n: 1 }) +
    line([[103, 346], [105, 356]], { w: 2, n: 1 }) +
    line([[93, 343], [87, 350]], { w: 2, n: 1 })
  );
}

function gavelArm(): string {
  const sleeve: Pt[] = [[256, 180], [292, 196], [300, 172], [296, 150], [326, 148], [340, 196], [332, 234], [296, 248], [266, 214]];
  return (
    patch(sleeve, 'oxblood', 0.97) +
    hatch([[300, 200], [338, 196], [330, 232], [298, 244]], 55, 4.2, { o: 0.65 }) +
    line([[258, 180], [292, 196], [300, 172], [296, 151]], { w: 3 }) +
    line([[327, 149], [340, 196], [332, 234], [296, 248], [266, 216]], { w: 3.2 }) +
    line([[292, 196], [304, 214], [328, 222]], { w: 1.6, o: 0.8 }) +
    patch([[292, 144], [328, 140], [330, 154], [295, 158]], 'white', 0.95, 0.2, 1) +
    line([[292, 144], [328, 140], [330, 154], [295, 158], [292, 144]], { w: 1.6, t: 0.2 })
  );
}

function gavel(): string {
  const handle: Pt[] = [[303, 160], [313, 158], [293, 66], [284, 68]];
  const head: Pt[] = [[251, 57], [312, 42], [320, 72], [259, 88]];
  const fist: Pt[] = [[292, 120], [308, 112], [325, 117], [328, 134], [322, 146], [300, 149], [291, 138]];
  return (
    patch(handle, 'buff', 1, 0.1, 0.5) +
    patch(handle, 'ink', 0.55, 0.1, 1) +
    line([[303, 160], [284, 68]], { w: 2.4, t: 0 }) +
    line([[313, 158], [293, 66]], { w: 2.4, t: 0 }) +
    line([[305, 150], [290, 74]], { w: 1.4, c: 'white', o: 0.7, n: 1 }) +
    patch(head, 'buff', 1, 0.1, 0.5) +
    patch(head, 'ink', 0.82, 0.1, 1.5) +
    hatch(head, -14, 4, { o: 0.8 }) +
    line([...head, head[0] as Pt], { w: 3, t: 0.1 }) +
    line([[259, 54], [268, 86]], { w: 4, c: 'white', o: 0.65, t: 0 }) +
    line([[302, 45], [311, 73]], { w: 4, c: 'white', o: 0.65, t: 0 }) +
    line([[266, 60], [298, 52]], { w: 2, c: 'white', o: 0.8 }) +
    line(loop(315.5, 57, 6, 15.5, 0, 370), { w: 1.6 }) +
    // fist closed round the handle
    patch(fist, 'buff', 1, 0.7, 0.5) +
    patch(fist, 'white', 0.65, 0.7, 1) +
    patch(loop(312, 134, 9, 8), 'oxblood', 0.18) +
    line([...fist, fist[0] as Pt], { w: 2.2, j: 0.6, t: 0.7 }) +
    line([[294, 126], [308, 123], [314, 127]], { w: 1.6, j: 0.4 }) +
    line([[295, 135], [308, 133], [315, 136]], { w: 1.6, j: 0.4 }) +
    line([[322, 118], [312, 124], [316, 140]], { w: 1.6, j: 0.5 }) +
    // it is already on its way down
    line([[248, 40], [268, 24], [292, 19]], { w: 2, n: 1 }) +
    line([[240, 56], [244, 46]], { w: 2, n: 1 }) +
    line([[262, 40], [280, 31]], { w: 1.4, n: 1 })
  );
}

/** Heavy lids that come down when the judge starts paying attention. */
function lids(): string {
  const left: Pt[] = [[147, 104], [160, 101], [175, 108], [172, 113], [160, 112], [149, 111]];
  const right: Pt[] = [[186, 107], [199, 99], [214, 99], [213, 106], [200, 107], [189, 112]];
  return (
    patch(left, 'buff', 1, 1, 0.3) +
    patch(right, 'buff', 1, 1, 0.3) +
    patch(left, 'oxblood', 0.2, 1, 0.3) +
    patch(right, 'oxblood', 0.2, 1, 0.3) +
    line([[148, 111], [160, 112], [173, 112]], { w: 3.2, j: 0.5 }) +
    line([[188, 111], [200, 107], [213, 107]], { w: 3.2, j: 0.5 })
  );
}

/** The small wooden block the gavel comes down on. */
function block(): string {
  const top: Pt[] = [[222, 246], [262, 244], [268, 253], [218, 255]];
  return (
    patch(top, 'buff', 1, 0, 0.5) +
    patch(top, 'ink', 0.65, 0, 1) +
    line([...top, top[0] as Pt], { w: 2.2, t: 0 }) +
    line([[225, 249], [258, 247]], { w: 2, c: 'white', o: 0.7 })
  );
}

/** Scales about the middle of the bench ledge. Kept on a wrapper so inner groups stay free to animate. */
const looming = (body: string) => `<g transform="translate(180 268) scale(1.09) translate(-180 -268)">${body}</g>`;

/**
 * The court is a stack of same-sized drawings, so that moving one of them (a brow, the gavel)
 * is a cheap layer move and never makes the browser redo the pastel filters.
 */
const layer = (cls: string, body: string) =>
  `<svg class="layer ${cls}" viewBox="0 -10 360 410" aria-hidden="true" focusable="false" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

/** Pencil underdrawing: the main outline of each shape, traced one after another. */
function draft(name: string, body: string, from: number, span: number): string {
  const paths = (body.match(/<path class="m" [^>]*\/>/g) ?? []).filter((p) => !p.includes('--white'));
  const traced = paths
    .map((p, i) => p.replace('<path ', `<path pathLength="1" data-at="${(from + (span * i) / paths.length).toFixed(2)}" `))
    .join('');
  return layer(`draft draft-${name}`, traced);
}

export interface Court {
  /** finished pastel, back to front */
  paint: string;
  /** pencil lines for the opening only */
  drafts: string;
}

export function judgeScene(): Court {
  reseed(2026);
  const lines = construction();
  const back = group('backdrop', backdrop(), 'pastel');
  const gown = robe();
  const hair = wig();
  const head = face();
  const collar = bands();
  const front = bench();
  const pointing = pointingArm();
  const sleeve = gavelArm();
  const hammer = gavel();
  const heavy = lids();
  const wood = block();
  const paint =
    layer('l-back', lines + back) +
    '<div class="judge">' +
    layer('l-robe', looming(group('judge-robe', gown, 'pastel'))) +
    layer('l-head', looming(group('judge-wig', hair, 'pencil') + group('judge-face', head.skin + head.features, 'pencil'))) +
    layer('l-lids', looming(group('judge-lids', heavy, 'pencil'))) +
    layer('l-brow brow-left', looming(group('brow', head.browLeft, 'pencil'))) +
    layer('l-brow brow-right', looming(group('brow', head.browRight, 'pencil'))) +
    layer('l-bands', looming(group('judge-bands', collar, 'pencil'))) +
    '</div>' +
    layer('l-bench', group('bench', front, 'pastel') + looming(group('block', wood, 'pencil'))) +
    layer('l-pointing', looming(group('judge-pointing', pointing, 'pencil'))) +
    '<div class="arm">' +
    layer('l-sleeve', looming(group('judge-gavel-arm', sleeve, 'pastel'))) +
    layer('l-gavel', looming(group('gavel', hammer, 'pencil'))) +
    '</div>';
  const drafts =
    draft('lines', lines, 0, 0.25) +
    draft('bench', front, 0.15, 0.6) +
    draft('judge', looming(gown + collar + hair + pointing + sleeve + hammer).replace(/<\/?g[^>]*>/g, ''), 0.6, 0.9) +
    draft('face', head.features + head.browLeft + head.browRight, 1.45, 0.5);
  // the judge and face drafts share the looming scale of the paint
  return { paint, drafts: drafts.replace(/(<svg class="layer draft draft-(?:judge|face)"[^>]*>)(.*?)<\/svg>/g, (_, open, body) => `${open}${looming(body)}</svg>`) };
}

function accused(): string {
  const body: Pt[] = [[48, 72], [70, 66], [92, 72], [108, 94], [112, 130], [32, 130], [36, 96]];
  return (
    // chair back
    line([[36, 112], [34, 52], [44, 46]], { w: 2.4 }) +
    line([[108, 112], [108, 50], [98, 44]], { w: 2.4 }) +
    patch(body, 'blue', 0.95) +
    hatch([[84, 76], [106, 96], [110, 126], [88, 126]], 60, 4, { o: 0.6 }) +
    hatch([[46, 80], [60, 74], [52, 110], [38, 112]], -55, 4.5, { c: 'white', o: 0.45 }) +
    line([[48, 72], [36, 94], [33, 126]], { w: 2.4 }) +
    line([[92, 72], [108, 94], [112, 126]], { w: 2.4 }) +
    line([[60, 70], [70, 86], [81, 70]], { w: 2 }) +
    // head, sunk between the shoulders
    patch(loop(70, 47, 20, 23), 'buff', 1, 1, 0.5) +
    patch(loop(70, 47, 19, 22), 'white', 0.6) +
    line(loop(70, 47, 20, 23, -30, 385), { w: 2.2 }) +
    line([[52, 38], [56, 24], [68, 21], [82, 24], [90, 40]], { w: 3 }) +
    line([[55, 31], [66, 24], [70, 30], [79, 25], [86, 33]], { w: 2.4, n: 3, j: 2 }) +
    line([[58, 38], [66, 34]], { w: 2.2, j: 0.5 }) +
    line([[75, 34], [83, 38]], { w: 2.2, j: 0.5 }) +
    line(loop(62, 45, 4.6, 4.6), { w: 1.3, n: 1, j: 0.3 }) +
    line(loop(79, 45, 4.6, 4.6), { w: 1.3, n: 1, j: 0.3 }) +
    patch(loop(63, 43.5, 2.2, 2.4), 'ink', 1, 1, 0.2) +
    patch(loop(78, 43.5, 2.2, 2.4), 'ink', 1, 1, 0.2) +
    line([[70, 48], [68, 55], [72, 56]], { w: 1.4, j: 0.4 }) +
    line([[63, 64], [67, 61], [71, 64], [75, 61], [78, 63]], { w: 1.6, j: 0.3 }) +
    // one drop of sweat
    patch([[95, 32], [99, 42], [95, 46], [91, 42]], 'blue', 0.9, 0.8, 0.3) +
    line([[95, 32], [99, 42], [95, 46], [91, 42], [95, 32]], { w: 1, n: 1, j: 0.3 }) +
    line([[48, 24], [42, 18]], { w: 1.6, n: 1 }) +
    line([[44, 36], [36, 34]], { w: 1.6, n: 1 })
  );
}

function witnessBox(): string {
  const front: Pt[] = [[14, 108], [128, 108], [122, 168], [20, 168]];
  const rail: Pt[] = [[8, 98], [134, 96], [136, 110], [6, 112]];
  const hands = [46, 96]
    .map(
      (x) =>
        patch(loop(x, 99, 9, 6.5), 'buff', 1, 1, 0.4) +
        patch(loop(x, 99, 8, 6), 'white', 0.6) +
        line(loop(x, 99, 9, 6.5, 150, 260), { w: 1.8, j: 0.5 }) +
        line([[x - 3, 99], [x - 3, 105]], { w: 1.2, n: 1 }) +
        line([[x + 2, 99], [x + 2, 105]], { w: 1.2, n: 1 }),
    )
    .join('');
  return (
    patch(front, 'buff', 1, 0, 0.5) +
    patch(front, 'ink', 0.34, 0, 2) +
    hatch(front, 80, 4.5, { o: 0.5 }) +
    patch(rail, 'buff', 1, 0, 0.5) +
    patch(rail, 'ink', 0.22, 0, 1) +
    line([[8, 98], [134, 96]], { w: 2.6 }) +
    line([[6, 112], [136, 110]], { w: 3 }) +
    line([[8, 98], [6, 112]], { w: 2, t: 0 }) +
    line([[134, 96], [136, 110]], { w: 2, t: 0 }) +
    line([[14, 112], [20, 168]], { w: 2.6, t: 0 }) +
    line([[128, 111], [122, 168]], { w: 2.6, t: 0 }) +
    [28, 62, 96]
      .map((x) => line([[x, 121], [x + 20, 121], [x + 19, 158], [x + 1, 158], [x, 121]], { w: 1.6, t: 0 }))
      .join('') +
    line([[2, 169], [70, 167], [142, 170]], { w: 1.2, o: 0.6 }) +
    hands
  );
}

export function accusedScene(): string {
  reseed(404);
  const body =
    group(
      'dock-tone',
      hatch([[6, 40], [44, 14], [52, 96], [10, 98]], 58, 6, { c: 'blue', o: 0.3, w: 1.3 }) +
        hatch([[92, 30], [130, 58], [134, 94], [100, 94]], -55, 6, { o: 0.25, w: 1.2 }),
      'pastel',
    ) +
    group('accused', accused(), 'pencil') +
    group('witness-box', witnessBox(), 'pastel');
  return `<svg class="dock" viewBox="0 0 142 174" preserveAspectRatio="xMidYMax meet" role="img" aria-label="" fill="none" stroke-linecap="round" stroke-linejoin="round"><title></title>${body}</svg>`;
}
