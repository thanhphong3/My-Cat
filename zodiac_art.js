/* Art of the twelve zodiac animals for the chapter wheel: heads facing forward, drawn as SVG in a -50..50 box, colors following the in-game 3D bodies.
   Just strings, nothing touches the screen. "finale" is the twelve-petal lotus in the middle of the wheel. */
(function (root) {
  const M = "#0b0e1c";
  const sharpness = (d, fill, addFoe = "") => `<path d="${d}" fill="${fill}"${addFoe}/>`;
  const mixHash = (x, y, r, fill, addFoe = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${addFoe}/>`;
  const gourd = (x, y, rx, ry, fill, addFoe = "") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${addFoe}/>`;
  const drawCmd = (d, color_ = M, thread = 2.6) => `<path d="${d}" fill="none" stroke="${color_}" stroke-width="${thread}"/>`;
  const NO_STROKE = ' stroke="none"';
  /** left half, mirrored to the right: ears, horns, whiskers... only need drawing once */
  const dual2 = s => `${s}<g transform="scale(-1 1)">${s}</g>`;
  const mat = (x, y, r = 4.6) => gourd(x, y, r, r * 1.22, M, NO_STROKE) + mixHash(x + r * .34, y - r * .46, r * .38, "#fff", NO_STROKE) + mixHash(x - r * .3, y + r * .5, r * .18, "#fff", NO_STROKE);
  const second = (x, y, r) => mat(-x, y, r) + mat(x, y, r);
  const vertMap = (x, y) => dual2(gourd(-x, y, 6, 3.6, "#ff6f88", ' opacity=".5" stroke="none"'));
  const snout = (y, w = 5) => drawCmd(`M${-w} ${y}Q${-w / 2} ${y + 4} 0 ${y}Q${w / 2} ${y + 4} ${w} ${y}`, M, 2.2);

  const SHAPES = {
    rat: dual2(mixHash(-25, -20, 18, "#b9b2cc") + mixHash(-25, -20, 10, "#ffb0c2", NO_STROKE))
      + sharpness("M0-24C21-24 34-7 31 12C28 29 15 37 0 37C-15 37-28 29-31 12C-34-7-21-24 0-24Z", "#cfc9de")
      + gourd(0, 21, 15, 11.5, "#fbf6ef")
      + dual2(drawCmd("M-13 18L-34 14M-13 23L-33 25", M, 1.6))
      + sharpness("M-3.6 22H3.600V30C3.600 31-3.600 31-3.600 30Z", "#fff") + drawCmd("M0 22V30", M, 1.4)
      + gourd(0, 14, 5.2, 3.8, "#ff7d9c") + snout(19.500)
      + second(13, 1, 5) + vertMap(21, 13),
    ox: dual2(sharpness("M-18-19C-35-18-46-30-41-46C-33-34-23-33-11-29Z", "#f5e6c2") + sharpness("M-25-8C-37-14-48-9-48-2C-40 4-32 3-25 1Z", "#8da2cc") + sharpness("M-30-6C-37-9-42-7-43-3C-38 0-33 0-30-1Z", "#ffb0c2", NO_STROKE))
      + sharpness("M-25-21C-13-30 13-30 25-21C33-7 30 17 21 31C11 41-11 41-21 31C-30 17-33-7-25-21Z", "#a9bce4")
      + sharpness("M-9-26C-6-17-2-19 0-14C2-19 6-17 9-26C3-30-3-30-9-26Z", "#6c80ad")
      + gourd(0, 22, 20, 14, "#f0ddd4")
      + dual2(gourd(-8, 20, 3.4, 4.2, M, NO_STROKE))
      + drawCmd("M-8 30Q0 35 8 30", M, 2.2) + drawCmd("M-6 33C-9 45 9 45 6 33", "#f2bb3f", 3.2)
      + second(12.500, -1, 4.8) + vertMap(21, 9),
    tiger: dual2(mixHash(-24, -23, 13, "#f59a2e") + mixHash(-24, -23, 6.500, "#ffe9c4", NO_STROKE))
      + sharpness("M0-31C25-31 39-12 37 6L44 14L34 16C30 31 16 38 0 38C-16 38-30 31-34 16L-44 14L-37 6C-39-12-25-31 0-31Z", "#ffa838")
      + sharpness("M-3.500-31L0-17L3.500-31Z", M, NO_STROKE)
      + dual2(sharpness("M-17-28L-9-17L-10-30Z", M, NO_STROKE) + sharpness("M-37-1L-24 2L-37 6Z", M, NO_STROKE))
      + dual2(gourd(-9, 22, 11.500, 9.500, "#fff7e6", NO_STROKE))
      + gourd(0, 29, 8, 5.500, "#fff7e6", NO_STROKE)
      + sharpness("M-6 13H6L0 20Z", "#d9566f") + snout(23.500, 6)
      + dual2(drawCmd("M-13 23L-31 22M-13 27L-29 30", M, 1.500) + drawCmd("M-20-10L-7-7", M, 3.200))
      + second(13.500, 1, 5) + vertMap(25, 12),
    feline: dual2(sharpness("M-33-4L-37-43L-9-25Z", "#343964") + sharpness("M-30-13L-31.500-34L-16-23Z", "#ff9fb8", NO_STROKE))
      + sharpness("M0-28C23-28 36-12 36 6C36 24 20 34 0 34C-20 34-36 24-36 6C-36-12-23-28 0-28Z", "#3b4173")
      + [[0, -20], [-7, -16], [7, -16], [-3.500, -10.500], [3.500, -10.500]].map(([x, y]) => mixHash(x, y, 2, "#fff1c9", NO_STROKE)).join("")
      + dual2(gourd(-14, 3, 8.500, 10, "#5ff0cc") + gourd(-14, 3, 3.200, 7.800, M, NO_STROKE) + mixHash(-11.500, -1, 2.400, "#fff", NO_STROKE))
      + sharpness("M-3.500 14H3.500L0 18Z", "#ff9fb8", NO_STROKE) + snout(20)
      + dual2(drawCmd("M-18 17L-42 13M-18 22L-40 26", "#d9dcff", 1.500))
      + [-24, -12, 0, 12, 24].map(x => sharpness(`M${x} 30C${x + 9} 34 ${x + 6} 44 ${x} 47C${x - 6} 44 ${x - 9} 34 ${x} 30Z`, "#ff9fb8")).join("")
      + vertMap(25, 14),
    dragon: dual2(drawCmd("M-13-23C-17-34-27-35-28-46M-19-33C-27-31-31-35-35-40", M, 8) + drawCmd("M-13-23C-17-34-27-35-28-46M-19-33C-27-31-31-35-35-40", "#ffd260", 4.200)
        + [[-30, -12, 11], [-37, 3, 10], [-33, 18, 9]].map(([x, y, r]) => mixHash(x, y, r, "#f2fbff")).join(""))
      + sharpness("M0-28C21-28 33-13 32 3C40 12 38 33 20 37C12 40-12 40-20 37C-38 33-40 12-32 3C-33-13-21-28 0-28Z", "#6fd8ee")
      + gourd(0, 23, 23, 14, "#aeeefa")
      + dual2(gourd(-9, 16.500, 3, 2.400, M, NO_STROKE) + drawCmd("M-15 20C-30 20-34 34-45 28", "#ffd260", 3.200) + gourd(-13, -15, 8, 4, "#f2fbff", ' transform="rotate(-18 -13 -15)"'))
      + drawCmd("M-12 28Q0 36 12 28", M, 2.400) + sharpness("M-8 30.500L-5.500 35L-3.500 32Z", "#fff", NO_STROKE)
      + sharpness("M0-33L5-24H-5Z", "#ffd260")
      + second(14, -3, 6) + vertMap(24, 8),
    snake: gourd(0, 33, 37, 11.500, "#86bd55") + gourd(3, 23, 27, 10, "#9ccf62") + drawCmd("M-22 37q6 5 13 3M10 38q8 0 13-5", "#5e9038", 2.600)
      + sharpness("M-12 8C-12 20-10 28 2 28C14 28 16 18 12 8Z", "#9ccf62")
      + drawCmd("M0 15V25L-6 33M0 25L6 33", M, 5.200) + drawCmd("M0 15V25L-6 33M0 25L6 33", "#ff5570", 2.600)
      + sharpness("M0-33C21-33 31-20 30-6C29 10 17 19 0 19C-17 19-29 10-30-6C-31-20-21-33 0-33Z", "#aedb6e")
      + sharpness("M-30-14C-24-36 24-36 30-14C18-24-18-24-30-14Z", "#b46bd0") + [-14, 0, 14].map(x => mixHash(x, -26, 2.200, "#ffd9f5", NO_STROKE)).join("") + sharpness("M27-18C38-18 42-8 40 4C34 0 30-6 25-12Z", "#b46bd0")
      + dual2(gourd(-13.500, -5, 7.500, 8.500, "#ffe25c") + gourd(-13.500, -5, 2.200, 6.600, M, NO_STROKE) + mixHash(-11.500, -8.500, 2, "#fff", NO_STROKE) + mixHash(-4.500, 7, 1.500, M, NO_STROKE))
      + snout(11.500, 8) + vertMap(22, 5),
    horse: dual2(sharpness("M-24-16L-30-46L-8-28Z", "#c98a4b") + sharpness("M-21-21L-24-37L-13-27Z", "#ffb6a0", NO_STROKE))
      + sharpness("M18-27C40-24 46-2 38 14C46 18 44 30 34 34C36 20 28 14 24 4Z", "#6a3a1e")
      + sharpness("M0-30C19-30 27-17 24 0C22 12 23 17 23 24C23 36 13 43 0 43C-13 43-23 36-23 24C-23 17-22 12-24 0C-27-17-19-30 0-30Z", "#d89a58")
      + sharpness("M-4-27C-6-10-9 6-7 20H7C9 6 6-10 4-27Z", "#fff6e6", NO_STROKE)
      + gourd(0, 29, 20, 13.500, "#f4d8b8")
      + dual2(gourd(-8, 27, 3, 4.200, M, NO_STROKE))
      + drawCmd("M-8 36.500Q0 40 8 36.500", M, 2.200)
      + sharpness("M-16-25C-10-41 12-42 18-27C10-30 8-24 4-18C4-26-2-26-5-21C-6-27-11-28-16-25Z", "#6a3a1e")
      + second(13.500, -1, 4.800) + vertMap(19, 10),
    goat: dual2(sharpness("M-13-27C-30-47-50-32-45-14C-42-4-30-4-30-13C-36-14-38-23-31-28C-25-32-18-29-16-21Z", "#d0a867") + drawCmd("M-40-31l8 6M-46-21l10 1M-42-10l9-5", "#96713c", 2) + sharpness("M-25-7C-39-6-45 4-44 11C-35 12-28 6-23 2Z", "#f4ead6") + sharpness("M-29-3C-36-2-40 3-40 7C-35 7-31 3-28 1Z", "#ffb0c2", NO_STROKE))
      + sharpness("M-9 33C-9 44-3 46 0 49C3 46 9 44 9 33Z", "#e8dcc2")
      + sharpness("M0-28C18-28 27-14 25 3C24 21 14 37 0 37C-14 37-24 21-25 3C-27-14-18-28 0-28Z", "#fbf3e2")
      + [[-9, -26, 8], [0, -30, 9], [9, -26, 8]].map(([x, y, r]) => mixHash(x, y, r, "#fffaf0")).join("")
      + gourd(0, 24, 14, 11, "#ffd9cf")
      + sharpness("M-6 18H6L0 23Z", "#e8748c", NO_STROKE) + drawCmd("M0 23V27M-6 29Q0 26 0 27Q0 26 6 29", M, 2)
      + second(12, 1, 4.800) + vertMap(18, 13),
    monkey: dual2(mixHash(-33, 0, 13, "#a9672f") + mixHash(-33, 0, 7, "#f6cfa4", NO_STROKE))
      + mixHash(0, 2, 33, "#b97536")
      + sharpness("M-7-30C-5-44 8-46 12-38C6-38 6-34 7-30Z", "#b97536")
      + sharpness("M0-10C4-20 23-21 25-5C26 4 22 8 24 15C24 29 13 33 0 33C-13 33-24 29-24 15C-22 8-26 4-25-5C-23-21-4-20 0-10Z", "#fbdcb4")
      + dual2(mixHash(-2.800, 13, 1.700, M, NO_STROKE) + drawCmd("M-18-14Q-12-19-6-14", M, 2.400))
      + drawCmd("M-11 21Q0 31 11 21", M, 2.600) + drawCmd("M-25-18C-12-27 12-27 25-18", "#ffd260", 4.200) + mixHash(0, -24.500, 3.600, "#ff6a5c")
      + second(11.500, -1, 5) + vertMap(18, 14),
    rooster: sharpness("M-17-20C-27-33-16-44-8-35C-9-49 9-49 8-35C16-44 27-33 17-20Z", "#ff4b4b")
      + dual2(sharpness("M-24 14C-40 10-46 22-40 32C-34 24-28 26-20 26Z", "#e9772e"))
      + sharpness("M0-27C22-27 33-9 31 9C30 28 17 39 0 39C-17 39-30 28-31 9C-33-9-22-27 0-27Z", "#fff0cf")
      + sharpness("M-22 26C-12 34 12 34 22 26C18 39 8 43 0 41C-8 43-18 39-22 26Z", "#ff9a45")
      + sharpness("M-6 19C-13 24-10 36-3 33C0 31 0 27 0 23C0 27 0 31 3 33C10 36 13 24 6 19Z", "#ff4b4b")
      + sharpness("M-11 9C-5 4 5 4 11 9C7 14 3 18 0 21C-3 18-7 14-11 9Z", "#ffc234") + drawCmd("M-10 10.500Q0 14 10 10.500", M, 1.800)
      + second(14, -1, 5) + vertMap(21, 12),
    dog: sharpness("M0-30C21-30 32-13 31 6C31 26 17 37 0 37C-17 37-31 26-31 6C-32-13-21-30 0-30Z", "#e3ab64")
      + sharpness("M-4-29C-5-14-8-2-14 8C-22 20-16 36 0 36C16 36 22 20 14 8C8-2 5-14 4-29Z", "#fff4e0", NO_STROKE)
      + dual2(sharpness("M-20-27C-37-31-47-17-44 3C-43 14-33 17-29 9C-25-1-23-13-20-27Z", "#8a5530"))
      + sharpness("M-5 25C-5 37 5 37 5 25Z", "#ff6f86") + drawCmd("M0 26V31", "#c93f5a", 1.600)
      + gourd(0, 14, 7.500, 5.500, M, NO_STROKE) + mixHash(2.500, 12, 1.600, "#fff", NO_STROKE) + drawCmd("M0 19V23", M, 2.200) + snout(23, 8)
      + dual2(mixHash(-13, -12, 3.200, "#fff4e0", NO_STROKE))
      + second(13, 0, 5) + vertMap(22, 13),
    pig: dual2(sharpness("M-28-9C-41-22-41-40-33-40C-21-38-14-31-9-24Z", "#ee8ea4") + sharpness("M-28-17C-33-25-33-32-29-32C-24-30-20-27-17-23Z", "#ffc9d4", NO_STROKE))
      + sharpness("M0-28C24-28 37-11 36 7C35 27 20 37 0 37C-20 37-35 27-36 7C-37-11-24-28 0-28Z", "#ffb4c2")
      + gourd(0, 14, 16, 12.500, "#ff94aa")
      + dual2(gourd(-5.800, 14, 3, 4.800, "#8d3450", NO_STROKE))
      + drawCmd("M-7 30Q0 35 7 30", M, 2.400)
      + dual2(drawCmd("M-21-3Q-14-11-7-3", M, 3.400))
      + vertMap(23, 10),
    finale: Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30})" d="M0-18C10-27 8-38 0-47C-8-38-10-27 0-18Z" fill="${i % 2 ? "#ffd98a" : "#ffb3a0"}"/>`).join("")
      + mixHash(0, 0, 22, "#fff1d6") + sharpness("M0-17L4.800-4.800L17 0L4.800 4.800L0 17L-4.800 4.800L-17 0L-4.800-4.800Z", "#ffc24d", ' stroke-width="2"'),
  };

  /** bronze drum face as the wheel background: concentric rings, sawtooth ring, dotted ring and a twelve-point star pointing exactly at the twelve seats */
  const indoors = () => {
    const hoop = (r, thread, intro2) => `<circle r="${r}" fill="none" stroke="#e2b866" stroke-width="${thread}" opacity="${intro2}"/>`;
    const around = (n, f) => Array.from({ length: n }, (_, i) => f(i * 360 / n)).join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 200 200"><circle r="99" fill="#10142b" opacity=".82"/>`
      + hoop(98.500, 1.600, .9) + hoop(95, .6, .6)
      + around(72, g => `<path transform="rotate(${g})" d="M-4-95L0-90L4-95Z" fill="#e2b866" opacity=".32"/>`)
      + hoop(89, .6, .45) + hoop(62, .6, .45) + hoop(59, 1.200, .5)
      + around(48, g => `<circle transform="rotate(${g + 3.750})" cy="-55" r="1.100" fill="#e2b866" opacity=".5"/>`)
      + hoop(51, .6, .4)
      + around(12, g => `<path transform="rotate(${g})" d="M-7-24L0-50L7-24Z" fill="#e2b866" opacity=".26"/>`)
      + hoop(27, 1, .55) + "</svg>";
  };

  /** a complete image; usable as innerHTML or as a background image (via a data URL) */
  const svg = id => SHAPES[id] ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-52 -52 104 104" aria-hidden="true"><g stroke="${M}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round">${SHAPES[id]}</g></svg>` : "";
  /** CSS background image from an SVG snippet */
  const moonshade = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  const api = { svg, indoors, moonshade, co: Object.keys(SHAPES) };
  if (typeof module !== "undefined") module.exports = api; else root.HZodiac = api;
})(typeof self !== "undefined" ? self : this);
