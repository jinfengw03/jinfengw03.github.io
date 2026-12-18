# V5 review notes — December 18, 2026

## Design decisions
- B+C (Hydejack and Journal) inspiration, adapted to top navigation. References: https://hydejack.com/ and https://journal.jekyllthemes.io/ . This is a custom implementation, not a copy of either theme.
- Six top-level pages, six project detail pages, three robot detail pages. Photography / landscape gallery omitted per the user's request. No empty Notes page; it can be added if there is real writing to publish.
- Warm neutral background, restrained green accent, conventional system typography, readable body text and subtle motion. No fake telemetry labels, promotional slogans, decorative status badges, or generated photography.
- A robot-platform feature is used in the homepage visual slot until an actual personal portrait is provided.

## Accuracy and disclosure
- IROS authors and equal-contribution statement checked against https://github.com/tasl-lab/nav-ps-balance ; arXiv record https://arxiv.org/abs/2608.10056 was found via search. CoRL authors and venue checked against https://coopuq.github.io/ and the arXiv search record https://arxiv.org/abs/2610.26852 . Direct arXiv page access was unavailable to the research tool; the public project/repository records provided corroboration.
- Patent record CN119919399B and 2025-08-01 grant date checked against https://patents.google.com/patent/CN119919399B/en . English name transliterations follow earlier portfolio drafts and should be reviewed against the actual application/CV.
- The B2 work and the published IROS study are described separately; the site does not suggest that the published experiments used the B2.
- The RoboMaster offset demonstration is a hypothetical geometry example, not an experiment. The public archive verifies planning-scene work but does not fully verify the final online visual correction, which is described as a design proposal rather than a measured deployed result.
- SkyBridge and current industry work are summarized without internal code, results or unpublished methods. Confirm exact personal contributions and employer disclosure before public release. No private repository links are exposed.
- No confirmed TIAGo or specific employer robot model was assumed. The third platform is generically described as manipulation platforms. Confirm the exact robots you want to list.
- Platform drawings and project visuals are conceptual schematics and do not represent exact hardware, CAD or experiment footage. Replace them with approved real media when available.
- No unverified email, Scholar, LinkedIn or CV links. The ICRA submission is not included pending confirmed status and metadata. Experience dates and awards are based on the established application context; review them against the CV.

## Validation
- Built 15 independently addressable static HTML pages. Checked all 288 local references, headings and in-page anchor targets.
- Rendered all 15 routes of the self-contained preview using headless Chromium at widths 1440, 390 and 320 pixels. Checked layout overflow and loaded image integrity; visually inspected representative page screenshots.
- Tested preview navigation, browser history, reduced-motion mobile rendering, mobile menu, project search/category filtering, robot filtering, suction-offset slider, theme switching and BibTeX copy interaction.
- Environment browser policy blocked opening local HTTP and file URLs directly. Rendering and interactions were exercised by loading the self-contained preview content into Chromium instead. End-to-end native cross-document transitions in a hosted browser remain to be tested after local or GitHub Pages deployment. Other browser engines were not tested.
- No files were published online and no repositories were changed.
