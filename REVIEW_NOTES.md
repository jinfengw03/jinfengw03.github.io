# V5 review notes — December 18, 2026

## Site structure
- 18 generated static HTML pages (6 top-level pages, 7 project detail pages, 5 robot detail pages) plus single-file `preview.html`. No empty blog or placeholder notes section.
- Light/dark high-contrast palette (`#f6f7f8` / `#0b0c0e` with `#ff4d00` accent), Space Grotesk / IBM Plex Sans / JetBrains Mono typography, two-rail layout, view transitions, and interactive simulations.

## Accuracy and source verification
- **Publications & patent**:
  - `CoopUQ` (CoRL 2026) and `Navigating the Proximity-Safety Balance` (IROS 2026) author lists, equal-contribution markers, venues, years, arXiv links, project pages, and code repositories match verified public records (`coopuq.github.io`, `nav-ps-balance.github.io`, `tasl-lab/CoopUQ`, `tasl-lab/nav-ps-balance`).
  - Patent `CN119919399B` (*PCB Defect Detection Method Based on Image Processing*, granted August 1, 2025) matches the Google Patents record.
- **Robotics platforms & projects**:
  - **AiMOGA Mornine** (`aimoga-mornine`) uses an official public product image (`assets/media/robots/aimoga-mornine.jpg`) and reflects high-level VLA data, post-training, and physical evaluation responsibilities at Aimoga Robotics (`vla`). Pending employer disclosure confirmation, `dynamic-manipulation` uses a neutral `"Ongoing research"` affiliation and avoids linking specific proprietary hardware or unpublished results.
  - **PAL Robotics TIAGo++** (`pal-tiago` & `tiago-safe-teleop`) is verified directly against the public `jinfengw03/SaTaMoma-Exp` codebase (`tiago_dual.urdf.xacro`, `tiago_server_node.py`, `tiago_client.py`, `run_tiago_real.py`), paired with the official two-wheel differential TIAGo product photo and a UC Riverside lab photo (`assets/media/tiago-teleop.jpg`).
  - **Unitree B2** (`unitree-b2` & `human-following`) distinguishes real-robot onboard ROS 2 perception integration from the separate IROS 2026 crowd-navigation paper.
  - **Yahboom ROSMASTER X3** (`rosmaster-x3`) is listed cleanly as a UC Riverside ROS 2 perception and navigation testbed using an official product image.
  - **Custom Mobile Manipulator (RoboMaster)** (`robomaster-engineer` & `robomaster`) pairs real match photography and MoveIt 2 simulation footage (`assets/media/robomaster-moveit.mp4`), explicitly separating the implemented MoveIt 2 attached-object planning workflow from the unvalidated online wrist-camera visual offset proposal.
- **Simulations & interactive sketches**:
  - All interactive simulations and sketches (`SIM // 6-DOF PNP`, `SIM // 3D LIDAR`, action-timing sketch, timestamp-matching sketch) are explicitly labeled as illustrative/synthetic simulations rather than measured hardware telemetry or experimental results.
- **About & non-existent entries**:
  - No empty email link or fake `Download CV` button is displayed while `email` and `cv` remain empty in `content.json`. Education (`Jilin University · Computer Science & Technology`) is separated from work Experience without inferring an unconfirmed degree title or graduation year, and honors keep only verified entries.
  - Non-verified or non-public items remain omitted; redundant `Scope` / `Status` / disclaimer blocks explaining omissions have been removed across visitor-facing pages.

## Validation
- Prior visual/interactive QA passes verified the base layout, theme toggle, accordions, filters, interactive sketches, `6-DOF PNP`, and `3D LIDAR` in headless Chromium.
- After this content maturity pass, `python3 build.py` rebuilt all 18 static HTML pages plus `preview.html`, and an automated static audit verified valid HTML structure, 387 internal refs/anchors, zero double-escaped entities, zero removed disclaimers/non-measured telemetry labels, preserved publication/patent metadata, and the updated About/Research/Project/Robot sections. Live Chromium re-verification after this final content pass was skipped because host Chrome DevTools debugging (`DevToolsActivePort`) was closed during remote control.
