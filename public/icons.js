"use strict";
// コース一覧の絵。48×48 の線画に、くすんだ色を1色だけ添える。
const ICONS = (() => {
  const rose = "#dcbcb0", sage = "#c8cdb5", ochre = "#dfcda2", blue = "#bcc8cd", mauve = "#cbbcc8";
  const path = (d, fill = "none", more = "") => `<path d="${d}" fill="${fill}" ${more}/>`;
  const circle = (x, y, r, fill = "none") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const petal = path("M24 24c-7-5-7-12-3-16l3 3 3-3c4 4 4 11-3 16z", rose);
  const star = path("M34.0 4.9L35.4 13.3L43.5 16.1L35.9 20.1L35.7 28.6L29.6 22.6L21.4 25.0L25.2 17.4L20.4 10.4L28.8 11.6z", ochre);
  return {
    あいす: path("M15 23l9 20 9-20z", ochre) + path("M19 32l7-9M22.500 39.500l8-11") + path("M13 23a11 11 0 0 1 22 0z", rose),
    かさ: path("M6 25a18 17 0 0 1 36 0q-4.500-4-9 0-4.500-4-9 0-4.500-4-9 0-4.500-4-9 0z", blue) + path("M24 8V5M24 24v14a4 4 0 0 1-8 0"),
    さくらんぼ: path("M16 27C18 18 24 11 31 8c2 7 3 14 2 21") + circle(16, 34, 7, rose) + circle(33, 36, 7, rose) + path("M31 8c4-3 9-2 12 2-5 3-9 2-12-2z"),
    つき: path("M30 7a17.500 17.500 0 1 0 11 24A15 15 0 0 1 30 7z", ochre) + path("M39 11v5M36.500 13.500h5"),
    ねこ: path("M10 21L11 8l9 6h8l9-6 1 13c2 11-4 19-14 19S8 32 10 21z", blue) + path("M18 24v2.500M30 24v2.500M22 31q1 1.5 2 0 1 1.5 2 0M4 27l7 1M4 33l7-1M44 27l-7 1M44 33l-7-1"),
    ほん: path("M24 14c-5-4-11-4-17-3v26c6-1 12-1 17 3z", sage) + path("M24 14c5-4 11-4 17-3v26c-6-1-12-1-17 3zM29 19q4-2 8-1.5M29 25q4-2 8-1.5"),
    めがね: circle(14, 28, 8, blue) + circle(34, 28, 8, blue) + path("M22 27q2-3 4 0M6 27l3-12q1-3 4-2M42 27l-3-12q-1-3-4-2"),
    やま: path("M4 39l15-26 9 14 4-6 12 18z", sage) + path("M14 22l5 3 4-6") + circle(36, 12, 4),
    りんご: path("M24 17c-4-4-15-3-15 8 0 9 6 16 10 16 2 0 3-1 5-1s3 1 5 1c4 0 10-7 10-16 0-11-11-12-15-8z", rose) + path("M24 17c0-4 1-7 4-10M14 24q0-4 3-5"),
    わっふる: circle(24, 24, 17, ochre) + path("M17 9v30M24 7v34M31 9v30M9 17h30M7 24h34M9 31h30"),
    ぶどう: [[15, 20], [24, 20], [33, 20], [19.5, 28], [28.5, 28], [24, 36]].map(([x, y]) => circle(x, y, 5, mauve)).join("") + path("M24 15V6M24 11c4-5 10-5 13-1-4 4-9 4-13 1z"),
    きゃんどる: path("M18 21h12v19H18z") + path("M24 5c5 6 4 11 0 11s-5-5 0-11z", ochre) + path("M24 16v5M10 40h28M18 26q3 4 5 0t7 0"),
    いえ: path("M12 20v20h24V20L24 10z") + path("M7 24L24 9l17 15") + path("M20 40V28h8v12z", rose) + path("M33 16V9"),
    さかな: path("M5 24c6-11 21-12 29-2l9-7v18l-9-7C26 36 11 35 5 24z", blue) + path("M19 17q4 7 0 14M12 22v1M26 22l4 2-4 2"),
    さくら: [0, 72, 144, 216, 288].map(turn => `<g transform="rotate(${turn} 24 25)">${petal}</g>`).join("") + circle(24, 25, 2, "#fffefb"),
    きっぷ: path("M5 14h38v6.500a3.500 3.500 0 0 0 0 7V34H5v-6.500a3.500 3.500 0 0 0 0-7z", ochre) + path("M31 15v18", "none", 'stroke-dasharray="2 3"') + path("M12 21h12M12 27h8"),
    てんき: circle(19, 18, 7, ochre) + path("M19 7V4M8 18H5M11 10L9 8M27 10l2-2") + path("M17 39a7 7 0 0 1 0-14 10 10 0 0 1 19-1 7.500 7.500 0 0 1 0 15z", "#fffefb"),
    おちゃ: path("M9 20h26v8a11 11 0 0 1-11 11h-4A11 11 0 0 1 9 28z", sage) + path("M35 23h2a5 5 0 0 1 0 10h-3M17 15q-3-3 0-6M26 15q-3-3 0-6M8 43h28"),
    かぎ: circle(15, 24, 9, ochre) + circle(12, 24, 1.5) + path("M24 24h19v7M36 24v5"),
    えんぴつ: path("M33 7l8 8-24 24-10 2 2-10z", rose) + path("M28 12l8 8M9 31l8 8"),
    もじ: path("M6 37l10-26 10 26M9.500 28h13") + circle(34, 30, 7, blue) + path("M41 22v15"),
    かれんだー: path("M8 12h32v28H8z", "#fffefb") + path("M8 12h32v8H8z", rose) + path("M16 8v7M32 8v7M15 27h3M23 27h3M31 27h3M15 34h3M23 34h3"),
    とけい: circle(24, 25, 17, blue) + path("M24 14v11l7 5M24 8V4"),
    きごう: circle(24, 24, 18, sage) + path("M19 19c0-7 10-7 10 0 0 4-5 4-5 9M24 34v.5"),
    おんぷ: path("M18 36V12l20-4v24") + circle(13, 36, 5, mauve) + circle(33, 32, 5, mauve),
    // 見出しと、練習の進み具合に添える絵
    ながれぼし: star + path("M17 26Q11 31 7 39M25 33Q20 37 17 43"),
    ほし: star,
  };
})();
