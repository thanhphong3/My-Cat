/* Art of the twelve zodiac animals for the chapter wheel: heads facing forward, drawn as SVG in a -50..50 box, colors following the in-game 3D bodies.
   Just strings, nothing touches the screen. "ket" is the twelve-petal lotus in the middle of the wheel. */
(function (root) {
  const M = "#0b0e1c";
  const net = (d, fill, them = "") => `<path d="${d}" fill="${fill}"${them}/>`;
  const tron = (x, y, r, fill, them = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${them}/>`;
  const bau = (x, y, rx, ry, fill, them = "") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${them}/>`;
  const ve = (d, mau = M, day = 2.6) => `<path d="${d}" fill="none" stroke="${mau}" stroke-width="${day}"/>`;
  const KHONG = ' stroke="none"';
  /** left half, mirrored to the right: ears, horns, whiskers... only need drawing once */
  const doi = s => `${s}<g transform="scale(-1 1)">${s}</g>`;
  const mat = (x, y, r = 4.6) => bau(x, y, r, r * 1.22, M, KHONG) + tron(x + r * .34, y - r * .46, r * .38, "#fff", KHONG) + tron(x - r * .3, y + r * .5, r * .18, "#fff", KHONG);
  const hai = (x, y, r) => mat(-x, y, r) + mat(x, y, r);
  const ma = (x, y) => doi(bau(-x, y, 6, 3.6, "#ff6f88", ' opacity=".5" stroke="none"'));
  const mom = (y, w = 5) => ve(`M${-w} ${y}Q${-w / 2} ${y + 4} 0 ${y}Q${w / 2} ${y + 4} ${w} ${y}`, M, 2.2);

  const HINH = {
    ty: doi(tron(-25, -20, 18, "#b9b2cc") + tron(-25, -20, 10, "#ffb0c2", KHONG))
      + net("M0-24C21-24 34-7 31 12C28 29 15 37 0 37C-15 37-28 29-31 12C-34-7-21-24 0-24Z", "#cfc9de")
      + bau(0, 21, 15, 11.5, "#fbf6ef")
      + doi(ve("M-13 18L-34 14M-13 23L-33 25", M, 1.6))
      + net("M-3.6 22H3.600V30C3.600 31-3.600 31-3.600 30Z", "#fff") + ve("M0 22V30", M, 1.4)
      + bau(0, 14, 5.2, 3.8, "#ff7d9c") + mom(19.500)
      + hai(13, 1, 5) + ma(21, 13),
    suu: doi(net("M-18-19C-35-18-46-30-41-46C-33-34-23-33-11-29Z", "#f5e6c2") + net("M-25-8C-37-14-48-9-48-2C-40 4-32 3-25 1Z", "#8da2cc") + net("M-30-6C-37-9-42-7-43-3C-38 0-33 0-30-1Z", "#ffb0c2", KHONG))
      + net("M-25-21C-13-30 13-30 25-21C33-7 30 17 21 31C11 41-11 41-21 31C-30 17-33-7-25-21Z", "#a9bce4")
      + net("M-9-26C-6-17-2-19 0-14C2-19 6-17 9-26C3-30-3-30-9-26Z", "#6c80ad")
      + bau(0, 22, 20, 14, "#f0ddd4")
      + doi(bau(-8, 20, 3.4, 4.2, M, KHONG))
      + ve("M-8 30Q0 35 8 30", M, 2.2) + ve("M-6 33C-9 45 9 45 6 33", "#f2bb3f", 3.2)
      + hai(12.500, -1, 4.8) + ma(21, 9),
    dan: doi(tron(-24, -23, 13, "#f59a2e") + tron(-24, -23, 6.500, "#ffe9c4", KHONG))
      + net("M0-31C25-31 39-12 37 6L44 14L34 16C30 31 16 38 0 38C-16 38-30 31-34 16L-44 14L-37 6C-39-12-25-31 0-31Z", "#ffa838")
      + net("M-3.500-31L0-17L3.500-31Z", M, KHONG)
      + doi(net("M-17-28L-9-17L-10-30Z", M, KHONG) + net("M-37-1L-24 2L-37 6Z", M, KHONG))
      + doi(bau(-9, 22, 11.500, 9.500, "#fff7e6", KHONG))
      + bau(0, 29, 8, 5.500, "#fff7e6", KHONG)
      + net("M-6 13H6L0 20Z", "#d9566f") + mom(23.500, 6)
      + doi(ve("M-13 23L-31 22M-13 27L-29 30", M, 1.500) + ve("M-20-10L-7-7", M, 3.200))
      + hai(13.500, 1, 5) + ma(25, 12),
    mao: doi(net("M-33-4L-37-43L-9-25Z", "#343964") + net("M-30-13L-31.500-34L-16-23Z", "#ff9fb8", KHONG))
      + net("M0-28C23-28 36-12 36 6C36 24 20 34 0 34C-20 34-36 24-36 6C-36-12-23-28 0-28Z", "#3b4173")
      + [[0, -20], [-7, -16], [7, -16], [-3.500, -10.500], [3.500, -10.500]].map(([x, y]) => tron(x, y, 2, "#fff1c9", KHONG)).join("")
      + doi(bau(-14, 3, 8.500, 10, "#5ff0cc") + bau(-14, 3, 3.200, 7.800, M, KHONG) + tron(-11.500, -1, 2.400, "#fff", KHONG))
      + net("M-3.500 14H3.500L0 18Z", "#ff9fb8", KHONG) + mom(20)
      + doi(ve("M-18 17L-42 13M-18 22L-40 26", "#d9dcff", 1.500))
      + [-24, -12, 0, 12, 24].map(x => net(`M${x} 30C${x + 9} 34 ${x + 6} 44 ${x} 47C${x - 6} 44 ${x - 9} 34 ${x} 30Z`, "#ff9fb8")).join("")
      + ma(25, 14),
    thin: doi(ve("M-13-23C-17-34-27-35-28-46M-19-33C-27-31-31-35-35-40", M, 8) + ve("M-13-23C-17-34-27-35-28-46M-19-33C-27-31-31-35-35-40", "#ffd260", 4.200)
        + [[-30, -12, 11], [-37, 3, 10], [-33, 18, 9]].map(([x, y, r]) => tron(x, y, r, "#f2fbff")).join(""))
      + net("M0-28C21-28 33-13 32 3C40 12 38 33 20 37C12 40-12 40-20 37C-38 33-40 12-32 3C-33-13-21-28 0-28Z", "#6fd8ee")
      + bau(0, 23, 23, 14, "#aeeefa")
      + doi(bau(-9, 16.500, 3, 2.400, M, KHONG) + ve("M-15 20C-30 20-34 34-45 28", "#ffd260", 3.200) + bau(-13, -15, 8, 4, "#f2fbff", ' transform="rotate(-18 -13 -15)"'))
      + ve("M-12 28Q0 36 12 28", M, 2.400) + net("M-8 30.500L-5.500 35L-3.500 32Z", "#fff", KHONG)
      + net("M0-33L5-24H-5Z", "#ffd260")
      + hai(14, -3, 6) + ma(24, 8),
    ti: bau(0, 33, 37, 11.500, "#86bd55") + bau(3, 23, 27, 10, "#9ccf62") + ve("M-22 37q6 5 13 3M10 38q8 0 13-5", "#5e9038", 2.600)
      + net("M-12 8C-12 20-10 28 2 28C14 28 16 18 12 8Z", "#9ccf62")
      + ve("M0 15V25L-6 33M0 25L6 33", M, 5.200) + ve("M0 15V25L-6 33M0 25L6 33", "#ff5570", 2.600)
      + net("M0-33C21-33 31-20 30-6C29 10 17 19 0 19C-17 19-29 10-30-6C-31-20-21-33 0-33Z", "#aedb6e")
      + net("M-30-14C-24-36 24-36 30-14C18-24-18-24-30-14Z", "#b46bd0") + [-14, 0, 14].map(x => tron(x, -26, 2.200, "#ffd9f5", KHONG)).join("") + net("M27-18C38-18 42-8 40 4C34 0 30-6 25-12Z", "#b46bd0")
      + doi(bau(-13.500, -5, 7.500, 8.500, "#ffe25c") + bau(-13.500, -5, 2.200, 6.600, M, KHONG) + tron(-11.500, -8.500, 2, "#fff", KHONG) + tron(-4.500, 7, 1.500, M, KHONG))
      + mom(11.500, 8) + ma(22, 5),
    ngo: doi(net("M-24-16L-30-46L-8-28Z", "#c98a4b") + net("M-21-21L-24-37L-13-27Z", "#ffb6a0", KHONG))
      + net("M18-27C40-24 46-2 38 14C46 18 44 30 34 34C36 20 28 14 24 4Z", "#6a3a1e")
      + net("M0-30C19-30 27-17 24 0C22 12 23 17 23 24C23 36 13 43 0 43C-13 43-23 36-23 24C-23 17-22 12-24 0C-27-17-19-30 0-30Z", "#d89a58")
      + net("M-4-27C-6-10-9 6-7 20H7C9 6 6-10 4-27Z", "#fff6e6", KHONG)
      + bau(0, 29, 20, 13.500, "#f4d8b8")
      + doi(bau(-8, 27, 3, 4.200, M, KHONG))
      + ve("M-8 36.500Q0 40 8 36.500", M, 2.200)
      + net("M-16-25C-10-41 12-42 18-27C10-30 8-24 4-18C4-26-2-26-5-21C-6-27-11-28-16-25Z", "#6a3a1e")
      + hai(13.500, -1, 4.800) + ma(19, 10),
    mui: doi(net("M-13-27C-30-47-50-32-45-14C-42-4-30-4-30-13C-36-14-38-23-31-28C-25-32-18-29-16-21Z", "#d0a867") + ve("M-40-31l8 6M-46-21l10 1M-42-10l9-5", "#96713c", 2) + net("M-25-7C-39-6-45 4-44 11C-35 12-28 6-23 2Z", "#f4ead6") + net("M-29-3C-36-2-40 3-40 7C-35 7-31 3-28 1Z", "#ffb0c2", KHONG))
      + net("M-9 33C-9 44-3 46 0 49C3 46 9 44 9 33Z", "#e8dcc2")
      + net("M0-28C18-28 27-14 25 3C24 21 14 37 0 37C-14 37-24 21-25 3C-27-14-18-28 0-28Z", "#fbf3e2")
      + [[-9, -26, 8], [0, -30, 9], [9, -26, 8]].map(([x, y, r]) => tron(x, y, r, "#fffaf0")).join("")
      + bau(0, 24, 14, 11, "#ffd9cf")
      + net("M-6 18H6L0 23Z", "#e8748c", KHONG) + ve("M0 23V27M-6 29Q0 26 0 27Q0 26 6 29", M, 2)
      + hai(12, 1, 4.800) + ma(18, 13),
    than: doi(tron(-33, 0, 13, "#a9672f") + tron(-33, 0, 7, "#f6cfa4", KHONG))
      + tron(0, 2, 33, "#b97536")
      + net("M-7-30C-5-44 8-46 12-38C6-38 6-34 7-30Z", "#b97536")
      + net("M0-10C4-20 23-21 25-5C26 4 22 8 24 15C24 29 13 33 0 33C-13 33-24 29-24 15C-22 8-26 4-25-5C-23-21-4-20 0-10Z", "#fbdcb4")
      + doi(tron(-2.800, 13, 1.700, M, KHONG) + ve("M-18-14Q-12-19-6-14", M, 2.400))
      + ve("M-11 21Q0 31 11 21", M, 2.600) + ve("M-25-18C-12-27 12-27 25-18", "#ffd260", 4.200) + tron(0, -24.500, 3.600, "#ff6a5c")
      + hai(11.500, -1, 5) + ma(18, 14),
    dau: net("M-17-20C-27-33-16-44-8-35C-9-49 9-49 8-35C16-44 27-33 17-20Z", "#ff4b4b")
      + doi(net("M-24 14C-40 10-46 22-40 32C-34 24-28 26-20 26Z", "#e9772e"))
      + net("M0-27C22-27 33-9 31 9C30 28 17 39 0 39C-17 39-30 28-31 9C-33-9-22-27 0-27Z", "#fff0cf")
      + net("M-22 26C-12 34 12 34 22 26C18 39 8 43 0 41C-8 43-18 39-22 26Z", "#ff9a45")
      + net("M-6 19C-13 24-10 36-3 33C0 31 0 27 0 23C0 27 0 31 3 33C10 36 13 24 6 19Z", "#ff4b4b")
      + net("M-11 9C-5 4 5 4 11 9C7 14 3 18 0 21C-3 18-7 14-11 9Z", "#ffc234") + ve("M-10 10.500Q0 14 10 10.500", M, 1.800)
      + hai(14, -1, 5) + ma(21, 12),
    tuat: net("M0-30C21-30 32-13 31 6C31 26 17 37 0 37C-17 37-31 26-31 6C-32-13-21-30 0-30Z", "#e3ab64")
      + net("M-4-29C-5-14-8-2-14 8C-22 20-16 36 0 36C16 36 22 20 14 8C8-2 5-14 4-29Z", "#fff4e0", KHONG)
      + doi(net("M-20-27C-37-31-47-17-44 3C-43 14-33 17-29 9C-25-1-23-13-20-27Z", "#8a5530"))
      + net("M-5 25C-5 37 5 37 5 25Z", "#ff6f86") + ve("M0 26V31", "#c93f5a", 1.600)
      + bau(0, 14, 7.500, 5.500, M, KHONG) + tron(2.500, 12, 1.600, "#fff", KHONG) + ve("M0 19V23", M, 2.200) + mom(23, 8)
      + doi(tron(-13, -12, 3.200, "#fff4e0", KHONG))
      + hai(13, 0, 5) + ma(22, 13),
    hoi: doi(net("M-28-9C-41-22-41-40-33-40C-21-38-14-31-9-24Z", "#ee8ea4") + net("M-28-17C-33-25-33-32-29-32C-24-30-20-27-17-23Z", "#ffc9d4", KHONG))
      + net("M0-28C24-28 37-11 36 7C35 27 20 37 0 37C-20 37-35 27-36 7C-37-11-24-28 0-28Z", "#ffb4c2")
      + bau(0, 14, 16, 12.500, "#ff94aa")
      + doi(bau(-5.800, 14, 3, 4.800, "#8d3450", KHONG))
      + ve("M-7 30Q0 35 7 30", M, 2.400)
      + doi(ve("M-21-3Q-14-11-7-3", M, 3.400))
      + ma(23, 10),
    ket: Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30})" d="M0-18C10-27 8-38 0-47C-8-38-10-27 0-18Z" fill="${i % 2 ? "#ffd98a" : "#ffb3a0"}"/>`).join("")
      + tron(0, 0, 22, "#fff1d6") + net("M0-17L4.800-4.800L17 0L4.800 4.800L0 17L-4.800 4.800L-17 0L-4.800-4.800Z", "#ffc24d", ' stroke-width="2"'),
  };

  /** bronze drum face as the wheel background: concentric rings, sawtooth ring, dotted ring and a twelve-point star pointing exactly at the twelve seats */
  const trong = () => {
    const vong = (r, day, mo) => `<circle r="${r}" fill="none" stroke="#e2b866" stroke-width="${day}" opacity="${mo}"/>`;
    const quanh = (n, f) => Array.from({ length: n }, (_, i) => f(i * 360 / n)).join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 200 200"><circle r="99" fill="#10142b" opacity=".82"/>`
      + vong(98.500, 1.600, .9) + vong(95, .6, .6)
      + quanh(72, g => `<path transform="rotate(${g})" d="M-4-95L0-90L4-95Z" fill="#e2b866" opacity=".32"/>`)
      + vong(89, .6, .45) + vong(62, .6, .45) + vong(59, 1.200, .5)
      + quanh(48, g => `<circle transform="rotate(${g + 3.750})" cy="-55" r="1.100" fill="#e2b866" opacity=".5"/>`)
      + vong(51, .6, .4)
      + quanh(12, g => `<path transform="rotate(${g})" d="M-7-24L0-50L7-24Z" fill="#e2b866" opacity=".26"/>`)
      + vong(27, 1, .55) + "</svg>";
  };

  /** a complete image; usable as innerHTML or as a background image (via a data URL) */
  const svg = id => HINH[id] ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-52 -52 104 104" aria-hidden="true"><g stroke="${M}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round">${HINH[id]}</g></svg>` : "";
  /** CSS background image from an SVG snippet */
  const anh = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  const api = { svg, trong, anh, co: Object.keys(HINH) };
  if (typeof module !== "undefined") module.exports = api; else root.HConGiap = api;
})(typeof self !== "undefined" ? self : this);
