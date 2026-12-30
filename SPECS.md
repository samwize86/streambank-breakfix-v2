# StreamBank BreakFix v2 — Technical & Rack Layout Specification

This document defines the hardware elevation, signal/network topology, training boundaries, and simulator mechanics for **StreamBank BreakFix v2 (Rack 1 / Rack 2 / Rack 3)**.

---

## 1. Rack Elevation Maps (U42 → U20)

### Rack 1 — `STREAMS-RACK-01` (Network Core & Facility Patching)
| Rack U | Size | Unit ID | Hostname / Label | Role & Training Behavior |
| :--- | :---: | :--- | :--- | :--- |
| **U42** | 1U | `r1_routers` | `CORE-RTR-01 / 02` | Dual Core Broadcast Routers (`RTR MGMT`, `RTR RTMP`). Active WAN/VLAN gateway. |
| **U41–40** | 2U | `r1_net_switch` | `SW-CORE-01` | Core AVS Network Switch. All Rack 2 & Rack 3 devices patch into this switch, which uplinks to `CORE-RTR-01 / 02`. |
| **U39–38** | 2U | `r1_net_patch` | `PATCH-NET-R2/R3` | Inter-rack networking patch panel (`R2 ULTRIX`, `R2 ENC RTMP`, `R2 SB/DASH`, `R3 CAST/QSY`). |
| **U36–26** | 11U | `r1_bulk_patches` | `FACILITY-PATCH-100` | **Passive / Non-Interactive** (~100 patches across 5 × 20-port strips `P01–P100`) with visible **alternating purple & black** patch cabling. Excluded from training faults & power drills. |
| **U20** | 1U | `pdu_r1` | `PDU-R1-MAIN` | Primary 20A Sequential PDU (Power Down Last / Power Up First). |

### Rack 2 — `STREAMS-RACK-02` (Ultrix, Downflow Bay, StreamBank 1–8 & Dual 2U Frames)
| Rack U | Size | Unit ID | Hostname / Label | Role & Training Behavior |
| :--- | :---: | :--- | :--- | :--- |
| **U42** | 1U | `ultrix` | `ROSS-ULTRIX-01` | Top 1U Ross Ultrix Core Router. Software routing via Ross DashBoard (`10.88.4.10`) requires hardwired Rack 1 Ethernet (`SW-CORE-01` ↔ `R2 ULTRIX` ↔ `CORE-RTR`). |
| **U41** | 1U | `patch_sdi` (top) | `U41 VIDEO OUT (1U)` | Downflow / Waterfall Patch Bay top row: **Ch 1–4 = Always-On / Live Feed (`AO1–AO4`)**, **Ch 5–12 = StreamBank 1–8 (`SB1–SB8`)**. |
| **U40** | 1U | `patch_sdi` (bot) | `U40 VIDEO IN (1U)` | Downflow / Waterfall Patch Bay bottom row (`AO1–AO4`, `SB1–SB8`). Normalled top-to-bottom (`Video Out ↓ Video In`). Physical BNC patches override Ross Ultrix software routing. |
| **U39–38** | 2U | `sb_cfms` | `CFM-STREAMBANK 1–8` | Chromebox for Meetings shelf for StreamBanks `SB-1` through `SB-8` with front-panel status LEDs and physical reboot controls. |
| **U37** | 1U | `aimedia_1` | `AI MEDIA • CAPTIONS 1` | **Visible Reference Only — Excluded from Training.** |
| **U36** | 1U | `aimedia_2` | `AI MEDIA • CAPTIONS 2` | **Visible Reference Only — Excluded from Training.** |
| **U35** | 1U | `aimedia_3` | `AI MEDIA • CAPTIONS 3` | **Visible Reference Only — Excluded from Training.** |
| **U34** | 1U | `aimedia_4` | `AI MEDIA • CAPTIONS 4` | **Visible Reference Only — Excluded from Training.** |
| **U33–32** | 2U | `lvl_frame` | `OPENGEAR-LVL-01` | Dedicated 2U **StreamBank 1–8 Level Processors** openGear frame. Active odd slots `1, 3, 5, 7` (`LVL-PROC SB 1–2` through `7–8`); open cooling slots `2, 4, 6, 8`. Rear-wall door alarm enforced. |
| **U31–30** | 2U | `enc_frame` | `OPENGEAR-ENC-01` | Dedicated 2U **StreamBank 1–8 Encoder Cards (ENC)** openGear frame. Active odd slots `1, 3, 5, 7` (`COBALT-ENC SB 1–2` through `7–8`); open cooling slots `2, 4, 6, 8`. Rear-wall door alarm enforced. |
| **U29–28** | 2U | `cfm_dashboards` | `CFM DASHBOARD 1 / 2 / 3` | 2U CFM Dashboard 1, 2, 3 workstations (Chrome Remote Desktop + physical reboot) with live Always-On Stream Feed indicator. |
| **U20** | 1U | `pdu_r2` | `PDU-R2-MAIN` | Primary 20A Sequential PDU (Power Down Last / Power Up First). |

### Rack 3 — `STREAMS-RACK-03` (1U SD Card Caster, 1U Dual CFMs & Q-SYS)
| Rack U | Size | Unit ID | Hostname / Label | Role & Training Behavior |
| :--- | :---: | :--- | :--- | :--- |
| **U42** | 1U | `bm_box` | `ALWAYS-ON-CASTER` | 1U SD Card Always-On Stream Caster. Interactive SDXC media slot (`NASA_QA_FEED.mov`) + Loop `"1"` (`▶ 1`) indicator. Missing SD card causes `NO_MEDIA`; single-play mode freezes the stream. |
| **U41** | 1U | `cfm_echotest` + `cfm_audiocal` | `ECHO TEST CFM` (L) / `AUDIO CAL CFM` (R) | Two half-rack devices side-by-side in a single 1U row. Paired with Q-SYS Core B (Echo Test) and Core A (Audio Cal). Mimo panels must remain disconnected during normal operation. |
| **U34–31** | 4U | `qsys_cores` | `QSYS-CORE-A / B` | Dual Q-SYS Cores managing automated call recovery and audio aliasing scripts. |
| **U20** | 1U | `pdu_r3` | `PDU-R3-MAIN` | Primary 20A Sequential PDU (Power Down Last / Power Up First). |

---

## 2. Signal & Network Flow Rules
1. **Rack 1 Core Network → Racks 2 & 3:**
   - All network-connected devices terminate on `PATCH-NET-R2/R3` (`U39–38`), patch into `SW-CORE-01` (`U41–40`), and uplink to `CORE-RTR-01 / 02` (`U42`).
   - **Ross DashBoard Hardwired Rule:** `isHardwiredToRoss()` requires Rack 1 PDU + Routers + Switch + Rack 2 PDU + Ultrix powered ON, plus healthy Cat6A links on `r1_routers:mgmt_rtr ↔ r1_net_switch:to_rtr_mgmt` and `r1_net_switch:to_r2_ultrix ↔ r1_net_patch:r2_ultrix`.
   - **RTMP Ingest Uplink:** `getR1RtmpUplinkStatus()` requires healthy Cat6A links on `r1_net_switch:to_r2_rtmp ↔ r1_net_patch:r2_rtmp` and `r1_routers:wan_rtmp ↔ r1_net_switch:to_rtr_rtmp`.
2. **Rack 2 Video Signal Chain:**
   - `ROSS-ULTRIX-01` (`U42`) → normalled through `DOWNFLOW-PATCH-BAY` (`U41 Video Out ↓ U40 Video In`) → `OPENGEAR-LVL-01` (`U33–32`) → `OPENGEAR-ENC-01` (`U31–30`) → Rack 1 RTMP uplink → YouTube Live.
   - Any physical BNC cord patched into `patch_sdi` immediately overrides Ultrix software routing until disconnected.
3. **Training Exclusions:**
   - **AI Media Captions (Rack 2 U37–U34):** Visible hardware reference only; never faults, never appears in objectives, skipped during power sequencing.
   - **Facility 100-Patch Bay (Rack 1 U36–U26):** Visible alternating purple/black structured wiring loom; passive and non-interactive during training.

---

## 3. Training Tickets Matrix (18 Scenarios, L1–L3)
- **L1 QA (`AVS-101` – `AVS-106`):** Rack 3 Caster Loop `"1"`, Rack 3 U41 Mimo disconnect, Rack 2 U29–28 CFM Dashboard 2 reboot, Rack 2 U31–30 Encoder Frame door alarm, Rack 2 U41–40 Downflow BNC override, Rack 1 Switch ↔ Patch RTMP packet loss & structured cabling.
- **L2 Signal (`AVS-201` – `AVS-206`):** Rack 2 2U Encoder Slot 1 hard reseat, Rack 2 2U Level Proc Slot 1 (`+640ms` audio delay) hard reseat, Rack 1 hardwired Ross DashBoard Ethernet + Ultrix crosspoint, Rack 3 1U Caster missing SDXC card recovery, Rack 3 U41 Echo Test localized Mimo attach/reset/disconnect, Rack 2 2U Encoder Slot 6 airflow blockage & Slot 7 reseat.
- **L3 Outage (`AVS-301` – `AVS-306`):** Always-On timeout & RTMP/CID recovery, Rack 2 Sequential Power-Down (Top→Bottom, PDU Last), Rack 2 Cold Start (PDU First, Bottom→Top), Mid-Event Primary Encoder failover (`Slot 1 → Slot 3`) & CID sync, All-3-Rack Crisis (Rack 1 Router uplink + Rack 2 Downflow override + Rack 3 Mimo), and Full 3-Rack End-to-End Certification Capstone.

---

## 4. Module Structure
- `index.html` — Mobile-first layout, design tokens, animations, bottom 5-slot thumb dock, modals, SOP manual shell.
- `js/data.js` — Catalogs (`TOOLS_CATALOG`, `PARTS_CATALOG`, `FIELD_MANUAL`), Rack 1/2/3 factories, YouTube Live telemetry engine, and 18 tickets.
- `js/rack-render.js` — Portrait rack renderer for Racks 1–3, Rack 1 100-patch purple/black SVG loom, Rack 2 Downflow patch bay, Rack 3 1U dual half-rack CFMs, and bottom-gutter DOM-anchored SVG wiring overlay.
- `js/youtube-and-modals.js` — YouTube Live Control Room, Dual 2U openGear Card Frame Workbench, Ross DashBoard UI, and Signal Scope modal.
- `js/app.js` — Core state, persistence (`streambank_breakfix_v2`), WebAudio SFX, SD Card Caster & hardware interactions, sequential power SOP, and ticket scoring/debrief.
