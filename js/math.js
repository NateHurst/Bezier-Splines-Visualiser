// math.js — Pure mathematical functions (2D + 3D Bezier, Catmull-Rom splines)

// ─── Combinatorics ────────────────────────────────────────────────────────────

const _binomCache = (() => {
  const c = [];
  for (let n = 0; n <= 10; n++) {
    c[n] = [];
    for (let k = 0; k <= n; k++)
      c[n][k] = (k === 0 || k === n) ? 1 : c[n-1][k-1] + c[n-1][k];
  }
  return c;
})();

function binomial(n, k) {
  if (k < 0 || k > n) return 0;
  if (n <= 10) return _binomCache[n][k];
  let r = 1;
  for (let i = 0; i < Math.min(k, n - k); i++) r = r * (n - i) / (i + 1);
  return Math.round(r);
}

// ─── Bernstein ────────────────────────────────────────────────────────────────

function bernstein(n, i, t) {
  return binomial(n, i) * Math.pow(t, i) * Math.pow(1 - t, n - i);
}

function allBernstein(n, t) {
  const v = [];
  for (let i = 0; i <= n; i++) v.push(bernstein(n, i, t));
  return v;
}

// ─── Bezier (works in 2D and 3D — z defaults to 0) ───────────────────────────

function evalBezier(points, t) {
  const n = points.length - 1;
  if (n < 0) return { x: 0, y: 0, z: 0 };
  if (n === 0) return { x: points[0].x, y: points[0].y, z: points[0].z || 0 };
  let x = 0, y = 0, z = 0;
  for (let i = 0; i <= n; i++) {
    const b = bernstein(n, i, t);
    x += b * points[i].x;
    y += b * points[i].y;
    z += b * (points[i].z || 0);
  }
  return { x, y, z };
}

// Returns all de Casteljau levels. Works for 3D points.
function deCasteljau(points, t) {
  const levels = [points.map(p => ({ x: p.x, y: p.y, z: p.z || 0 }))];
  let cur = levels[0];
  while (cur.length > 1) {
    const next = [];
    for (let i = 0; i < cur.length - 1; i++) {
      next.push({
        x: (1 - t) * cur[i].x + t * cur[i+1].x,
        y: (1 - t) * cur[i].y + t * cur[i+1].y,
        z: (1 - t) * (cur[i].z || 0) + t * (cur[i+1].z || 0),
      });
    }
    levels.push(next);
    cur = next;
  }
  return levels;
}

function bezierTangent(points, t) {
  const n = points.length - 1;
  if (n < 1) return { x: 0, y: 0, z: 0 };
  const d = [];
  for (let i = 0; i < n; i++) {
    d.push({
      x: n * (points[i+1].x - points[i].x),
      y: n * (points[i+1].y - points[i].y),
      z: n * ((points[i+1].z || 0) - (points[i].z || 0)),
    });
  }
  return evalBezier(d, t);
}

function sampleBezier(points, steps) {
  steps = steps || 200;
  const r = [];
  for (let i = 0; i <= steps; i++) r.push(evalBezier(points, i / steps));
  return r;
}

// ─── Catmull-Rom → Bezier segments (3D-aware) ────────────────────────────────

function catmullRomToSegments(knots, closed) {
  if (knots.length < 2) return [];
  const K = knots;
  const n = K.length;
  let ext;
  if (closed && n >= 3) {
    // Wrap: use last knot as phantom start, first two knots as phantom end
    ext = [K[n-1], ...K, K[0], K[1]];
  } else {
    ext = [
      { x: 2*K[0].x - K[1].x,         y: 2*K[0].y - K[1].y,         z: 2*(K[0].z||0) - (K[1].z||0) },
      ...K,
      { x: 2*K[n-1].x - K[n-2].x,     y: 2*K[n-1].y - K[n-2].y,     z: 2*(K[n-1].z||0) - (K[n-2].z||0) },
    ];
  }
  const segs = [];
  for (let i = 1; i < ext.length - 2; i++) {
    const [p0, p1, p2, p3] = [ext[i-1], ext[i], ext[i+1], ext[i+2]];
    segs.push([
      { x: p1.x, y: p1.y, z: p1.z||0 },
      { x: p1.x + (p2.x-p0.x)/6, y: p1.y + (p2.y-p0.y)/6, z: (p1.z||0) + ((p2.z||0)-(p0.z||0))/6 },
      { x: p2.x - (p3.x-p1.x)/6, y: p2.y - (p3.y-p1.y)/6, z: (p2.z||0) - ((p3.z||0)-(p1.z||0))/6 },
      { x: p2.x, y: p2.y, z: p2.z||0 },
    ]);
  }
  return segs;
}

function evalSpline(segments, globalT) {
  if (!segments.length) return null;
  const n = segments.length;
  const scaled = globalT * n;
  const segIdx = Math.min(Math.floor(scaled), n - 1);
  const localT = scaled - segIdx;
  return { point: evalBezier(segments[segIdx], localT), segIdx, localT };
}

// ─── 3D Camera Projection ─────────────────────────────────────────────────────

// Projects a 3D world point to 2D screen coords given camera yaw/pitch.
// cx, cy = canvas center (pivot).
function project3D(p, cam, cx, cy) {
  const cosY = Math.cos(cam.yaw),   sinY = Math.sin(cam.yaw);
  const cosP = Math.cos(cam.pitch), sinP = Math.sin(cam.pitch);
  // Translate to center
  const x = p.x - cx, y = p.y - cy, z = p.z || 0;
  // Yaw (around Y)
  const rx  =  x * cosY - z * sinY;
  const ry  =  y;
  const rz  =  x * sinY + z * cosY;
  // Pitch (around X)
  const rx2 = rx;
  const ry2 = ry * cosP - rz * sinP;
  const rz2 = ry * sinP + rz * cosP;
  // Perspective
  const fov   = 900 * (cam.zoom || 1);
  const scale = fov / (fov + rz2);
  return { x: cx + rx2 * scale, y: cy + ry2 * scale, z: rz2, scale };
}

// Inverse projection: screen (sx,sy) → world point on the camera-front plane (rz2=0).
// Returns a world-space {x,y,z} point that projects exactly to (sx,sy).
function unprojectFront(sx, sy, cam, cx, cy) {
  const cosY = Math.cos(cam.yaw), sinY = Math.sin(cam.yaw);
  const cosP = Math.cos(cam.pitch), sinP = Math.sin(cam.pitch);
  // At rz2=0, scale = fov/(fov+0) = 1
  const rx2 = sx - cx;
  const ry2 = sy - cy;
  // Inverse pitch
  const rx = rx2;
  const ry = ry2 * cosP;
  const rz = -ry2 * sinP;
  // Inverse yaw → world coords (center-relative)
  const wx = rx * cosY + rz * sinY;
  const wy = ry;
  const wz = -rx * sinY + rz * cosY;
  return { x: wx + cx, y: wy + cy, z: wz };
}

// World-space delta corresponding to a screen-space drag (ddx, ddy) at rz2=0.
function screenDeltaToWorld(ddx, ddy, cam) {
  const cosY = Math.cos(cam.yaw), sinY = Math.sin(cam.yaw);
  const cosP = Math.cos(cam.pitch), sinP = Math.sin(cam.pitch);
  // Same inverse as above but for a delta (no translation terms)
  const rx2 = ddx, ry2 = ddy;
  const rx = rx2, ry = ry2 * cosP, rz = -ry2 * sinP;
  return {
    x: rx * cosY + rz * sinY,
    y: ry,
    z: -rx * sinY + rz * cosY,
  };
}
