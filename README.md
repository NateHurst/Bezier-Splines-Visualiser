# Bézier & Splines Visualiser

An interactive browser tool I built while studying Bézier curves and Catmull-Rom splines in a numerical analysis class. I wanted something I could actually play with to build intuition for the maths, so I made this with Claude as the coding tool.

> **This project was built entirely using [Claude](https://claude.ai) as a hands-on visualisation aid for learning curve mathematics — not just generated code, but an actual back-and-forth process of exploring the concepts visually.**

## What it does

- **Free Draw** — click the canvas to place control points and watch the curve form in real time; drag to reshape, right-click to delete
- **Math Mode** — scrub the *t* parameter to see the de Casteljau construction step by step, Bernstein basis function charts, and the live formula
- **Bézier curves** — quadratic, cubic, or free-degree (up to degree 7)
- **Catmull-Rom splines** — piecewise cubic that passes through every knot point, C¹ continuous
- **3D mode** — rotate the camera, constrain point dragging to XY / XZ / YZ planes
- **Font designer** — draw custom letterforms using your own curves; preview full words
- **Examples** — racetrack, figure-8, heart, and wave loaded with one click
- **Undo / redo**, light/dark theme, animated marker along any curve

## Running it

Just open `index.html` in a browser — no build step, no server needed.
