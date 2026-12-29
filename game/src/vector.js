// Tiny 2D vector helpers used by the physics and renderer.
export function add(a, b) { return { x: a.x + b.x, y: a.y + b.y }; }
export function sub(a, b) { return { x: a.x - b.x, y: a.y - b.y }; }
export function scale(a, s) { return { x: a.x * s, y: a.y * s }; }
export function len(a) { return Math.hypot(a.x, a.y); }
export function dot(a, b) { return a.x * b.x + a.y * b.y; }
export function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
export function unit(a) { const l = len(a) || 1; return { x: a.x / l, y: a.y / l }; }
export function perp(a) { return { x: -a.y, y: a.x }; }
