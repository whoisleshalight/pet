// Extracted premotio.com Hero runtime with local background and dynamic frame lighting.
// Source: https://premotio.com/_nuxt/CeRC1V7Q.js
// Original SHA-256: 7eed1274c465b857fefbfae86773775d46e0686f08e2b29909d1a064236b7fbe
// This third-party runtime is kept separate from the React integration.
var It = (e, t, n) => Math.min(n, Math.max(t, e)),
  G = (e, t, n) => e + (t - e) * n,
  Lt = (e, t, n) => {
    let r = It((n - e) / (t - e), 0, 1);
    return r * r * (3 - 2 * r);
  };
function Rt(e) {
  let t = e | 0;
  return () => {
    t = t + 1831565813 | 0;
    let e = t;
    return e = Math.imul(e ^ e >>> 15, e | 1), e ^= e + Math.imul(e ^ e >>> 7, e | 61), ((e ^ e >>> 14) >>> 0) / 4294967296;
  };
}
var Bt = (e, t) => e[0] * t[0] + e[1] * t[1] + e[2] * t[2],
  Vt = (e, t) => [e[1] * t[2] - e[2] * t[1], e[2] * t[0] - e[0] * t[2], e[0] * t[1] - e[1] * t[0]],
  Ht = (e, t) => [e[0] * t, e[1] * t, e[2] * t],
  Ut = e => Ht(e, 1 / Math.max(1e-12, Math.sqrt(Bt(e, e)))),
  Wt = (e, t) => [e[3] * t[0] + e[0] * t[3] + e[1] * t[2] - e[2] * t[1], e[3] * t[1] - e[0] * t[2] + e[1] * t[3] + e[2] * t[0], e[3] * t[2] + e[0] * t[1] - e[1] * t[0] + e[2] * t[3], e[3] * t[3] - e[0] * t[0] - e[1] * t[1] - e[2] * t[2]],
  Gt = e => {
    let t = Math.hypot(e[0], e[1], e[2], e[3]);
    return [e[0] / t, e[1] / t, e[2] / t, e[3] / t];
  };
function Kt(e, t) {
  let [n, r, i, a] = e,
    o = Ht(Vt([n, r, i], t), 2),
    s = Vt([n, r, i], o);
  return [t[0] + a * o[0] + s[0], t[1] + a * o[1] + s[1], t[2] + a * o[2] + s[2]];
}
function qt(e, t, n) {
  let [r, i, a] = [Math.cos(e / 2), Math.cos(t / 2), Math.cos(n / 2)],
    [o, s, c] = [Math.sin(e / 2), Math.sin(t / 2), Math.sin(n / 2)];
  return [o * i * a + r * s * c, r * s * a - o * i * c, r * i * c + o * s * a, r * i * a - o * s * c];
}
function Jt(e) {
  let t = Math.sqrt(Bt(e, e));
  if (t < 1e-9) return [0, 0, 0, 1];
  let n = Math.sin(t / 2) / t;
  return [e[0] * n, e[1] * n, e[2] * n, Math.cos(t / 2)];
}
function Yt(e, t, n) {
  let r = e[0] * t[0] + e[1] * t[1] + e[2] * t[2] + e[3] * t[3] < 0 ? -1 : 1;
  return Gt([0, 1, 2, 3].map(i => e[i] * (1 - n) + t[i] * r * n));
}
var Xt = 1e3,
  Zt = Math.PI * (3 - Math.sqrt(5)),
  Qt = .6,
  $t = .35,
  en = .55,
  tn = [.7, 1.2],
  nn = 50 * Math.PI / 180;
function an(e, t, n) {
  let r = Math.abs(e) - t;
  if (r <= 0) return [e, 0, 0];
  let i = Math.min(r / n, Math.PI / 2);
  return [Math.sign(e) * (t + n * Math.sin(i)), -n * (1 - Math.cos(i)), Math.sign(e) * i];
}
function on(e, t) {
  let [n, r, i] = an(e.middle, e.flat, e.radius),
    [a, o] = an(e.middle + t, e.flat, e.radius),
    [s, c] = [a - n, o - r],
    [l, u] = [Math.cos(i), Math.sin(i)];
  return [G(t, s * l - c * u, e.weight), G(0, s * u + c * l, e.weight)];
}
var sn = (e, t, n, r, i) => ({
  key: e,
  picture: t,
  at: n,
  q: r,
  size: i,
  bend: 0,
  axis: 0,
  flutter: 0,
  phase: 0,
  corner: 0,
  clip: 0,
  haze: 0,
  shape: null,
  tube: null
});
function cn(e, t) {
  return {
    ...sn(e.n, e.picture, [e.x / e.m, -e.y / e.m, Xt - Xt / e.m], e.q, t),
    bend: e.bend,
    axis: e.axis,
    flutter: e.flutter,
    phase: e.phase,
    ...(e.shows === void 0 ? {} : {
      shows: e.shows
    }),
    tube: e.toward < 1 ? {
      along: e.s,
      heading: e.angle,
      roll: e.roll,
      size: t,
      pushed: [e.pushed[0] / e.m, -e.pushed[1] / e.m],
      toward: e.toward
    } : null
  };
}
var fn = (e, t, n, r, i) => {
  let a = i * n * e.size / 2,
    [o, s] = e.drum ? on(e.drum, a) : [a, 0],
    c = Kt(e.q, [r * t * e.size / 2, o, s]);
  return [e.at[0] + c[0], e.at[1] + c[1], e.at[2] + c[2]];
};
function pn(e, t, n) {
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([r, i]) => fn(e, t, n, r, i));
}
export { Rt as nn, Ut as cn, Vt as Xt, Ht as on, Zt as Ut, G as tn, tn as Wt, It as Yt, en as Vt, nn as Gt, Xt as Ht, Wt as in, Jt as $t, qt as Qt, $t as qt, Qt as Kt, Lt as sn, Bt as Zt, Kt as an, Gt as rn, Yt as Jt, cn as zt, pn as It };
