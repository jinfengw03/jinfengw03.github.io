#!/usr/bin/env python3
"""Build the static website and self-contained preview.html from content.json."""
from pathlib import Path
from html import escape
import json
import re
import posixpath
import base64
import mimetypes

ROOT = Path(__file__).resolve().parent
DATA = json.loads((ROOT / 'content.json').read_text(encoding='utf-8'))
PROJECTS = DATA['projects']
ROBOTS = DATA['robots']
PAPERS = DATA['papers']
P = {p['slug']: p for p in PROJECTS}
R = {r['slug']: r for r in ROBOTS}

ROUTES = {
    'home': 'index.html',
    'research': 'research.html',
    'projects': 'projects/index.html',
    'robots': 'robots/index.html',
    'publications': 'publications.html',
    'about': 'about.html',
}
ROUTES.update({f'project/{p["slug"]}': f'projects/{p["slug"]}.html' for p in PROJECTS})
ROUTES.update({f'robot/{r["slug"]}': f'robots/{r["slug"]}.html' for r in ROBOTS})

NAV = [
    ('projects', 'Work'),
    ('robots', 'Robots'),
    ('publications', 'Papers'),
    ('about', 'About'),
]

GITHUB = DATA['github']
SCHOLAR = DATA.get('scholar', '')
LINKEDIN = DATA.get('linkedin', '')
EMAIL = DATA.get('email', '')
NAME = DATA['name']
PAGES = {}

ARROW = '<span class="arrow" aria-hidden="true">→</span>'
BRAND_MARK = (
    '<svg viewBox="0 0 16 16" aria-hidden="true">'
    '<rect x="2.5" y="2.5" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.3"/>'
    '<path d="M8 0.5v2M8 13.5v2M0.5 8h2M13.5 8h2" stroke="currentColor" stroke-width="1.3"/>'
    '<rect x="6.6" y="6.6" width="2.8" height="2.8" fill="var(--accent)"/>'
    '</svg>'
)
GITHUB_ICON = (
    '<svg viewBox="0 0 24 24" aria-hidden="true">'
    '<path d="M9 19c-4.3 1.3-4.3-2.2-6-2.7m12 5.2v-3.4a3 3 0 0 0-.8-2.3c2.7-.3 5.5-1.3 5.5-6a4.7 4.7 0 0 0-1.3-3.3 4.4 4.4 0 0 0-.1-3.3s-1.1-.3-3.5 1.3a12.1 12.1 0 0 0-6.2 0C6.2 2.9 5.1 3.2 5.1 3.2A4.4 4.4 0 0 0 5 6.5a4.7 4.7 0 0 0-1.3 3.3c0 4.7 2.8 5.7 5.5 6A3.1 3.1 0 0 0 8.4 18v3.5"/>'
    '</svg>'
)
SCHOLAR_ICON = (
    '<svg viewBox="0 0 24 24" aria-hidden="true">'
    '<path d="M2 10l10-5 10 5-10 5-10-5Z"/>'
    '<path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/>'
    '<path d="M22 10v5"/>'
    '</svg>'
)
LINKEDIN_ICON = (
    '<svg viewBox="0 0 24 24" aria-hidden="true">'
    '<rect x="3" y="3" width="18" height="18" rx="2.5"/>'
    '<path d="M8 11v5M8 8.2v.1M12 16v-3a2 2 0 1 1 4 0v3M12 11v5"/>'
    '</svg>'
)
MAIL_ICON = (
    '<svg viewBox="0 0 24 24" aria-hidden="true">'
    '<rect x="3" y="5" width="18" height="14" rx="2"/>'
    '<path d="m3 7 9 6 9-6"/>'
    '</svg>'
)
CV_ICON = (
    '<svg viewBox="0 0 24 24" aria-hidden="true">'
    '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/>'
    '<path d="M14 3v6h6M8 13h8M8 17h5"/>'
    '</svg>'
)
MOON = (
    '<svg class="moon" viewBox="0 0 24 24" aria-hidden="true">'
    '<path d="M20.8 14A8.8 8.8 0 0 1 10 3.2 8.8 8.8 0 1 0 20.8 14Z"/>'
    '</svg>'
)
SUN = (
    '<svg class="sun" viewBox="0 0 24 24" aria-hidden="true">'
    '<circle cx="12" cy="12" r="4"/>'
    '<path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/>'
    '</svg>'
)
MENU = (
    '<svg viewBox="0 0 24 24" aria-hidden="true">'
    '<path d="M4 7h16M4 12h16M4 17h16"/>'
    '</svg>'
)
SEARCH = (
    '<svg viewBox="0 0 24 24" aria-hidden="true">'
    '<circle cx="10.7" cy="10.7" r="6.2"/>'
    '<path d="m15.3 15.3 5 5"/>'
    '</svg>'
)
FONTS_LINK = (
    '<link rel="preconnect" href="https://fonts.googleapis.com">'
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap">'
)
MODEL_VIEWER_SCRIPT = '<script type="module" src="https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js"></script>'


def e(s):
    return escape(str(s), quote=True)


def href(route, target):
    return posixpath.relpath(ROUTES[target], posixpath.dirname(ROUTES[route]) or '.')


def asset(route, path):
    return posixpath.relpath(path, posixpath.dirname(ROUTES[route]) or '.')


def a(route, target, label, cls='', raw=False, more=''):
    cls_attr = f' class="{cls}"' if cls else ''
    more_attr = f' {more}' if more else ''
    inner = label if raw else e(label)
    return f'<a href="{e(href(route, target))}" data-route="{e(target)}"{cls_attr}{more_attr}>{inner}</a>'


def ext(url, label, cls='', raw=False, more=''):
    cls_attr = f' class="{cls}"' if cls else ''
    more_attr = f' {more}' if more else ''
    inner = label if raw else e(label)
    return f'<a href="{e(url)}" target="_blank" rel="noopener noreferrer"{cls_attr}{more_attr}>{inner}</a>'


def available_file(path):
    return bool(path and (ROOT / path).is_file() and (ROOT / path).resolve().is_relative_to(ROOT))


def real_media(slug):
    path = DATA.get('media', {}).get(slug, '')
    return path if available_file(path) else ''


def real_model(slug):
    path = DATA.get('models', {}).get(slug, '')
    return path if available_file(path) else ''


def img(route, path, alt, cls='', loading='lazy', style=''):
    cls_attr = f' class="{e(cls)}"' if cls else ''
    style_attr = f' style="{e(style)}"' if style else ''
    return f'<img src="{e(asset(route, path))}" data-asset="{e(path)}" alt="{e(alt)}" loading="{loading}"{cls_attr}{style_attr}>'


def media_img(route, item, loading='lazy'):
    path = real_media(item['slug'])
    if not path:
        return ''
    fit = 'fit-contain' if item.get('media_fit') == 'contain' else 'fit-cover'
    pos = f'object-position: {item["media_pos"]};' if item.get('media_pos') else ''
    return img(route, path, item['title'], fit, loading=loading, style=pos)


def head(route, active):
    nav_links = ''.join(
        a(route, t, label, more=('aria-current="page"' if t == active else ''))
        for t, label in NAV
    )
    scholar_link = ext(SCHOLAR, SCHOLAR_ICON, 'icon-link', raw=True, more='aria-label="Google Scholar profile" title="Google Scholar"') if SCHOLAR else ''
    gh_link = ext(GITHUB, GITHUB_ICON, 'icon-link', raw=True, more='aria-label="GitHub profile" title="GitHub"') if GITHUB else ''
    li_link = ext(LINKEDIN, LINKEDIN_ICON, 'icon-link', raw=True, more='aria-label="LinkedIn profile" title="LinkedIn"') if LINKEDIN else ''
    return (
        '<div class="reading-progress" aria-hidden="true"></div>'
        '<a class="skip-link" href="#main">Skip to content</a>'
        '<header class="site-header"><div class="nav-shell wrap">'
        '<div class="brand-wrap">'
        f'<span class="brand-mark" aria-hidden="true">{BRAND_MARK}</span>'
        f'{a(route, "home", NAME, "brand")}'
        '</div>'
        f'<nav id="navigation" class="nav" aria-label="Main navigation">{nav_links}<span class="nav-indicator" aria-hidden="true"></span></nav>'
        f'<button class="nav-toggle" aria-label="Toggle navigation" aria-expanded="false" aria-controls="navigation" type="button">{MENU}</button>'
        f'<div class="header-tools">{scholar_link}{gh_link}{li_link}'
        f'<button class="theme-button" aria-label="Switch to dark theme" aria-pressed="false" type="button" title="Toggle theme (T)">{MOON}{SUN}</button>'
        '<button class="shortcut-trigger" aria-label="Keyboard shortcuts" type="button" title="Keyboard shortcuts (?)">?</button>'
        '</div></div></header>'
    )


def footer(route):
    ext_links = ''.join([
        ext(SCHOLAR, 'Google Scholar') if SCHOLAR else '',
        ext(GITHUB, 'GitHub') if GITHUB else '',
        ext(LINKEDIN, 'LinkedIn') if LINKEDIN else '',
    ])
    return (
        '<footer class="site-footer"><div class="wrap footer-inner">'
        f'<p>© 2026 {e(NAME)}</p>'
        '<div class="footer-links">'
        f'{a(route, "research", "Research")}'
        f'{a(route, "projects", "Work")}'
        f'{a(route, "robots", "Robots")}'
        f'{a(route, "publications", "Papers")}'
        f'{a(route, "about", "About")}'
        f'{ext_links}'
        '</div>'
        '</div></footer>'
    )


def kbd_dialog():
    return (
        '<div class="kbd-dialog" role="dialog" aria-modal="true" aria-labelledby="kbd-title" aria-hidden="true">'
        '<div class="kbd-panel">'
        '<div class="kbd-panel-head"><h2 id="kbd-title">Keyboard shortcuts</h2>'
        '<button class="kbd-close" type="button" aria-label="Close shortcuts">Esc</button></div>'
        '<div class="kbd-list">'
        '<div class="kbd-item"><span>Jump to Home / Work / Robots / Papers / About</span><span><kbd>1</kbd> – <kbd>5</kbd></span></div>'
        '<div class="kbd-item"><span>Toggle light &amp; dark theme</span><kbd>T</kbd></div>'
        '<div class="kbd-item"><span>Focus search on Work page</span><kbd>/</kbd></div>'
        '<div class="kbd-item"><span>Open or close this sheet</span><kbd>?</kbd></div>'
        '</div></div></div>'
    )


def vernier_scale():
    ticks = ''.join(
        f'<span class="vernier-tick{" is-major" if i % 5 == 0 else ""}"></span>'
        for i in range(21)
    )
    return (
        '<aside class="vernier-scale" aria-hidden="true">'
        f'{ticks}'
        '<div class="vernier-needle"><span class="vernier-readout">00</span><span class="vernier-bar"></span></div>'
        '</aside>'
    )


def page(route, title, desc, body, active=None, cls=''):
    active = active or route
    PAGES[route] = {'title': title, 'desc': desc, 'active': active, 'cls': cls, 'body': body}
    main = f'<main id="main" tabindex="-1" class="page-main wrap {cls}">{body}</main>'
    mv_script = MODEL_VIEWER_SCRIPT if '<model-viewer' in body else ''
    html = (
        '<!doctype html><html lang="en" class="no-js"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width, initial-scale=1">'
        f'<meta name="description" content="{e(desc)}">'
        f'<title>{e(title)} | {e(NAME)}</title>'
        f'<script src="{e(asset(route, "assets/theme.js"))}"></script>'
        f'<link rel="icon" href="{e(asset(route, "assets/favicon.svg"))}" type="image/svg+xml">'
        f'{FONTS_LINK}{mv_script}'
        f'<link rel="stylesheet" href="{e(asset(route, "assets/style.css"))}">'
        '<noscript><style>@media(max-width:680px){.nav{display:flex}.nav-toggle,.theme-button,.shortcut-trigger{display:none}}.filterbar,.copy-btn,.work-peek-btn,.sketch-controls,.hero-viewport{display:none}</style></noscript>'
        '</head><body>'
        f'{head(route, active)}{vernier_scale()}{main}{footer(route)}{kbd_dialog()}'
        f'<script src="{e(asset(route, "assets/site.js"))}"></script></body></html>'
    )
    out = ROOT / ROUTES[route]
    out.parent.mkdir(exist_ok=True, parents=True)
    out.write_text(html, encoding='utf-8')


def page_header(code, title, desc=''):
    desc_html = f'<p>{e(desc)}</p>' if desc else ''
    return f'<div class="page-header-band"><span class="section-code">{e(code)}</span><h1>{e(title)}</h1>{desc_html}</div>'


def authors(p):
    return ', '.join('<strong>' + e(n) + '</strong>' if n == NAME else e(n) for n in p['authors'])


def bib(p):
    return (
        '@inproceedings{' + p['key'] + ',\n'
        '  title = {' + p['title'] + '},\n'
        '  author = {' + p['bibauthors'] + '},\n'
        '  booktitle = {' + p['booktitle'] + '},\n'
        '  year = {' + p['year'] + '},\n'
        '  eprint = {' + p['eprint'] + '},\n'
        '  archivePrefix = {arXiv}\n'
        '}'
    )


def work_row_html(route, p, index_num=None):
    target = 'project/' + p['slug']
    num = index_num or p['index']
    photo = real_media(p['slug'])
    photo_html = f'<div class="work-drawer-photo">{media_img(route, p)}</div>' if photo else ''
    drawer_cls = 'work-drawer-card has-photo' if photo else 'work-drawer-card'
    stack_str = ' · '.join(p.get('stack', []))
    ext_links = ''.join(ext(url, label) for label, url in p.get('links', [])[:2])
    drawer_links = a(route, target, 'Full write-up ' + ARROW, raw=True) + ext_links
    meta_label = p.get('affiliation') or p.get('category', '')
    meta_text = f'{p["period"]} · {meta_label}' if meta_label else p['period']
    return (
        f'<li class="work-row" data-item data-accordion-item data-category="{e(p["filters"])}">'
        '<div class="work-head">'
        f'<span class="work-num">{e(num)}</span>'
        '<div class="work-main">'
        '<div class="work-title-line">'
        f'{a(route, target, p["title"], "work-title")}'
        f'<span class="work-meta">{e(meta_text)}</span>'
        '</div>'
        f'<p class="work-summary">{e(p["summary"])}</p>'
        '</div>'
        '<div class="work-actions">'
        '<button class="work-peek-btn" type="button" data-accordion-trigger aria-expanded="false" aria-label="Toggle project summary">'
        '<span data-peek-label>+</span></button>'
        '</div>'
        '</div>'
        '<div class="work-drawer"><div class="work-drawer-inner">'
        f'<div class="{drawer_cls}">{photo_html}'
        '<div class="work-drawer-copy">'
        f'<p>{e(p.get("peek", p["summary"]))}</p>'
        '<div class="work-drawer-foot">'
        f'<span class="stack-line">{e(stack_str)}</span>'
        f'<div class="work-drawer-links">{drawer_links}</div>'
        '</div></div></div></div></div></li>'
    )


RESERVED_ICON = (
    '<svg viewBox="0 0 24 24" aria-hidden="true">'
    '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3Z"/>'
    '<path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>'
    '</svg>'
)


def specimen_card_html(route, r):
    photo = real_media(r['slug'])
    model = real_model(r['slug'])
    badges = (
        f'<span class="specimen-code-badge">{e(r["index"])}</span>'
        f'<span class="specimen-period-badge">{e(r["period"])}</span>'
    )
    if photo:
        tag_3d = '<span class="specimen-3d-tag">3D</span>' if model else ''
        photo_html = f'<div class="specimen-photo">{badges}{media_img(route, r)}{tag_3d}</div>'
    elif model:
        photo_html = f'<div class="specimen-photo is-reserved">{badges}<div class="reserved-plate-inner">{RESERVED_ICON}<span>Interactive 3D (.glb)</span></div></div>'
    elif r.get('reserved_media'):
        photo_html = f'<div class="specimen-photo is-reserved">{badges}<div class="reserved-plate-inner">{RESERVED_ICON}<span>Photo / .glb forthcoming</span></div></div>'
    else:
        photo_html = ''
    hw = r.get('hw', {})
    hw_html = (
        '<dl class="spec-matrix">'
        f'<div><dt>Type</dt><dd>{e(hw.get("type", r["category"]))}</dd></div>'
        f'<div><dt>Kinematics</dt><dd>{e(hw.get("drive", r["platform"]))}</dd></div>'
        f'<div><dt>Stack</dt><dd>{e(hw.get("stack", "ROS 2"))}</dd></div>'
        f'<div><dt>Site</dt><dd>{e(hw.get("site", r["affiliation"]))}</dd></div>'
        '</dl>'
    )
    inside = (
        f'{photo_html}'
        '<div>'
        f'<h3>{e(r["title"])}</h3>'
        f'<p>{e(r["summary"])}</p>'
        '</div>'
        '<div>'
        f'{hw_html}'
        f'<span class="specimen-foot">Platform notes {ARROW}</span>'
        '</div>'
    )
    return a(route, 'robot/' + r['slug'], inside, 'specimen-card', raw=True, more=f'data-item data-category="{e(r["filters"])}"')


def paper_row_html(route, p):
    links_html = ''.join(ext(url, label) for label, url in p['links'])
    return (
        '<article class="pub-row">'
        f'<div class="pub-venue-col"><span class="pub-venue">{e(p["venue"])}</span><span class="pub-year">{e(p["year"])}</span></div>'
        '<div>'
        f'<h3 class="pub-title">{ext(p["links"][0][1], p["title"])}</h3>'
        f'<p class="authors">{authors(p)}</p>'
        f'<p class="pub-desc">{e(p["desc"])}</p>'
        f'<div class="paper-actions">{links_html}'
        f'<button class="copy-btn" type="button" data-copy="{e(p["key"])}" aria-live="polite">Copy BibTeX</button></div>'
        f'<details class="bibtex"><summary>BibTeX</summary><pre id="{e(p["key"])}">{e(bib(p))}</pre></details>'
        '</div></article>'
    )


def patent_row_html():
    return (
        '<article class="pub-row">'
        '<div class="pub-venue-col"><span class="pub-venue">Patent</span><span class="pub-year">2025</span></div>'
        '<div>'
        '<h3 class="pub-title">PCB Defect Detection Method Based on Image Processing</h3>'
        '<p class="authors">Yubo Xuan, Junbo Zhao, Yang Liu, <strong>Jinfeng Wang</strong></p>'
        '<p class="pub-desc">Chinese invention patent CN119919399B · Granted August 1, 2025.</p>'
        f'<div class="paper-actions">{ext("https://patents.google.com/patent/CN119919399B/en", "Patent record ↗")}</div>'
        '</div></article>'
    )


# Interactive Lab Sketches
def timing_sketch():
    return '''
<section class="lab-sketch" data-timing-demo>
  <div class="sketch-head">
    <h3>Action timing under latency</h3>
  </div>
  <div class="sketch-canvas">
    <svg viewBox="0 0 600 210" role="img" aria-label="Interactive action-timing sketch showing how inference latency affects reaching a moving object">
      <line x1="60" y1="145" x2="540" y2="145" stroke="var(--rule-strong)" stroke-width="1.5"/>
      <rect data-window-zone x="306" y="114" width="68" height="46" rx="2" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.4" stroke-dasharray="4 3"/>
      <text x="340" y="106" text-anchor="middle" class="sketch-svg-label">Grasp window</text>
      <circle cx="300" cy="30" r="5" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.8"/>
      <text x="314" y="34" class="sketch-svg-label">Arm base</text>
      <path data-arm-line d="M300 30 L318 82 L340 132" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <circle data-arm-tip cx="340" cy="134" r="6" fill="var(--surface)" stroke="var(--accent)" stroke-width="2"/>
      <line data-lead-span x1="250" y1="175" x2="310" y2="175" stroke="var(--ink-3)" stroke-width="1.3" stroke-dasharray="3 3"/>
      <g data-ghost-marker transform="translate(250 0)">
        <rect x="-11" y="133" width="22" height="22" rx="2" fill="none" stroke="var(--ink-3)" stroke-width="1.3" stroke-dasharray="3 3"/>
        <text x="0" y="192" text-anchor="middle" class="sketch-svg-label">Sensed pose</text>
      </g>
      <g data-obj-marker transform="translate(310 0)">
        <rect x="-11" y="133" width="22" height="22" rx="2" fill="var(--signal-soft)" stroke="var(--signal)" stroke-width="1.8"/>
        <text x="0" y="176" text-anchor="middle" class="sketch-svg-strong">Object</text>
      </g>
    </svg>
  </div>
  <div class="sketch-controls">
    <div class="sketch-control-row">
      <div class="sketch-slider-group">
        <label for="timing-speed">Object speed</label>
        <input id="timing-speed" type="range" data-speed min="0.20" max="1.20" step="0.05" value="0.55">
        <output data-speed-out for="timing-speed">0.55 m/s</output>
      </div>
      <div class="sketch-slider-group">
        <label for="timing-latency">Pipeline latency</label>
        <input id="timing-latency" type="range" data-latency min="40" max="260" step="10" value="120">
        <output data-latency-out for="timing-latency">120 ms</output>
      </div>
      <button class="sketch-btn" type="button" data-play-toggle>Pause</button>
    </div>
    <div class="sketch-readout" data-timing-readout aria-live="polite">Feasible contact window</div>
  </div>
  <p class="sketch-note">Illustrative timing model with adjustable parameters.</p>
</section>'''


def sync_sketch():
    return '''
<section class="lab-sketch" data-sync-demo>
  <div class="sketch-head">
    <h3>Nearest-timestamp matching</h3>
    <span class="sketch-badge">30 Hz video · LiDAR</span>
  </div>
  <div class="sketch-canvas">
    <svg viewBox="0 0 600 176" role="img" aria-label="Interactive sensor timeline showing nearest-timestamp pairing within tolerance">
      <text x="14" y="59" class="sketch-svg-strong">Video</text>
      <text x="14" y="132" class="sketch-svg-strong">LiDAR</text>
      <line x1="76" y1="56" x2="576" y2="56" stroke="var(--rule-strong)" stroke-width="1.5"/>
      <line x1="76" y1="128" x2="576" y2="128" stroke="var(--rule-strong)" stroke-width="1.5"/>
      <g data-sync-links></g>
      <g data-video-ticks></g>
      <g data-lidar-ticks></g>
      <text x="576" y="168" text-anchor="end" class="sketch-svg-label">0 — 300 ms window</text>
    </svg>
  </div>
  <div class="sketch-controls">
    <div class="sketch-control-row">
      <div class="sketch-slider-group">
        <label for="sync-tol">Matching tolerance</label>
        <input id="sync-tol" type="range" data-tolerance min="5" max="40" step="1" value="18">
        <output data-tolerance-out for="sync-tol">±18 ms</output>
      </div>
    </div>
    <div class="sketch-readout" data-sync-readout aria-live="polite">Matched frames</div>
  </div>
  <p class="sketch-note">Illustrative schematic with synthetic timestamps showing the precision-vs-drop trade-off when pairing asynchronous streams.</p>
</section>'''


def lidar_sketch():
    return '''
<section class="hero-viewport detail-viewport" data-hero-viewport data-vp-default="lidar">
  <div class="vp-bar">
    <span class="vp-sys" data-vp-sys>SIM // 3D LIDAR</span>
    <span class="vp-badge">INTERACTIVE SIMULATION</span>
  </div>
  <div class="vp-stage">
    <canvas class="hero-canvas" data-hero-canvas aria-label="Illustrative 3D LiDAR point cloud and ray-cast occlusion simulation"></canvas>
  </div>
  <div class="vp-telemetry">
    <span data-vp-telemetry>Ray-cast LiDAR scene</span>
  </div>
</section>'''


# 1. HOME PAGE
route = 'home'
avatar_path = DATA.get('portrait_avatar', '')
avatar_html = (
    a(
        route,
        'about',
        img(route, avatar_path, DATA.get('portrait_alt', NAME), loading='eager'),
        'hero-avatar',
        raw=True,
        more='aria-label="About Jinfeng Wang" title="About"',
    )
    if available_file(avatar_path) else ''
)
hero_head = (
    f'<div class="hero-identity">{avatar_html}<div><span class="hero-kicker">Robotics · Computer Science</span><h1 class="hero-name">{e(NAME)}</h1></div></div>'
    if avatar_html else f'<span class="hero-kicker">Robotics · Computer Science</span><h1 class="hero-name">{e(NAME)}</h1>'
)
social_items = []
if EMAIL:
    social_items.append(f'<a href="mailto:{e(EMAIL)}">{MAIL_ICON}<span>Email</span></a>')
if SCHOLAR:
    social_items.append(ext(SCHOLAR, f'{SCHOLAR_ICON}<span>Google Scholar</span>', raw=True))
if GITHUB:
    social_items.append(ext(GITHUB, f'{GITHUB_ICON}<span>GitHub</span>', raw=True))
if LINKEDIN:
    social_items.append(ext(LINKEDIN, f'{LINKEDIN_ICON}<span>LinkedIn</span>', raw=True))
if available_file(DATA.get('cv')):
    social_items.append(
        f'<a href="{e(asset(route, DATA["cv"]))}" data-download-asset="{e(DATA["cv"])}" download>{CV_ICON}<span>CV</span></a>'
    )
social_links_html = f'<div class="social-links">{"".join(social_items)}</div>' if social_items else ''

hero_band = f'''
<section class="hero-split">
  <div class="hero-copy">
    <div>
      {hero_head}
      <p class="hero-sub">Robot learning, manipulation, and physical interaction.</p>
      <div class="hero-prose">
        <p>I work on robot learning and physical robot systems, spanning perception, motion planning, vision-language-action (VLA) policy training, and real-robot evaluation. My current research focus is dynamic manipulation: how robots can predict object motion, time actions, and recover when physical execution deviates from a plan.</p>
        <p>I studied Computer Science and Technology at Jilin University, where two years with the RoboMaster team gave me hands-on experience across perception, control, and hardware integration. At UC Riverside, I worked on mobile-robot perception and aerial–ground cooperative perception. I now work at Aimoga Robotics on VLA training and real-robot deployment.</p>
      </div>
      <div class="inline-links">
        {a(route, 'projects', 'Work ' + ARROW, raw=True)}
        {a(route, 'publications', 'Papers &amp; patent', raw=True)}
        {a(route, 'about', 'About')}
      </div>
      {social_links_html}
    </div>
    <dl class="status-strip">
      <div class="status-cell"><dt>Now</dt><dd>Robotics Algorithm Eng. · Aimoga</dd></div>
      <div class="status-cell"><dt>Previously</dt><dd>UC Riverside</dd></div>
      <div class="status-cell"><dt>Education</dt><dd>Jilin University · CS</dd></div>
    </dl>
  </div>
  <div class="hero-viewport" data-hero-viewport data-vp-default="ik">
    <div class="vp-bar">
      <span class="vp-sys" data-vp-sys>SIM // 6-DOF PNP</span>
      <span class="vp-badge">INTERACTIVE SIMULATION</span>
    </div>
    <div class="vp-stage">
      <canvas class="hero-canvas" data-hero-canvas aria-label="Illustrative 6-DOF inverse kinematics pick-and-place simulation"></canvas>
    </div>
    <div class="vp-telemetry">
      <span data-vp-telemetry>IK J0:+32° J1:+44° J2:-78° J3:-56° · OPEN · 00</span>
      <span class="vp-telemetry-tag">SIMULATION</span>
    </div>
  </div>
</section>'''

threads = [
    (
        '01',
        'Dynamic manipulation',
        'Moving-object grasping · Action timing · Closed-loop recovery.',
        'Manipulating a moving object requires the robot to predict its future state and account for the delay between observation, action generation, and contact. I am interested in coupling short-horizon motion prediction with action timing, feedback, and recovery when execution deviates from the plan.',
        [a(route, 'project/dynamic-manipulation', 'Dynamic manipulation ' + ARROW, raw=True), a(route, 'research', 'Research overview')],
    ),
    (
        '02',
        'Robot learning in physical environments',
        'VLA post-training · Teleoperation data · Real-robot evaluation.',
        'My current work spans teleoperation data collection, VLA policy post-training, and physical evaluation. It motivates questions about how demonstration quality, contact dynamics, latency, and embodiment constraints affect the reliability of learned policies.',
        [a(route, 'project/vla', 'VLA training &amp; deployment ' + ARROW, raw=True)],
    ),
    (
        '03',
        'Perception and decision-making under uncertainty',
        'Partial observability · Asynchronous sensing · Safe navigation.',
        'My earlier work examined how incomplete observations and sensing delays affect robot behavior, through human-following quadrupeds, constraint-aware navigation in pedestrian crowds, and aerial–ground cooperative perception.',
        [a(route, 'project/human-following', 'Quadruped human following'), a(route, 'project/skybridge', 'SkyBridge'), a(route, 'publications', 'IROS & CoRL papers')],
    ),
]
threads_html = ''.join(
    f'''<div class="thread-item" data-accordion-item>
      <button class="thread-trigger" type="button" data-accordion-trigger aria-expanded="false">
        <span class="thread-num">{num}</span>
        <span class="thread-title">{title}<span class="thread-tag">{tag}</span></span>
        <span class="plus-icon" aria-hidden="true">+</span>
      </button>
      <div class="thread-panel"><div class="thread-panel-inner"><div class="thread-body">
        <p>{e(body_txt)}</p>
        <div class="thread-links">{''.join(ls)}</div>
      </div></div></div>
    </div>'''
    for num, title, tag, body_txt, ls in threads
)

research_band = f'''
<section class="band">
  <div class="rail-label">
    <span class="section-code">01 / Research</span>
    <h2 class="rail-heading">Research interests</h2>
    {a(route, 'research', 'Research overview ' + ARROW, 'rail-link', raw=True)}
  </div>
  <div class="rail-content">
    <div class="thread-list">{threads_html}</div>
  </div>
</section>'''

work_rows = ''.join(work_row_html(route, p) for p in PROJECTS)
work_band = f'''
<section class="band">
  <div class="rail-label">
    <span class="section-code">02 / Work</span>
    <h2 class="rail-heading">Selected projects</h2>
    {a(route, 'projects', 'Filter all ' + ARROW, 'rail-link', raw=True)}
  </div>
  <div class="rail-content">
    <ul class="work-index">{work_rows}</ul>
  </div>
</section>'''

robot_cards = ''.join(specimen_card_html(route, r) for r in ROBOTS)
robots_band = f'''
<section class="band">
  <div class="rail-label">
    <span class="section-code">03 / Robots</span>
    <h2 class="rail-heading">Hardware platforms</h2>
    {a(route, 'robots', 'All platforms ' + ARROW, 'rail-link', raw=True)}
  </div>
  <div class="rail-content">
    <div class="specimen-grid">{robot_cards}</div>
  </div>
</section>'''

papers_html = ''.join(paper_row_html(route, p) for p in PAPERS) + patent_row_html()
papers_band = f'''
<section class="band">
  <div class="rail-label">
    <span class="section-code">04 / Papers</span>
    <h2 class="rail-heading">Publications &amp; patent</h2>
    <p class="rail-note">* Equal contribution.</p>
    {a(route, 'publications', 'All &amp; BibTeX ' + ARROW, 'rail-link', raw=True)}
  </div>
  <div class="rail-content">
    <div class="pub-list">{papers_html}</div>
  </div>
</section>'''

log_items = [
    ('Jul 2026', 'Joined Aimoga Robotics as a Robotics Algorithm Engineer, working on VLA post-training and real-robot evaluation.'),
    ('2026', 'Co-authored papers at CoRL and IROS.'),
    ('Jun 2025 – Jan 2026', 'Research Assistant at UC Riverside, contributing to quadruped human following, safe bimanual teleoperation, and aerial–ground cooperative perception.'),
    ('2023–2025', "Developed perception, motion-planning, and CAN-control software for Jilin University's RoboMaster engineering robot."),
]
log_rows = ''.join(f'<div class="log-row"><span class="log-date">{e(d)}</span><p>{e(txt)}</p></div>' for d, txt in log_items)
log_band = f'''
<section class="band">
  <div class="rail-label">
    <span class="section-code">05 / Timeline</span>
    <h2 class="rail-heading">Selected milestones</h2>
  </div>
  <div class="rail-content">
    <div class="log-list">{log_rows}</div>
  </div>
</section>'''

page(
    route,
    'Home',
    'Jinfeng Wang — reliable robot learning for physical interaction, dynamic manipulation, and physical robot systems.',
    hero_band + research_band + work_band + robots_band + papers_band + log_band,
    cls='home-main',
)

# 2. RESEARCH PAGE
route = 'research'
research_body = page_header(
    'Research overview',
    'Research',
    'My interests center on reliable robot learning for physical interaction. I am particularly interested in how perception, prediction, and feedback can be coordinated when observations are delayed or incomplete, objects are moving, and physical execution departs from a planned trajectory.',
) + f'''
<div class="detail-layout" style="margin-top:34px">
  <div class="article-body">
    <section id="manipulation">
      <h2>Dynamic manipulation and action timing</h2>
      <p>A robot grasping a moving object must account for the object's future state at the time of contact, not only its observed pose. Sensing, inference, and control delays can shift the contact state and narrow the feasible grasp window. I am interested in combining short-horizon motion prediction with closed-loop replanning and recovery.</p>
      {timing_sketch()}
      <div class="inline-links">{a(route, 'project/dynamic-manipulation', 'Dynamic manipulation ' + ARROW, raw=True)}</div>
    </section>
    <section id="learning">
      <h2>Robot learning on physical systems</h2>
      <p>At Aimoga Robotics, my work spans teleoperation data collection, VLA policy post-training, and real-robot evaluation. This experience has focused my interest on the gap between offline policy performance and physical execution, particularly under contact uncertainty, timing variation, and embodiment constraints.</p>
      <div class="inline-links">{a(route, 'project/vla', 'VLA training &amp; deployment ' + ARROW, raw=True)}</div>
    </section>
    <section id="perception">
      <h2>Perception and decision-making under partial observability</h2>
      <p>My earlier research addressed related challenges in mobile robotics: integrating LiDAR and RGB-D human tracking on a Unitree B2, studying constraint-aware human following in pedestrian crowds, and building an aerial–ground cooperative perception pipeline. Across these projects, the central concern was how incomplete or delayed observations affect downstream decisions.</p>
      <div class="inline-links">
        {a(route, 'project/human-following', 'Quadruped human following')}
        {a(route, 'project/skybridge', 'SkyBridge')}
        {a(route, 'publications', 'Related papers')}
      </div>
    </section>
  </div>
  <aside class="article-aside">
    <div class="aside-block">
      <h3 class="aside-title">On this page</h3>
      <ul class="aside-list" data-toc-list>
        <li><a href="#manipulation">Dynamic manipulation</a></li>
        <li><a href="#learning">Robot learning</a></li>
        <li><a href="#perception">Perception &amp; safety</a></li>
      </ul>
    </div>
    <div class="aside-block">
      <h3 class="aside-title">Explore</h3>
      <p>{a(route, 'projects', 'Work index')} · {a(route, 'publications', 'Papers')}</p>
    </div>
  </aside>
</div>'''
page(route, 'Research', 'Reliable robot learning for physical interaction, dynamic manipulation, and perception under uncertainty.', research_body)

# 3. WORK / PROJECTS INDEX
route = 'projects'
filters_html = ''.join(
    f'<button type="button" data-filter="{v}" aria-pressed="{str(v == "all").lower()}">{lab}</button>'
    for v, lab in [('all', 'All'), ('research', 'Research'), ('learning', 'Robot learning'), ('engineering', 'Engineering'), ('tools', 'Tooling')]
)
work_page_body = page_header(
    f'Index / 01–0{len(PROJECTS)}',
    'Work',
    'Research, robot-learning deployment, and engineering systems.',
) + f'''
<div data-filter-root data-noun="projects">
  <div class="filterbar">
    <div class="filterset" role="group" aria-label="Filter projects">
      <span class="filter-pill-indicator" aria-hidden="true"></span>
      {filters_html}
    </div>
    <label class="search-field">
      {SEARCH}
      <input type="search" data-search placeholder="Filter by keyword" aria-label="Search projects">
      <span class="kbd-hint">/</span>
    </label>
  </div>
  <p class="count-line" data-count aria-live="polite">{len(PROJECTS)} of {len(PROJECTS)} projects</p>
  <ul class="work-index">{''.join(work_row_html(route, p) for p in PROJECTS)}</ul>
  <p data-empty class="empty-state" hidden>No matching projects.</p>
</div>'''
page(route, 'Work', 'Research, robot learning, and robotics engineering projects.', work_page_body)

# 4. ROBOTS INDEX
route = 'robots'
rf_html = ''.join(
    f'<button type="button" data-filter="{v}" aria-pressed="{str(v == "all").lower()}">{lab}</button>'
    for v, lab in [('all', 'All platforms'), ('mobile', 'Mobile'), ('manipulation', 'Manipulation'), ('humanoid', 'Humanoid')]
)
ucr_links = ' · '.join(a(route, 'robot/' + s, n) for s, n in [('unitree-b2', 'Unitree B2'), ('pal-tiago', 'TIAGo'), ('rosmaster-x3', 'ROSMASTER X3')])
steps_html = (
    f'<div class="timeline-step"><span class="date">{e(R["robomaster-engineer"]["period"])}</span>{a(route, "robot/robomaster-engineer", R["robomaster-engineer"]["title"])}<p>Jilin University</p></div>'
    f'<div class="timeline-step"><span class="date">2025–2026</span>{ucr_links}<p>UC Riverside</p></div>'
    f'<div class="timeline-step"><span class="date">{e(R["aimoga-mornine"]["period"])}</span>{a(route, "robot/aimoga-mornine", R["aimoga-mornine"]["title"])}<p>Aimoga Robotics</p></div>'
)
robots_body = page_header(
    f'Hardware / R-01–R-0{len(ROBOTS)}',
    'Robots',
    'Physical platforms I have worked with across competition, academic research, and industry.',
) + f'''
<div data-filter-root data-noun="platforms">
  <div class="filterbar">
    <div class="filterset" role="group" aria-label="Filter robots">
      <span class="filter-pill-indicator" aria-hidden="true"></span>
      {rf_html}
    </div>
    <p class="count-line" data-count aria-live="polite" style="padding:0">{len(ROBOTS)} of {len(ROBOTS)} platforms</p>
  </div>
  <div class="specimen-grid" style="margin-top:22px">{''.join(specimen_card_html(route, r) for r in ROBOTS)}</div>
  <p data-empty class="empty-state" hidden>No matching platforms.</p>
</div>
<section class="robot-timeline">
  <h2>Across the years</h2>
  <div class="timeline-axis">{steps_html}</div>
</section>'''
page(route, 'Robots', 'Robot platforms from research, competition, and industry work.', robots_body)

# 5. PUBLICATIONS
route = 'publications'
all_bib = '\n\n'.join(bib(p) for p in PAPERS) + '\n'
(ROOT / 'assets' / 'publications.bib').write_text(all_bib, encoding='utf-8')
pubs_body = page_header(
    'Bibliography',
    'Papers & Patent',
    'Peer-reviewed conference papers and granted intellectual property.',
) + f'''
<section class="band">
  <div class="rail-label">
    <span class="section-code">Conference</span>
    <h2 class="rail-heading">Papers</h2>
    <p class="rail-note">* Equal contribution.</p>
    <div class="rail-links">
      <a class="rail-link" href="{e(asset(route, 'assets/publications.bib'))}" data-download-asset="assets/publications.bib" download>Download .bib {ARROW}</a>
      {ext(SCHOLAR, 'Google Scholar ↗', 'rail-link') if SCHOLAR else ''}
    </div>
  </div>
  <div class="rail-content">
    <div class="pub-list">{''.join(paper_row_html(route, p) for p in PAPERS)}</div>
  </div>
</section>
<section class="band">
  <div class="rail-label">
    <span class="section-code">IP</span>
    <h2 class="rail-heading">Patent</h2>
  </div>
  <div class="rail-content">
    <div class="pub-list">{patent_row_html()}</div>
  </div>
</section>'''
page(route, 'Papers', 'Conference publications and patent by Jinfeng Wang.', pubs_body)

# 6. ABOUT
route = 'about'
about_photo = ''
if available_file(DATA.get('portrait')):
    about_photo = f'<figure class="portrait-frame">{img(route, DATA["portrait"], DATA.get("portrait_alt", NAME), loading="eager")}</figure>'
extra_photos = ''.join(
    f'<figure class="media-plate" style="margin-top:26px">{img(route, x["path"], x.get("alt", "Lab photograph"))}<figcaption>{e(x.get("caption", ""))}</figcaption></figure>'
    for x in DATA.get('about_photos', [])
    if available_file(x.get('path'))
)
has_real_cv = available_file(DATA.get('cv'))
profile_aside = (
    f'<div class="aside-block"><h3 class="aside-title">CV</h3><p><a href="{e(asset(route, DATA["cv"]))}" data-download-asset="{e(DATA["cv"])}" download>Download CV (PDF)</a></p></div>'
    if has_real_cv
    else '<div class="aside-block"><h3 class="aside-title">Profile</h3><p><a href="#" onclick="window.print();return false">Print profile</a></p></div>'
)
contact_items = []
if EMAIL:
    contact_items.append(f'<li><a href="mailto:{e(EMAIL)}">{MAIL_ICON}<span>{e(EMAIL)}</span></a></li>')
if SCHOLAR:
    contact_items.append(f'<li>{ext(SCHOLAR, f"{SCHOLAR_ICON}<span>Google Scholar ↗</span>", raw=True)}</li>')
if GITHUB:
    contact_items.append(f'<li>{ext(GITHUB, f"{GITHUB_ICON}<span>GitHub ↗</span>", raw=True)}</li>')
if LINKEDIN:
    contact_items.append(f'<li>{ext(LINKEDIN, f"{LINKEDIN_ICON}<span>LinkedIn ↗</span>", raw=True)}</li>')
contact_list_html = f'<ul class="contact-list">{"".join(contact_items)}</ul>'
links_title = 'Contact' if EMAIL else 'Links'
about_body = page_header('Profile', 'About') + f'''
<div class="about-layout">
  <div class="article-body">
    <p>My background spans robotics systems engineering and learning-based manipulation. I studied Computer Science and Technology at Jilin University, where two years with the RoboMaster team grounded my work in perception, MoveIt 2 planning, CAN hardware interfaces, and system integration.</p>
    <p>From June 2025 to January 2026, I worked as a research assistant at UC Riverside on quadruped human following, safe VR bimanual teleoperation, and aerial–ground cooperative perception. Since July 2026, I have worked at Aimoga Robotics on teleoperation data workflows, VLA post-training, and real-robot evaluation—work that shapes my current focus on dynamic manipulation and reliable execution under delay and contact uncertainty.</p>
    <section style="margin-top:34px">
      <h2>Experience</h2>
      <div class="experience-list">
        <article class="experience-row"><span class="date">Jul 2026 – present</span><div><h3>Robotics Algorithm Engineer</h3><p class="place">Aimoga Robotics</p><p>Teleoperation data workflows, VLA policy post-training, and real-robot evaluation.</p></div></article>
        <article class="experience-row"><span class="date">Jun 2025 – Jan 2026</span><div><h3>Research Assistant</h3><p class="place">University of California, Riverside</p><p>Quadruped human following, safe bimanual VR teleoperation on TIAGo++, and aerial–ground cooperative perception.</p></div></article>
      </div>
    </section>
    <section>
      <h2>Education</h2>
      <div class="experience-list">
        <article class="experience-row"><span class="date">Sep 2022 – Jul 2026</span><div><h3>B.S. in Computer Science and Technology</h3><p class="place">Jilin University</p></div></article>
      </div>
    </section>
    <section>
      <h2>Technical background</h2>
      <dl class="skill-list">
        <div><dt>Programming</dt><dd>Python, C++, C</dd></div>
        <div><dt>Robotics &amp; Simulation</dt><dd>ROS 1 (Noetic), ROS 2, MoveIt 2, RViz, MuJoCo, CARLA, AirSim</dd></div>
        <div><dt>Robot Learning</dt><dd>PyTorch, JAX, reinforcement learning, VLA post-training</dd></div>
        <div><dt>Systems &amp; Sensing</dt><dd>LiDAR, RGB-D cameras, CAN bus, Linux, MCAP, Open3D</dd></div>
      </dl>
    </section>
    <section>
      <h2>Selected honors</h2>
      <ul>
        <li>RoboMaster National Finals — Second Prize (team).</li>
        <li>Jilin University First-Class Scholarship.</li>
      </ul>
    </section>
    {extra_photos}
  </div>
  <aside class="article-aside about-sidebar">
    {about_photo}
    <div class="aside-block"><h3 class="aside-title">{links_title}</h3>{contact_list_html}</div>
    {profile_aside}
    <div class="aside-block"><h3 class="aside-title">Jump to</h3><ul class="aside-list"><li>{a(route, 'projects', 'Work')}</li><li>{a(route, 'robots', 'Robots')}</li><li>{a(route, 'publications', 'Papers')}</li></ul></div>
  </aside>
</div>'''
page(route, 'About', 'Background, experience, education, technical stack, and links.', about_body)

# 7. PROJECT & ROBOT DETAIL PAGES
def interactive_block(item):
    kind = item.get('interactive')
    if kind == 'timing':
        return timing_sketch()
    if kind == 'sync':
        return sync_sketch()
    if kind == 'lidar':
        return lidar_sketch()
    return ''


def video_plate(route, slug):
    v = DATA.get('videos', {}).get(slug)
    if not v or not available_file(v.get('src', '')):
        return ''
    poster_attr = ''
    if available_file(v.get('poster', '')):
        poster_attr = f' poster="{e(asset(route, v["poster"]))}" data-poster-asset="{e(v["poster"])}"'
    cap = f'<figcaption>{e(v["caption"])}</figcaption>' if v.get('caption') else ''
    return (
        '<figure class="video-plate">'
        f'<video autoplay loop muted playsinline controls preload="metadata"{poster_attr}>'
        f'<source src="{e(asset(route, v["src"]))}" type="video/mp4">'
        '</video>'
        f'{cap}</figure>'
    )


def render_sections(route, item):
    blocks = []
    inserted = False
    for i, (label, value) in enumerate(item['sections']):
        content = '<ul>' + ''.join(f'<li>{e(x)}</li>' for x in value) + '</ul>' if isinstance(value, list) else f'<p>{e(value)}</p>'
        blocks.append(f'<section id="section-{i + 1}"><h2>{e(label)}</h2>{content}</section>')
        if i == 0 and item.get('lab_photo') and available_file(item['lab_photo'].get('src', '')):
            lp = item['lab_photo']
            pos = lp.get('pos', 'center center')
            cap = f'<figcaption>{e(lp["caption"])}</figcaption>' if lp.get('caption') else ''
            blocks.append(
                '<figure class="media-plate">'
                + img(route, lp['src'], lp.get('caption', item['title']), style=f'object-position: {pos}')
                + f'{cap}</figure>'
            )
        if label == 'A manipulation case' and item['slug'] in DATA.get('videos', {}):
            blocks.append(video_plate(route, item['slug']))
        elif item.get('interactive') == 'lidar' and label == 'Integration notes':
            blocks.append(interactive_block(item))
            inserted = True
        elif item.get('interactive') == 'sync' and i == len(item['sections']) - 1:
            blocks.append(interactive_block(item))
            inserted = True
    if item.get('interactive') and not inserted:
        blocks.insert(1 if len(blocks) > 1 else len(blocks), interactive_block(item))
    return ''.join(blocks)


def detail(item, kind, collection):
    route = f'{kind}/{item["slug"]}'
    idx = collection.index(item)
    base = 'projects' if kind == 'project' else 'robots'
    back_label = '← Back to Work' if kind == 'project' else '← Back to Robots'
    back = a(route, base, back_label)
    meta = [('Period', item['period'])]
    if item.get('affiliation'):
        meta.append(('Affiliation', item['affiliation']))
    if item.get('role'):
        meta.append(('Role', item['role']))
    meta.append(('Stack', item['platform']))
    meta_html = ''.join(f'<div><dt>{e(k)}</dt><dd>{e(v)}</dd></div>' for k, v in meta)

    photo_path = real_media(item['slug'])
    model_path = real_model(item['slug'])
    cap = item.get('caption', '')
    media_html = ''
    if model_path:
        switch_btns = (
            '<div class="model-toggle-group" role="group" aria-label="Media view">'
            '<button class="model-toggle-btn" type="button" data-media-mode="model" aria-pressed="true">3D model</button>'
            '<button class="model-toggle-btn" type="button" data-media-mode="photo" aria-pressed="false">Photo</button>'
            '</div>'
            if photo_path else '<span class="sketch-badge">Interactive 3D (.glb)</span>'
        )
        photo_pane = f'<div class="model-photo-pane" data-photo-pane hidden>{media_img(route, item, "eager")}</div>' if photo_path else ''
        media_html = (
            '<section class="model-stage" data-model-stage>'
            '<div class="model-toolbar">'
            f'{switch_btns}'
            '<div class="model-controls">'
            '<button class="model-toggle-btn" type="button" data-model-rotate aria-pressed="true">Auto-rotate</button>'
            '<button class="model-toggle-btn" type="button" data-model-reset>Reset view</button>'
            '</div></div>'
            '<div class="model-viewport" data-model-pane>'
            f'<model-viewer class="model-viewer-el" src="{e(asset(route, model_path))}" data-asset="{e(model_path)}" alt="{e(item["title"])} 3D model" camera-controls auto-rotate shadow-intensity="0.8" interaction-prompt="auto"></model-viewer>'
            '</div>'
            f'{photo_pane}'
            '<div class="model-stage-foot">'
            f'<span>{e(cap)}</span>'
            '</div></section>'
        )
    elif photo_path:
        cap_html = f'<figcaption>{e(cap)}</figcaption>' if cap else ''
        media_html = f'<figure class="media-plate">{media_img(route, item, "eager")}{cap_html}</figure>'
    elif item.get('reserved_media'):
        media_html = (
            '<div class="reserved-banner">'
            '<span>Media / .glb 3D model reserved</span>'
            f'<small>{e(cap or "Drop a photo or .glb file into assets/media/ and set content.json.")}</small>'
            '</div>'
        )

    toc = ''.join(f'<li><a href="#section-{i + 1}">{e(label)}</a></li>' for i, (label, _) in enumerate(item['sections']))
    ls = ''.join(f'<li>{ext(url, label + " ↗")}</li>' for label, url in item.get('links', []))
    if kind == 'project':
        related = [a(route, 'robot/' + s, R[s]['title']) for s in item.get('robots', [])]
    else:
        related = [a(route, 'project/' + s, P[s]['title']) for s in item.get('projects', [])]

    refs_html = f'<div class="aside-block"><h3 class="aside-title">Links</h3><ul class="aside-list">{ls}</ul></div>' if ls else ''
    related_html = (
        '<div class="aside-block"><h3 class="aside-title">'
        + ('Related platforms' if kind == 'project' else 'Related projects')
        + '</h3><ul class="aside-list">'
        + ''.join(f'<li>{v}</li>' for v in related)
        + '</ul></div>'
        if related else ''
    )

    prev_link = (
        a(route, f'{kind}/{collection[idx - 1]["slug"]}', f'<small>Previous</small>← {e(collection[idx - 1]["title"])}', raw=True)
        if idx > 0 else '<span></span>'
    )
    next_link = (
        a(route, f'{kind}/{collection[idx + 1]["slug"]}', f'<small>Next</small>{e(collection[idx + 1]["title"])} →', raw=True)
        if idx + 1 < len(collection) else '<span></span>'
    )
    note_html = f'<p class="detail-note">{e(item["note"])}</p>' if item.get('note') else ''

    body = (
        f'<p class="eyeline">{back}</p>'
        '<div class="detail-heading">'
        f'<span class="section-code">{e(item["index"])} · {e(item["category"])}</span>'
        f'<h1>{e(item["title"])}</h1>'
        f'<p class="lede">{e(item["summary"])}</p>'
        '</div>'
        f'<dl class="detail-meta">{meta_html}</dl>'
        f'{media_html}'
        '<div class="detail-layout">'
        f'<article class="article-body">{render_sections(route, item)}{note_html}</article>'
        '<aside class="article-aside">'
        f'<div class="aside-block"><h3 class="aside-title">On this page</h3><ul class="aside-list" data-toc-list>{toc}</ul></div>'
        f'{refs_html}{related_html}'
        '</aside></div>'
        f'<nav class="next-prev" aria-label="More {base}">{prev_link}{next_link}</nav>'
    )
    page(route, item['title'], item['summary'], body, active=base)


for proj in PROJECTS:
    detail(proj, 'project', PROJECTS)
for rob in ROBOTS:
    detail(rob, 'robot', ROBOTS)

# Sharp registration-mark favicon
(ROOT / 'assets' / 'favicon.svg').write_text(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
    '<rect width="64" height="64" rx="4" fill="#0c0d0f"/>'
    '<rect x="14" y="14" width="36" height="36" fill="none" stroke="#f6f7f8" stroke-width="4"/>'
    '<path d="M32 6v8M32 50v8M6 32h8M50 32h8" stroke="#f6f7f8" stroke-width="3.5"/>'
    '<rect x="26" y="26" width="12" height="12" fill="#ff4d00"/>'
    '</svg>',
    encoding='utf-8',
)

# Self-contained offline preview inside workspace
asset_cache = {}


def data_uri(path):
    f = ROOT / path
    mime = mimetypes.guess_type(str(f))[0] or 'application/octet-stream'
    return f'data:{mime};base64,' + base64.b64encode(f.read_bytes()).decode('ascii')


def inline_assets(html):
    html = re.sub(r'src="([^"]+)" data-asset="([^"]+)"', lambda m: f'src="{asset_cache.setdefault(m.group(2), data_uri(m.group(2)))}" data-asset="{m.group(2)}"', html)
    html = re.sub(r'poster="([^"]+)" data-poster-asset="([^"]+)"', lambda m: f'poster="{asset_cache.setdefault(m.group(2), data_uri(m.group(2)))}" data-poster-asset="{m.group(2)}"', html)
    return re.sub(r'href="([^"]+)" data-download-asset="([^"]+)"', lambda m: f'href="{asset_cache.setdefault(m.group(2), data_uri(m.group(2)))}" data-download-asset="{m.group(2)}"', html)


def preview_links(html):
    return re.sub(r'href="[^"]+" data-route="([^"]+)"', lambda m: f'href="#/{m.group(1)}" data-route="{m.group(1)}"', html)


preview_pages = {r: {**v, 'body': preview_links(inline_assets(v['body']))} for r, v in PAGES.items()}
encoded = json.dumps(preview_pages, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
style_css = (ROOT / 'assets' / 'style.css').read_text(encoding='utf-8')
site_js = (ROOT / 'assets' / 'site.js').read_text(encoding='utf-8')
theme_js = (ROOT / 'assets' / 'theme.js').read_text(encoding='utf-8')

preview_js = r'''(function(){
'use strict';
const pages=JSON.parse(document.getElementById('preview-pages').textContent);
let current='home',pending=false;
const main=document.getElementById('main'),nav=document.querySelector('.nav');
function key(){const h=location.hash;return h.startsWith('#/')?h.slice(2):'home'}
function render(target,animate=true){
  if(!pages[target]||target===current||pending)return;
  const p=pages[target];pending=true;
  const swap=()=>{
    main.className='page-main wrap '+p.cls;
    main.innerHTML=p.body;
    document.title=p.title+' | Jinfeng Wang';
    document.querySelectorAll('.nav [data-route]').forEach(el=>{
      if(el.dataset.route===p.active)el.setAttribute('aria-current','page');
      else el.removeAttribute('aria-current');
    });
    nav.classList.remove('open');
    document.querySelector('.nav-toggle').setAttribute('aria-expanded','false');
    window.scrollTo({top:0,behavior:'instant'});
    window.Portfolio.initContent();
    main.focus({preventScroll:true});
    current=target;
  };
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(animate&&!reduced&&document.startViewTransition){
    const t=document.startViewTransition(swap);
    t.finished.catch(()=>{}).finally(()=>{pending=false;const k=key();if(k!==current)render(k);});
  }else{
    swap();
    if(animate&&!reduced){main.classList.add('entering');main.addEventListener('animationend',()=>main.classList.remove('entering'),{once:true});}
    pending=false;
  }
}
function navigate(target){if(!pages[target]||(target===current&&!pending))return;history.pushState({page:target},'','#/'+target);render(target);}
document.addEventListener('click',e=>{
  const a=e.target.closest('a');
  if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  if(a.dataset.route){e.preventDefault();navigate(a.dataset.route);return;}
  const h=a.getAttribute('href');
  if(h&&h.startsWith('#')&&!h.startsWith('#/')&&h.length>1){
    const el=document.getElementById(h.slice(1));
    if(el){e.preventDefault();el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});}
  }
});
window.addEventListener('popstate',()=>render(key()));
window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#/'))render(key())});
const initial=key();if(initial!=='home')render(initial,false);
})();'''

ph = preview_links(head('home', 'home'))
pf = preview_links(footer('home'))
mv_preview_script = MODEL_VIEWER_SCRIPT if any('<model-viewer' in v['body'] for v in PAGES.values()) else ''
preview_html = (
    '<!doctype html><html lang="en" class="no-js"><head><meta charset="utf-8">'
    '<meta name="viewport" content="width=device-width,initial-scale=1">'
    '<title>Jinfeng Wang — Portfolio Preview</title>'
    f'<script>{theme_js}</script>{FONTS_LINK}{mv_preview_script}<style>{style_css}</style></head><body>'
    f'{ph}{vernier_scale()}<main id="main" tabindex="-1" class="page-main wrap home-main">{preview_pages["home"]["body"]}</main>'
    f'{pf}{kbd_dialog()}'
    f'<script type="application/json" id="preview-pages">{encoded}</script>'
    f'<script>{site_js}</script><script>{preview_js}</script></body></html>'
)
(ROOT / 'preview.html').write_text(preview_html, encoding='utf-8')
print(f'Built {len(PAGES)} static pages plus preview.html.')
