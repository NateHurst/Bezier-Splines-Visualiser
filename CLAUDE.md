# Bezier & Spline Visualizer — Design Overview

Interactive educational tool for Bezier curves and Catmull-Rom cubic splines.

## Running

Open `index.html` directly in a browser — no build step, no server needed.
Uses traditional `<script>` tags (not ES modules) to avoid file:// CORS restrictions.

## File Structure

```
index.html          Main page structure, loads CSS and JS
css/style.css       Dark theme, flex layout, controls
js/math.js          Pure math: Bernstein, de Casteljau, Catmull-Rom → Bezier
js/render.js        Canvas rendering functions (no state access)
js/app.js           Application state, event handling, render loop, UI wiring
```

Load order in index.html: `math.js` → `render.js` → `app.js`

## Two Modes

**Free Draw** — Focus on visual result
- Click canvas to add control/knot points
- Drag points to reshape curve in real time
- Right-click to delete a point
- Control polygon shown/hidden by toggle

**Math Mode** — Stress the mathematics
- De Casteljau construction overlay at parameter t
- Sidebar: t slider, Bernstein basis function mini-charts, formula display, current point coords
- Labels on all control points (P0, P1, ...) and de Casteljau intermediate points
- Tangent vector arrow at B(t)
- Animate button sweeps t from 0→1→0

## Two Curve Types

**Bezier** — Single polynomial curve
- Degree = number of control points − 1 (up to degree 7 in Free mode)
- Or fixed to Quadratic (3 pts) / Cubic (4 pts) via toolbar
- Bernstein polynomial basis: B(t) = Σ C(n,i)·tⁱ·(1-t)^(n-i)·Pᵢ

**Spline (Catmull-Rom)** — Piecewise cubic passing through all knot points
- Converts to cubic Bezier segments via: B₁ = P₁ + (P₂-P₀)/6, B₂ = P₂ − (P₃-P₁)/6
- C1 continuous at knots
- Math Mode shows de Casteljau on the active segment under current t

## State Shape (app.js)

```js
{
  mode: 'free' | 'math',
  curveType: 'bezier' | 'spline',
  degreeMode: 'quadratic' | 'cubic' | 'free',
  points: [{x, y}],       // control or knot points
  segments: [],            // computed Bezier segments for splines
  t: 0.5,                  // Math Mode parameter
  animating: false,
  animDir: 1,
  draggingIndex: -1,
  hoverIndex: -1,
  showPolygon: true,
  showLabels: true,
  showTangent: false,
}
```

## Color Scheme

| Element                  | Color      |
|--------------------------|------------|
| Canvas background        | `#161b22`  |
| Curve                    | `#00d2ff`  |
| Curve glow               | `rgba(0,210,255,0.18)` |
| Control polygon          | `rgba(255,255,255,0.22)` |
| Control points           | `#ff7b00`  |
| Hover                    | `#ffaa44`  |
| De Casteljau level 1     | `#ff4455`  |
| De Casteljau level 2     | `#44ff88`  |
| De Casteljau level 3     | `#4488ff`  |
| Final point B(t)         | `#ffffff`  |
| Tangent vector           | `#ffe033`  |

## Extending

- **New curve type**: add math in `math.js`, rendering in `render.js`, UI toggle in `index.html` + `app.js`
- **New display overlay**: add to state, handle in `render()` / `renderOverlay()`, add checkbox in toolbar
- **Mobile/touch**: `interaction.js` touchstart/touchmove/touchend mirror mouse events using `e.touches[0]`
