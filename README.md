# Jinfeng Wang — Personal Website

A static, multi-page robotics and computer-science website designed in a Swiss Editorial × Lab Notebook style. All 15 pages are generated into plain HTML from `content.json` via `build.py`—no bundler, Node.js, or runtime framework required.

## Open locally

Serve the workspace over HTTP for native cross-document transitions:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/`. For offline file-system browsing without a server, open `preview.html`.

## Features & shortcuts

- **Streamlined two-rail layout**: Asymmetric editorial grid with expandable research threads and inline *Peek* drawers on project rows.
- **Interactive lab sketches**:
  - `projects/dynamic-manipulation.html` — action-timing feasibility under object velocity and pipeline latency.
  - `projects/robomaster.html` — 2D pointer-draggable suction-grasp offset & clearance envelope.
  - `projects/lidar-toolkit.html` — nearest-timestamp pairing tolerance for 30 Hz video vs. irregular LiDAR.
- **Keyboard shortcuts**: Press `?` for shortcuts, `1`–`5` to jump between top-level pages, `T` to toggle light/dark theme, and `/` to focus search on the Work page.

## Adding real photos, `.glb` 3D models, CV, and email

Official public product photos for **AiMOGA Mornine**, **Unitree B2**, **PAL Robotics TIAGo**, and **Yahboom ROSMASTER X3** are stored under `assets/media/robots/`. **Custom Mobile Manipulator (RM)** (`robomaster-engineer`) is intentionally reserved so you can drop in your own photograph or `.glb` 3D model when ready.

To add or replace media, a `.glb` 3D model, a CV PDF, or a public email, place files in `assets/media/` and merge into `content.json`:

```json
{
  "portrait": "assets/media/portrait.jpg",
  "portrait_alt": "Jinfeng Wang",
  "about_photos": [
    {"path": "assets/media/lab-photo.jpg", "alt": "In the lab", "caption": "Lab photo"}
  ],
  "media": {
    "robomaster-engineer": "assets/media/robots/rm-custom.jpg"
  },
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

Upload the repository (excluding build scripts if desired, or keeping `index.html`, `research.html`, `publications.html`, `about.html`, `projects/`, `robots/`, `assets/`, and `.nojekyll`) and enable GitHub Pages from the root directory. All links are relative.
