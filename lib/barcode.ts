// Code 128, set B: printable ASCII, one character to a symbol. The format
// nearly every scanner reads, with a mod-103 checksum so a partial read can't
// pass.

// Bar and space widths, in modules, for symbol values 0–106. Each symbol is
// 11 modules (bar first); 104 is Start B, 106 the 13-module stop.
const PATTERNS = (
  "212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 " +
  "221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 " +
  "221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 " +
  "212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 " +
  "231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 " +
  "231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 " +
  "314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 " +
  "112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 " +
  "111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 " +
  "214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 " +
  "114131 311141 411131 211412 211214 211232 2331112"
).split(" ");

const START_B = 104;
const STOP = 106;

/** Bar/space widths in modules, alternating and starting with a bar, for
 * printable ASCII text. No quiet zones; leave 10 modules each side. */
export function code128(text: string): number[] {
  const values = [START_B];
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (code < 32 || code > 126) throw new Error(`code128: "${ch}" is not printable ASCII`);
    values.push(code - 32);
  }
  // The start symbol and the first character both weigh 1.
  const check = values.reduce((sum, v, i) => sum + v * Math.max(i, 1), 0) % 103;
  values.push(check, STOP);
  return values.flatMap((v) => [...PATTERNS[v]!].map(Number));
}
