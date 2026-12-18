# Jinfeng Wang — Personal Website

A static, multi-page robotics and computer-science academic portfolio built from `content.json` via `build.py`. The build generates **18 static HTML pages** (6 top-level pages, 7 project detail pages, 5 robot detail pages) plus a standalone single-file `preview.html`—no bundler, Node.js, or runtime framework required.

## Open locally

Serve the workspace over HTTP for native cross-document transitions:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/`. For offline file-system browsing without a server, open `preview.html`.

## Features & shortcuts

- **Streamlined two-rail layout**: Asymmetric editorial grid with expandable research threads and inline project summary drawers.
- **Interactive simulations & sketches**:
  - `index.html` — 6-DOF spherical-wrist inverse kinematics & pick-and-place simulation.
  - `projects/dynamic-manipulation.html` & `research.html` — illustrative action-timing feasibility under adjustable object speed and pipeline latency.
  - `projects/human-following.html` — synthetic 3D LiDAR point-cloud and ray-cast occlusion simulation.
  - `projects/lidar-toolkit.html` — illustrative nearest-timestamp matching schematic for asynchronous video and LiDAR streams.
- **Keyboard shortcuts**: Press `?` for shortcuts, `1`–`5` to jump between top-level pages, `T` to toggle light/dark theme, and `/` to focus search on the Work page.

## Media, models, CV, and contact

Photos and videos for all **5 platforms** (**AiMOGA Mornine**, **Unitree B2**, **PAL Robotics TIAGo++**, **Yahboom ROSMASTER X3**, and **Custom Mobile Manipulator (RoboMaster)**), lab photos (`assets/media/b2-rviz.jpg`, `assets/media/tiago-teleop.jpg`, `assets/media/robomaster-exchange.jpg`), MoveIt 2 simulation footage (`assets/media/robomaster-moveit.mp4`), and portraits live under `assets/media/` and are configured in `content.json`.

To add a `.glb` 3D model, public CV PDF, or public email later, place files in `assets/media/` and set `"models"`, `"cv"`, or `"email"` in `content.json`:

```json
{
  "models": {
    "robomaster-engineer": "assets/media/models/rm-custom.glb"
  },
  "cv": "assets/media/Jinfeng_Wang_CV.pdf",
  "email": "your-public-email@example.com"
}
```

When a `.glb` path in `"models"` exists on disk, `build.py` automatically renders an interactive 3D `<model-viewer>` stage (orbit, zoom, reset view, auto-rotate, and Photo/3D switcher when a photo is also present).

Then rebuild:

```bash
python3 build.py
```

## Deploy to GitHub Pages

Upload the repository (keeping `index.html`, `research.html`, `publications.html`, `about.html`, `projects/`, `robots/`, `assets/`, and `.nojekyll`) and enable GitHub Pages from the `main` branch root directory. All links are relative.
