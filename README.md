# StreamBank BreakFix v2 — AVS Rack Room Simulator (Rack 1 / Rack 2 / Rack 3)

A standalone, zero-build, mobile-first **AVS Rack Room & Livestream Troubleshooting Simulator** built around the full **3-Rack StreamBank Architecture (Rack 1, Rack 2, and Rack 3)** and Rack Room Standard Operating Procedures (SOP).

## Play Live
Open directly on mobile or desktop via GitHub Pages:
https://samwize86.github.io/streambank-breakfix-v2/

## Architecture & Full Specs
See [SPECS.md](SPECS.md) for the complete U-by-U rack elevation map, signal & network flow, training exclusion rules, and 18-ticket matrix.

### Rack 1 (`STREAMS-RACK-01` — Network Core & Patching)
- **U42:** `CORE-RTR-01 / 02` — Dual Broadcast Core Routers (WAN RTMP & AVS Control VLAN).
- **U41–40:** `SW-CORE-01` — Core Managed Network Switch routing all Rack 2 & Rack 3 devices up to the Core Routers.
- **U39–38:** `PATCH-NET-R2/R3` — Active Inter-Rack Networking Patch Panel (`R2 ULTRIX`, `R2 ENC RTMP`, `R2 SB/DASH`, `R3 CAST/QSY`).
- **U36–26:** `FACILITY-PATCH-100` — Passive ~100-patch structured bay (5 × 20-port strips) with visible **alternating purple and black** patch wiring (non-interactive for training).
- **U20:** `PDU-R1-MAIN` — Rack 1 Sequential PDU.

### Rack 2 (`STREAMS-RACK-02` — Ultrix, Downflow Bay, StreamBank 1–8 & Dual 2U Frames)
- **U42 (1U):** `ROSS-ULTRIX-01` — 1U Ross Ultrix Core Router with Ross DashBoard UI (requires hardwired Ethernet via Rack 1).
- **U41–40 (2U):** `DOWNFLOW-PATCH-BAY` — 1U Top **Video Out** (`U41`) ↓ Waterfall Normalled Downflow ↓ 1U Bottom **Video In** (`U40`). First 4 channels (`AO1–AO4`) = Always-On / Live Feed; next 8 channels (`SB1–SB8`) = StreamBank 1–8. Physical BNC cords override Ross Ultrix software routing.
- **U39–38 (2U):** `CFM-STREAMBANK 1–8` — 8 StreamBank CFMs (`SB-1` through `SB-8`) with status LEDs and physical reboot controls.
- **U37–34 (4 × 1U):** `AI MEDIA • CAPTIONS 1–4` — Four distinct 1U caption units visible for physical rack layout familiarity, **excluded from training** (non-faulting, skipped during power drills).
- **U33–32 (2U):** `OPENGEAR-LVL-01` — Dedicated 2U **StreamBank 1–8 Level Processors** frame (odd slots 1/3/5/7 active, even slots 2/4/6/8 open cooling gaps, ESD-safe 20–30s hard reseat workbench, rear-wall door alarm).
- **U31–30 (2U):** `OPENGEAR-ENC-01` — Dedicated 2U **StreamBank 1–8 Encoder Cards (ENC)** frame (`IAP ready`, `CC upstream`, twin yellow LEDs, failover Slot 1 ↔ Slot 3, rear-wall door alarm).
- **U29–28 (2U):** `CFM DASHBOARD 1 / 2 / 3` — 2U Dashboard workstations (Chrome Remote Desktop + physical reboot) with live Always-On Stream Feed monitor.
- **U20 (1U):** `PDU-R2-MAIN` — Rack 2 Sequential PDU.

### Rack 3 (`STREAMS-RACK-03` — 1U SD Card Caster, 1U Dual CFMs & Q-SYS)
- **U42 (1U):** `ALWAYS-ON-CASTER` — 1U SD Card Always-On Stream Caster with interactive SDXC card slot (`NASA_QA_FEED.mov`) and Loop `"1"` (`▶ 1`) playback indicator.
- **U41 (1U):** Side-by-side dual half-rack bay containing **`ECHO TEST CFM`** (left, paired with Q-SYS Core B) and **`AUDIO CAL CFM`** (right, paired with Q-SYS Core A).
- **U34–31 (4U):** `QSYS-CORE-A / B` — Dual Q-SYS Cores enforcing the Mimo Diagnostic Panel disconnect SOP.
- **U20 (1U):** `PDU-R3-MAIN` — Rack 3 Sequential PDU.

## Core Interactive Features
- **YouTube Live Control Room (`YT Live`):** Live 16:9 broadcast monitor reacting in real time to Rack 1, Rack 2, and Rack 3 hardware state (Packet Loss, `+640ms` Audio Delay, Missing Audio, No SD Card Media, Wrong Feed Override, RTMP Timeout, CID Validation, and Encoder Failover).
- **Dual 2U Card Frame Workbench:** Switch seamlessly between `2U Level Procs (U33–32)` and `2U Encoders (U31–30)` with ESD grounding checks, 20–30s capacitor discharge reseat timers, odd-slot airflow gap inspection, and protective door perimeter alarms.
- **DOM-Anchored Visual Wiring & Panduit Raceway:** Bottom-gutter horizontal cable dressing, slotted Panduit vertical duct, Velcro cinch straps, TIA-606-C wrap tags, Signal Scope diagnostics, and zero-scroll mobile portrait ergonomics.
- **18 Playable SOP Tickets (L1–L3) + Free Sandbox + In-App SOP Field Manual.**

## Local Development
Static HTML + vanilla JS (zero build step):

```bash
python3 -m http.server 8000
# Open http://localhost:8000
```
