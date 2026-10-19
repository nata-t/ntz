// The scan, as a shader.
//
// One plane covering the hero. Everything is computed in CSS pixels with
// the origin at the hero's top-left, so the DOM and the canvas agree.
//
//   below the line (paper)   the portrait printed as a 45° ink halftone
//   above the line (system)  the portrait as an 8×8 Bayer 1-bit dither
//   the band under the line  paper breaking into digital macroblocks:
//                            black blocks flip on, densest at the line,
//                            carrying the dither inside the photo and
//                            sparse noise everywhere else
//
// Halftone/dither constants mirror scripts/process-portrait.py so the
// static fallbacks read as the same print.

export const vertexShader = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const fragmentShader = /* glsl */ `
  precision highp float;

  uniform sampler2D uTex;
  uniform vec2 uTexSize;
  uniform vec2 uRes;      // canvas, CSS px
  uniform float uDpr;
  uniform vec4 uPhoto;    // photo box: x, y, w, h in CSS px
  uniform float uLine;    // scan line, CSS px from the top
  uniform float uPrint;   // 0..1, rows of the halftone printed so far
  uniform float uBand;    // depth of the conversion band, CSS px
  uniform float uCell;    // halftone cell, CSS px
  uniform float uPix;     // dither pixel, CSS px
  uniform vec3 uInk;
  uniform vec3 uSys;
  uniform vec3 uSysInk;

  // Recursive ordered-dither matrix: values in [0, 1).
  float bayer2(vec2 a) {
    a = floor(a);
    return fract(dot(a, vec2(0.5, a.y * 0.75)));
  }
  float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
  float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  // Tone (r) and cutout (a) at a CSS position, prefiltered by mip level.
  // Cover-fits the portrait into the photo box, anchored at the bottom
  // edge like the fallback <img>s (object-position: center bottom).
  vec4 tone(vec2 css, float lod) {
    vec2 uv = (css - uPhoto.xy) / uPhoto.zw;
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec4(1.0, 1.0, 1.0, 0.0);
    float boxAR = uPhoto.z / uPhoto.w;
    float texAR = uTexSize.x / uTexSize.y;
    if (boxAR > texAR) uv.y = 1.0 - (1.0 - uv.y) * (texAR / boxAR);
    else uv.x = 0.5 + (uv.x - 0.5) * (boxAR / texAR);
    return textureLod(uTex, vec2(uv.x, 1.0 - uv.y), lod);
  }

  void main() {
    vec2 css = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
    float d = css.y - uLine;  // > 0 means still paper
    float texelsPerPx = uTexSize.y / uPhoto.w;
    bool inPhoto = css.x >= uPhoto.x && css.x <= uPhoto.x + uPhoto.z &&
                   css.y >= uPhoto.y && css.y <= uPhoto.y + uPhoto.w;

    // ── Paper: halftone ─────────────────────────────────────────
    vec4 paper = vec4(0.0);
    if (inPhoto && d > 0.0) {
      const float ANG = 0.7853982;
      mat2 R = mat2(cos(ANG), sin(ANG), -sin(ANG), cos(ANG));
      vec2 q = R * css / uCell;
      vec2 cell = floor(q) + 0.5;
      vec2 center = (transpose(R) * cell) * uCell;
      vec4 t = tone(center, log2(max(uCell * texelsPerPx * 0.7, 1.0)));
      float ink = (1.0 - t.r) * t.a;
      float radius = sqrt(clamp(ink, 0.0, 1.0)) * 0.74;
      float edge = 0.9 / uCell;
      float cover = smoothstep(radius + edge, radius - edge, length(q - cell));
      // Without this an empty cell would still print a half-strength dot.
      cover *= clamp(radius * uCell, 0.0, 1.0);
      // The print head: rows appear top to bottom during the intro.
      float printed = uPrint * (uPhoto.w + 18.0);
      cover *= smoothstep(printed, printed - 6.0, css.y - uPhoto.y);
      paper = vec4(uInk * cover, cover);
    }

    // ── System: 1-bit dither ────────────────────────────────────
    vec2 pcell = floor(css / uPix);
    float lit = 0.0;
    if (inPhoto) {
      vec4 t = tone((pcell + 0.5) * uPix, log2(max(uPix * texelsPerPx, 1.0)));
      // Threshold at each cell's center so zero tone never lights a pixel.
      lit = step(bayer8(pcell) + 0.5 / 64.0, t.r * t.a);
    }
    vec4 sys = vec4(uSysInk * lit, lit);

    vec4 col;
    if (d <= 0.0) {
      col = sys;
    } else if (d >= uBand || uLine < 0.0) {
      // No band while the line is parked above the page (before the scan).
      col = paper;
    } else {
      // Macroblocks flip from paper to system, most of them near the line.
      float t = d / uBand;
      float r = hash(floor(css / (uPix * 4.0)));
      float flipped = step(t, r * r * r);
      float on = inPhoto ? lit : step(0.94, hash(pcell * 1.37)) * 0.8;
      vec4 block = vec4(mix(uSys, uSysInk, on), 1.0);
      col = mix(paper, block, flipped);
    }

    gl_FragColor = col;
  }
`;
