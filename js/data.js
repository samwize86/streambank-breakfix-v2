/* ============================================================================
   STREAMBANK BREAKFIX — DATA CATALOGS, RACK 1/2/3 FACTORIES, 18 SOP TICKETS
   & LIVE YOUTUBE STREAM HEALTH ENGINE
   ============================================================================ */

const TOOLS_CATALOG = [
  { id: 'esd', name: 'ESD Wrist Strap', icon: '⚡', desc: 'Ground yourself to the rack frame BEFORE pulling or reseating 2U Level Proc or Encoder cards.', isToggle: true },
  { id: 'inspect', name: 'Inspect / Interact', icon: '🔍', desc: 'Tap any rack unit, Caster SD/Loop button, StreamBank CFM, Dashboard, Q-SYS unit, card frame, patch jack, or wire.' },
  { id: 'scope', name: 'SDI & Net Signal Scope', icon: '📟', desc: 'Test Rack 1 Cat6A switch/router patches and Rack 2 12G-SDI BNC links for packet loss, CRC errors, or overrides.' },
  { id: 'velcro', name: 'Velcro Cable Dresser', icon: '🎀', desc: 'Route messy hanging SDI/Ethernet wires cleanly into the right-side Panduit vertical duct with Velcro straps.' },
  { id: 'labeler', name: 'TIA-606 Cable Labeler', icon: '🏷️', desc: 'Apply crisp ANSI/TIA-606-C source-to-destination wrap tags directly onto rack wires.' },
  { id: 'unplug', name: 'Disconnect / Remove', icon: '🔌', desc: 'Unplug stray physical BNC downflow patch overrides, faulted Rack 1 Ethernet patches, or attached Mimo panels.' },
  { id: 'power', name: 'Sequential Power Key', icon: '⏻', desc: 'Toggle Rack PDUs and active units in strict SOP order: Power-Down Top→Bottom (PDU last), Power-Up PDU First → Bottom→Top.' }
];

const PARTS_CATALOG = [
  { id: 'sdi_12g', name: '12G-SDI BNC Patch (Teal)', group: 'Broadcast Cables', media: 'sdi', color: '#06b6d4', spec: '75Ω Belden 4794R • 12G-SDI Video Out/In' },
  { id: 'cat6a_blue', name: 'Cat6A Ethernet (Blue)', group: 'Network & Control', media: 'eth', color: '#3b82f6', spec: '10G Shielded • Rack 1 Switch ↔ Patch / Router' },
  { id: 'audio_aes', name: 'AES/XLR Audio Patch (Green)', group: 'Broadcast Cables', media: 'audio', color: '#10b981', spec: 'Balanced Digital Audio • Q-SYS Bus' },
  { id: 'mimo_panel', name: 'Mimo Diagnostic Panel', group: 'Diagnostic Gear', media: 'mimo', color: '#a855f7', spec: 'Temp attach to AudioCal/Echo CFM ONLY — disconnect after!' },
  { id: 'sd_card_qa', name: 'Always-On QA SDXC Card', group: 'Media & Playback', media: 'sdcard', color: '#f59e0b', spec: '128GB SDXC (NASA_QA_FEED.mov) • Rack 3 1U Caster' }
];

const FIELD_MANUAL = [
  {
    id: 'rack1_network',
    category: 'Rack 1 Network & Patching',
    name: 'Rack 1 Core Routers, Network Switch & Inter-Rack Patches (U42–U38)',
    summary: 'Central network core for the entire AVS rack room. All Rack 2 & Rack 3 devices land on the U39–U38 networking patch panel, connect into SW-CORE-01 (U41–40), and uplink to CORE-RTR-01/02 (U42).',
    rules: [
      'U42–U38 Active Networking: Inter-rack patches for Rack 2 (Ultrix MGMT, Encoder RTMP, SB1–8 CFMs, Dashboards) and Rack 3 (Caster, CFMs, Q-SYS) connect to SW-CORE-01, which patches up to the Core Routers.',
      'Hardwired Ross DashBoard Rule: Direct IP access to Ross Ultrix (10.88.4.10) requires intact hardwired Cat6A patching on Rack 1 (PATCH R2 ULTRIX ↔ SW-CORE-01 ↔ CORE-RTR MGMT).',
      'U36–U26 Facility Patch Bay (~100 Patches): Passive structured cabling field with alternating purple and black wiring — non-interactive during AVS training.',
      'U20 PDU-R1-MAIN: Primary Rack 1 power rail feeding Core Routers and Network Switch.'
    ],
    tip: 'Seeing YouTube packet loss or Ross DashBoard connection refused? Check Rack 1 U42–U38 switch-to-router and inter-rack patches first!'
  },
  {
    id: 'patch_ultrix',
    category: 'Ultrix & Downflow Patch',
    name: '1U Ross Ultrix & 2U Downflow / Waterfall Patch Panel (Rack 2 U42–U40)',
    summary: 'Top 1U Ross Ultrix handles software signal routing via Ross DashBoard; directly below sits the 2U Downflow / Waterfall BNC patch bay (1U Top = Video Out, 1U Bottom = Video In).',
    rules: [
      'Downflow Patch Order: First 4 channels (1–4) are Always-On Stream / Live Feed; next 8 channels (5–12) are StreamBank 1–8.',
      'Waterfall Layout: Top 1U (U41) is VIDEO OUT, Bottom 1U (U40) is VIDEO IN. Signals flow vertically top-to-bottom (normalled downflow).',
      'Physical Override Rule: Any physical BNC patch cord plugged into the downflow patch bay directly overrides Ross Ultrix software routes!',
      'Removing a physical patch cord immediately restores normalled downflow / default Ultrix software routing.'
    ],
    tip: 'Wrong feed appearing on YouTube even though Ross DashBoard looks clean? Check Rack 2 U41–U40 for a physical BNC override cord!'
  },
  {
    id: 'sb_cfms_dashboards',
    category: 'StreamBank CFMs & Dashboards',
    name: 'StreamBank 1–8 CFMs (U39–38) & CFM Dashboards 1–3 (U29–28)',
    summary: 'Rack 2 hosts the StreamBank 1–8 CFMs below the downflow patch bay and the 2U CFM Dashboard 1, 2, 3 (Always-On Stream Feed) workstations above the PDU.',
    rules: [
      'StreamBank 1–8 CFMs (U39–38): Dedicated Chromebox units for StreamBank feeds 1 through 8, networked via Rack 1 SW-CORE-01.',
      'CFM Dashboard 1, 2, 3 (U29–28): 2U monitoring & control dashboards displaying Chrome Remote Desktop sessions and the Always-On stream feed.',
      'Outage Recovery: If a StreamBank CFM or Dashboard workstation appears offline/grayed out after a power flicker, perform a physical front-panel reboot at Rack 2.'
    ],
    tip: 'Dashboard 1, 2, or 3 grayed out in Chrome Remote Desktop? Reboot the physical unit in Rack 2 U29–28.'
  },
  {
    id: 'opengear_frame',
    category: 'Level Procs & Encoders',
    name: '2U Level Processors (U33–32) & 2U Encoder Cards (U31–30) (Rack 2)',
    summary: 'Two dedicated 2U openGear frames on Rack 2: U33–32 houses StreamBank 1–8 Level Processors, and U31–30 houses StreamBank 1–8 Encoder Cards (ENC).',
    rules: [
      'Odd-Slot Airflow Rule: Active cards occupy Slots 1, 3, 5, 7 ONLY — Slots 2, 4, 6, 8 remain open for cooling airflow.',
      'Nominal Telemetry: Front displays must read "IAP ready", "CC upstream", with TWO solid yellow LEDs lit.',
      'Hard Card Reseat SOP: Clip ESD → Open frame door → Pull release lever → Extract card → WAIT 20–30 SECONDS → Align rails & re-seat firmly → CLOSE DOOR IMMEDIATELY.',
      'Rear Rack Wall Alarm: Leaving either 2U frame door open triggers a loud thermal/perimeter alarm on the rear rack wall!'
    ],
    tip: 'Audio delay (+640ms)? Check the 2U Level Processors frame (U33–32). No video/audio or frame drops? Check the 2U Encoder Cards frame (U31–30).'
  },
  {
    id: 'aimedia_ref',
    category: 'Reference Hardware (Non-Training)',
    name: 'AI Media Closed Captions — 4×1U Slots (Rack 2 U37–U34)',
    summary: 'Four stacked 1U AI Media caption units mounted between the StreamBank 1–8 CFMs and the 2U Level Processors frame.',
    rules: [
      'Visible on Rack 2 (U37, U36, U35, U34) for physical rack layout familiarity.',
      'Excluded from AVS BreakFix training tickets, fault injection, and sequential power SOP drills.'
    ],
    tip: 'Note their physical location in Rack 2 (U37–U34) — no troubleshooting actions are required on AI Media during training.'
  },
  {
    id: 'blackmagic',
    category: 'Rack 3 Caster & Q-SYS',
    name: '1U Always-On SD Card Stream Caster (Rack 3 U42)',
    summary: 'Top 1U SD card playback caster on Rack 3 playing the 24/7 Always-On QA feed (NASA_QA_FEED.mov) from an inserted SDXC card.',
    rules: [
      'SD Card Required: The Always-On QA SDXC card must be properly inserted in the front slot or the Always-On feed goes dark.',
      'Required LCD Icon: Small "1" beside the Play icon (Loop Mode active). Single Play freezes the stream after one playthrough.',
      'Outage Timeout: Extended power drop triggers YouTube stream timeout requiring Loop "1" verification + manual RTMP/CID re-init.'
    ],
    tip: 'Verify BOTH the SD card seated status AND the Loop "1" icon on Rack 3 U42 before leaving the rack room.'
  },
  {
    id: 'qsys_audiocal',
    category: 'Rack 3 Caster & Q-SYS',
    name: '1U Echo Test & Audio Cal CFMs (U41) + Dual Q-SYS Cores (Rack 3)',
    summary: 'Echo Test CFM and Audio Cal CFM sit side-by-side in a single 1U rack shelf (U41), paired with Dual Q-SYS Cores (U34–31) running automated call-recovery and aliasing scripts.',
    rules: [
      '1U Side-by-Side Layout: Echo Test CFM (Left, Q-SYS Core B) and Audio Cal CFM (Right, Q-SYS Core A) share Rack 3 U41.',
      'Mimo Panels MUST remain disconnected during normal operation — leaving one plugged in disrupts Q-SYS automation scripts.',
      'Attach a Mimo panel strictly for localized troubleshooting, reset Q-SYS, then disconnect immediately.'
    ],
    tip: 'If AudioCal or Echo Test drops audio unexpectedly, check Rack 3 U41 first for a Mimo panel someone forgot to unplug.'
  },
  {
    id: 'seq_power',
    category: 'Power & Cabling',
    name: 'Sequential Power-Down & Power-Up SOP (PDUs at U20)',
    summary: 'Strict order of operations across Rack 1, Rack 2, and Rack 3 to protect sensitive broadcast encoders, switches, and DSPs from inductive line surges.',
    rules: [
      'Power-Down Order: Turn OFF active hardware units TOP TO BOTTOM → switch OFF Rack PDU (U20) LAST.',
      'Power-Up Order: Switch ON primary Rack PDU (U20) FIRST → power ON active hardware units BOTTOM TO TOP.',
      'Passive patch bays and non-training reference units (AI Media U37–34) are skipped during power sequencing.'
    ],
    tip: 'Remember the rhythm: Down = Top→Bottom (PDU Last). Up = PDU First → Bottom→Top.'
  },
  {
    id: 'yt_monitor',
    category: 'YouTube Live Diagnostics',
    name: 'YouTube Live Control Room & Cross-Rack Fault Mapping',
    summary: 'Live stream health view correlating YouTube symptoms directly to Rack 1, Rack 2, and Rack 3 hardware faults.',
    rules: [
      'No Video / No Audio (0 kbps): Rack 2 Encoder card hung (U31–30), Rack 2/Rack 1 power off, or Rack 1 RTMP patch unplugged.',
      'Audio Delay (+640ms): Rack 2 2U Level Proc card (U33–32) sync buffer lockup or Rack 3 Q-SYS aliasing fault.',
      'Missing Audio (Video OK): Mimo panel left attached on Rack 3 U41 Echo Test / Audio Cal CFM.',
      'Packet Loss / Glitching: Damaged Cat6A Ethernet patch on Rack 1 (U42–U38) or blocked airflow slot in Rack 2 Encoder frame.',
      'Always-On Dark / Frozen: Missing SD card or Single-Play mode on Rack 3 U42 Always-On Stream Caster.'
    ],
    tip: 'Always open YT Live first to diagnose the exact symptom before touching rack hardware!'
  }
];

function getCareerRank(xp) {
  if (xp >= 2200) return 'Lead Broadcast Eng';
  if (xp >= 1500) return 'Senior AVS Tech';
  if (xp >= 900)  return 'AVS Broadcast Tech II';
  if (xp >= 400)  return 'AVS Rack Tech I';
  return 'AVS Trainee';
}

/* ============================================================================
   OPENGEAR 2U CARD FRAME FACTORIES (STREAMBANK 1-8 LEVEL PROCS & ENCODERS)
   ============================================================================ */
function createDefaultLevelProcCards() {
  return [
    { slot: 1, populated: true,  id: 'lvl_sb12', name: 'LVL-PROC SB 1–2', role: 'StreamBank 1–2 Audio/Sync Level Proc', channels: ['SB1', 'SB2'], status: 'ok', iapReady: true, ccUpstream: true, twinYellow: true, extracted: false, dischargeReady: false, fault: null },
    { slot: 2, populated: false, id: 'lvl_open2', name: 'OPEN AIRFLOW SLOT', role: 'Cooling Gap (Keep Open)', status: 'ok', blocked: false },
    { slot: 3, populated: true,  id: 'lvl_sb34', name: 'LVL-PROC SB 3–4', role: 'StreamBank 3–4 Audio/Sync Level Proc', channels: ['SB3', 'SB4'], status: 'ok', iapReady: true, ccUpstream: true, twinYellow: true, extracted: false, dischargeReady: false, fault: null },
    { slot: 4, populated: false, id: 'lvl_open4', name: 'OPEN AIRFLOW SLOT', role: 'Cooling Gap (Keep Open)', status: 'ok', blocked: false },
    { slot: 5, populated: true,  id: 'lvl_sb56', name: 'LVL-PROC SB 5–6', role: 'StreamBank 5–6 Audio/Sync Level Proc', channels: ['SB5', 'SB6'], status: 'ok', iapReady: true, ccUpstream: true, twinYellow: true, extracted: false, dischargeReady: false, fault: null },
    { slot: 6, populated: false, id: 'lvl_open6', name: 'OPEN AIRFLOW SLOT', role: 'Cooling Gap (Keep Open)', status: 'ok', blocked: false },
    { slot: 7, populated: true,  id: 'lvl_sb78', name: 'LVL-PROC SB 7–8', role: 'StreamBank 7–8 Audio/Sync Level Proc', channels: ['SB7', 'SB8'], status: 'ok', iapReady: true, ccUpstream: true, twinYellow: true, extracted: false, dischargeReady: false, fault: null },
    { slot: 8, populated: false, id: 'lvl_open8', name: 'OPEN AIRFLOW SLOT', role: 'Cooling Gap (Keep Open)', status: 'ok', blocked: false }
  ];
}

function createDefaultEncoderCards() {
  return [
    { slot: 1, populated: true,  id: 'enc_sb12', name: 'COBALT-ENC SB 1–2', role: 'StreamBank 1–2 Primary RTMP Encoder', channels: ['SB1', 'SB2'], status: 'ok', iapReady: true, ccUpstream: true, twinYellow: true, extracted: false, dischargeReady: false, fault: null },
    { slot: 2, populated: false, id: 'enc_open2', name: 'OPEN AIRFLOW SLOT', role: 'Cooling Gap (Keep Open)', status: 'ok', blocked: false },
    { slot: 3, populated: true,  id: 'enc_sb34', name: 'COBALT-ENC SB 3–4', role: 'StreamBank 3–4 Backup RTMP Encoder',  channels: ['SB3', 'SB4'], status: 'ok', iapReady: true, ccUpstream: true, twinYellow: true, extracted: false, dischargeReady: false, fault: null },
    { slot: 4, populated: false, id: 'enc_open4', name: 'OPEN AIRFLOW SLOT', role: 'Cooling Gap (Keep Open)', status: 'ok', blocked: false },
    { slot: 5, populated: true,  id: 'enc_sb56', name: 'COBALT-ENC SB 5–6', role: 'StreamBank 5–6 RTMP Encoder Card',    channels: ['SB5', 'SB6'], status: 'ok', iapReady: true, ccUpstream: true, twinYellow: true, extracted: false, dischargeReady: false, fault: null },
    { slot: 6, populated: false, id: 'enc_open6', name: 'OPEN AIRFLOW SLOT', role: 'Cooling Gap (Keep Open)', status: 'ok', blocked: false },
    { slot: 7, populated: true,  id: 'enc_sb78', name: 'COBALT-ENC SB 7–8', role: 'StreamBank 7–8 Encoder / Sync Card',  channels: ['SB7', 'SB8'], status: 'ok', iapReady: true, ccUpstream: true, twinYellow: true, extracted: false, dischargeReady: false, fault: null },
    { slot: 8, populated: false, id: 'enc_open8', name: 'OPEN AIRFLOW SLOT', role: 'Cooling Gap (Keep Open)', status: 'ok', blocked: false }
  ];
}

function createDownflowPatchPorts() {
  const ports = [];
  // Top 1U (U41) = VIDEO OUT: first 4 Always-On / Live Feed, next 8 StreamBank 1-8
  for (let i = 1; i <= 4; i++) {
    ports.push({ id: `out_ao${i}`, label: `AO${i}`, fullLabel: `AO${i} OUT`, row: 'out', group: 'always_on', ch: i, kind: 'sdi', status: 'ok' });
  }
  for (let i = 1; i <= 8; i++) {
    ports.push({ id: `out_sb${i}`, label: `SB${i}`, fullLabel: `SB${i} OUT`, row: 'out', group: 'streambank', ch: i + 4, kind: 'sdi', status: 'ok' });
  }
  // Bottom 1U (U40) = VIDEO IN: first 4 Always-On / Live Feed, next 8 StreamBank 1-8
  for (let i = 1; i <= 4; i++) {
    ports.push({ id: `in_ao${i}`, label: `AO${i}`, fullLabel: `AO${i} IN`, row: 'in', group: 'always_on', ch: i, kind: 'sdi', status: 'ok' });
  }
  for (let i = 1; i <= 8; i++) {
    ports.push({ id: `in_sb${i}`, label: `SB${i}`, fullLabel: `SB${i} IN`, row: 'in', group: 'streambank', ch: i + 4, kind: 'sdi', status: 'ok' });
  }
  return ports;
}

/* ============================================================================
   RACK 1, RACK 2 & RACK 3 HARDWARE FACTORIES
   ============================================================================ */
function createRackRoomBase() {
  /* --------------------------------------------------------------------------
     RACK 1 — NETWORK CORE, INTER-RACK PATCHES (U42–38), 100 PASSIVE PATCHES
     (U36–26, ALTERNATING PURPLE/BLACK WIRING), & PDU (U20)
     -------------------------------------------------------------------------- */
  const rack1 = {
    id: 'rack1',
    name: 'RACK 1 • Network Core & Patching',
    subtitle: 'U42–38 Core Net/Patches • U36–26 100-Patch Loom • U20 PDU',
    devices: [
      {
        id: 'r1_routers', uLabel: 'U42', uOrder: 2, type: 'r1_routers',
        hostname: 'CORE-RTR-01 / 02', model: 'Dual Core Broadcast Routers (WAN RTMP & AVS Control VLAN)',
        poweredOn: true, status: 'ok', manualId: 'rack1_network',
        ports: [
          { id: 'mgmt_rtr', label: 'RTR MGMT', kind: 'eth', status: 'ok' },
          { id: 'wan_rtmp', label: 'RTR RTMP', kind: 'eth', status: 'ok' }
        ]
      },
      {
        id: 'r1_net_switch', uLabel: 'U41–40', uOrder: 1, type: 'r1_net_switch',
        hostname: 'SW-CORE-01', model: 'Core AVS Network Switch (All Rack Devices → Routers)',
        poweredOn: true, status: 'ok', manualId: 'rack1_network',
        ports: [
          { id: 'to_rtr_mgmt', label: 'UPLK MGMT', kind: 'eth', status: 'ok' },
          { id: 'to_rtr_rtmp', label: 'UPLK RTMP', kind: 'eth', status: 'ok' },
          { id: 'to_r2_ultrix', label: 'P1 R2-ULT', kind: 'eth', status: 'ok' },
          { id: 'to_r2_rtmp',   label: 'P2 R2-ENC', kind: 'eth', status: 'ok' },
          { id: 'to_r2_cfms',   label: 'P3 R2-CFM', kind: 'eth', status: 'ok' },
          { id: 'to_r3_net',    label: 'P4 R3-NET', kind: 'eth', status: 'ok' }
        ]
      },
      {
        id: 'r1_net_patch', uLabel: 'U39–38', uOrder: 0, type: 'r1_net_patch',
        passive: true,
        hostname: 'PATCH-NET-R2/R3', model: 'Inter-Rack Networking Patch Panel (Rack 2 & Rack 3 Links)',
        poweredOn: true, status: 'ok', manualId: 'rack1_network',
        ports: [
          { id: 'r2_ultrix', label: 'R2 ULTRIX',   kind: 'eth', status: 'ok' },
          { id: 'r2_rtmp',   label: 'R2 ENC RTMP', kind: 'eth', status: 'ok' },
          { id: 'r2_cfms',   label: 'R2 SB/DASH',  kind: 'eth', status: 'ok' },
          { id: 'r3_net',    label: 'R3 CAST/QSY', kind: 'eth', status: 'ok' }
        ]
      },
      {
        id: 'r1_bulk_patches', uLabel: 'U36–26', uOrder: 0, type: 'r1_bulk_patches',
        passive: true, nonInteractive: true, trainingExcluded: true,
        hostname: 'FACILITY-PATCH-100', model: 'Structured Facility Patch Bay (~100 Patches • Purple/Black Loom)',
        poweredOn: true, status: 'ok', manualId: 'rack1_network',
        patchCount: 100,
        ports: []
      },
      {
        id: 'pdu_r1', uLabel: 'U20', uOrder: 0, type: 'pdu',
        hostname: 'PDU-R1-MAIN', model: 'Rack 1 Primary Power Distribution Unit (20A Rail)',
        poweredOn: true, status: 'ok', manualId: 'seq_power',
        amps: 9.6, ports: []
      }
    ],
    cables: [
      { id: 'c_r1_rtr_mgmt', side: 'rack1', from: 'r1_routers:mgmt_rtr',     to: 'r1_net_switch:to_rtr_mgmt',  media: 'eth', color: '#3b82f6', dressed: true, labeled: true, labelText: 'RT↔SWM', fault: null },
      { id: 'c_r1_rtr_rtmp', side: 'rack1', from: 'r1_routers:wan_rtmp',     to: 'r1_net_switch:to_rtr_rtmp',  media: 'eth', color: '#3b82f6', dressed: true, labeled: true, labelText: 'RT↔SWR', fault: null },
      { id: 'c_r1_p1_ult',   side: 'rack1', from: 'r1_net_switch:to_r2_ultrix', to: 'r1_net_patch:r2_ultrix',  media: 'eth', color: '#3b82f6', dressed: true, labeled: true, labelText: 'SW↔ULT', fault: null },
      { id: 'c_r1_p2_rtmp',  side: 'rack1', from: 'r1_net_switch:to_r2_rtmp',   to: 'r1_net_patch:r2_rtmp',    media: 'eth', color: '#3b82f6', dressed: true, labeled: true, labelText: 'SW↔ENC', fault: null },
      { id: 'c_r1_p3_cfm',   side: 'rack1', from: 'r1_net_switch:to_r2_cfms',   to: 'r1_net_patch:r2_cfms',    media: 'eth', color: '#3b82f6', dressed: true, labeled: true, labelText: 'SW↔CFM', fault: null },
      { id: 'c_r1_p4_r3',    side: 'rack1', from: 'r1_net_switch:to_r3_net',    to: 'r1_net_patch:r3_net',     media: 'eth', color: '#3b82f6', dressed: true, labeled: true, labelText: 'SW↔R3',  fault: null }
    ]
  };

  /* --------------------------------------------------------------------------
     RACK 2 — EXACT LAYOUT TOP TO BOTTOM:
     U42     (1U)  Ross Ultrix
     U41–40  (2U)  Downflow / Waterfall Patch Panel (1U Top Video Out, 1U Bot Video In;
                   First 4 Always-On/Live Feed, Next 8 StreamBank 1–8)
     U39–38  (2U)  StreamBank 1–8 CFMs
     U37–34  (4×1U) Captions (AI Media) — Visible, NOT included in training
     U33–32  (2U)  StreamBank 1–8 Level Processors (openGear)
     U31–30  (2U)  StreamBank 1–8 Encoder Cards (ENC openGear)
     U29–28  (2U)  CFM Dashboard 1, 2, 3 • Always-On Stream Feed
     U20     (1U)  PDU-R2-MAIN
     -------------------------------------------------------------------------- */
  const rack2 = {
    id: 'rack2',
    name: 'RACK 2 • Ultrix, StreamBank 1–8 & Encoders',
    subtitle: 'Ultrix, Downflow Bay, SB 1–8 CFMs, Level Procs, ENC & Dashboards',
    devices: [
      {
        id: 'ultrix', uLabel: 'U42', uOrder: 5, type: 'ultrix',
        hostname: 'ROSS-ULTRIX-01', model: '1U Ross Ultrix Core Router (DashBoard 10.88.4.10 via Rack 1)',
        poweredOn: true, status: 'ok', manualId: 'patch_ultrix',
        lcdText: 'ULTRIX 1U | SW ROUTE: DOWNFLOW → SB 1–8',
        crosspointError: false,
        ports: [
          { id: 'sdi_pgm', label: 'SDI PGM OUT', kind: 'sdi', status: 'ok' }
        ]
      },
      {
        id: 'patch_sdi', uLabel: 'U41–40', uOrder: 0, type: 'patch_sdi',
        passive: true,
        hostname: 'DOWNFLOW-PATCH-BAY', model: '2U Waterfall Patch Panel (U41 Video Out ↓ U40 Video In • AO 1–4 & SB 1–8)',
        poweredOn: true, status: 'ok', manualId: 'patch_ultrix',
        ports: createDownflowPatchPorts()
      },
      {
        id: 'sb_cfms', uLabel: 'U39–38', uOrder: 4, type: 'sb_cfms',
        hostname: 'CFM-STREAMBANK 1–8', model: 'StreamBank 1–8 Chromebox for Meetings Shelf (Net → Rack 1)',
        poweredOn: true, status: 'ok', manualId: 'sb_cfms_dashboards',
        nodes: Array.from({ length: 8 }, (_, idx) => ({
          id: `sb${idx + 1}`,
          name: `SB-${idx + 1}`,
          status: 'ok',
          crd: 'Online'
        })),
        ports: []
      },
      {
        id: 'aimedia_1', uLabel: 'U37', uOrder: 0, type: 'aimedia_slot',
        passive: true, nonInteractive: true, trainingExcluded: true, slotIndex: 1,
        hostname: 'AI MEDIA • CAPTIONS 1', model: '1U AI Media Caption Encoder (Visual Reference — Excluded from Training)',
        poweredOn: true, status: 'ok', manualId: 'aimedia_ref',
        ports: []
      },
      {
        id: 'aimedia_2', uLabel: 'U36', uOrder: 0, type: 'aimedia_slot',
        passive: true, nonInteractive: true, trainingExcluded: true, slotIndex: 2,
        hostname: 'AI MEDIA • CAPTIONS 2', model: '1U AI Media Caption Encoder (Visual Reference — Excluded from Training)',
        poweredOn: true, status: 'ok', manualId: 'aimedia_ref',
        ports: []
      },
      {
        id: 'aimedia_3', uLabel: 'U35', uOrder: 0, type: 'aimedia_slot',
        passive: true, nonInteractive: true, trainingExcluded: true, slotIndex: 3,
        hostname: 'AI MEDIA • CAPTIONS 3', model: '1U AI Media Caption Encoder (Visual Reference — Excluded from Training)',
        poweredOn: true, status: 'ok', manualId: 'aimedia_ref',
        ports: []
      },
      {
        id: 'aimedia_4', uLabel: 'U34', uOrder: 0, type: 'aimedia_slot',
        passive: true, nonInteractive: true, trainingExcluded: true, slotIndex: 4,
        hostname: 'AI MEDIA • CAPTIONS 4', model: '1U AI Media Caption Encoder (Visual Reference — Excluded from Training)',
        poweredOn: true, status: 'ok', manualId: 'aimedia_ref',
        ports: []
      },
      {
        id: 'lvl_frame', uLabel: 'U33–32', uOrder: 3, type: 'lvl_frame',
        hostname: 'OPENGEAR-LVL-01', model: '2U StreamBank 1–8 Level Processors Frame (Odd Slots 1/3/5/7)',
        poweredOn: true, status: 'ok', manualId: 'opengear_frame',
        doorOpen: false,
        cards: createDefaultLevelProcCards(),
        ports: [
          { id: 'sdi_in',  label: 'SDI IN',  kind: 'sdi', status: 'ok' },
          { id: 'sdi_out', label: 'SDI OUT', kind: 'sdi', status: 'ok' }
        ]
      },
      {
        id: 'enc_frame', uLabel: 'U31–30', uOrder: 2, type: 'enc_frame',
        hostname: 'OPENGEAR-ENC-01', model: '2U StreamBank 1–8 Encoder Cards Frame (ENC • Odd Slots 1/3/5/7)',
        poweredOn: true, status: 'ok', manualId: 'opengear_frame',
        doorOpen: false,
        cards: createDefaultEncoderCards(),
        ports: [
          { id: 'sdi_in', label: 'SDI IN', kind: 'sdi', status: 'ok' }
        ]
      },
      {
        id: 'cfm_dashboards', uLabel: 'U29–28', uOrder: 1, type: 'cfm_dashboards',
        hostname: 'CFM DASHBOARD 1 / 2 / 3', model: '2U CFM Dashboards 1–3 • Always-On Stream Feed Monitor',
        poweredOn: true, status: 'ok', manualId: 'sb_cfms_dashboards',
        nodes: [
          { id: 'dash1', name: 'DASH 1', status: 'ok', crd: 'Online' },
          { id: 'dash2', name: 'DASH 2', status: 'ok', crd: 'Online' },
          { id: 'dash3', name: 'DASH 3', status: 'ok', crd: 'Online' }
        ],
        ports: []
      },
      {
        id: 'pdu_r2', uLabel: 'U20', uOrder: 0, type: 'pdu',
        hostname: 'PDU-R2-MAIN', model: 'Rack 2 Primary Power Distribution Unit (20A Rail)',
        poweredOn: true, status: 'ok', manualId: 'seq_power',
        amps: 13.8, ports: []
      }
    ],
    cables: [
      { id: 'c_r2_ult_lvl', side: 'rack2', from: 'ultrix:sdi_pgm',   to: 'lvl_frame:sdi_in', media: 'sdi', color: '#06b6d4', dressed: true, labeled: true, labelText: 'ULT↔LV', fault: null },
      { id: 'c_r2_lvl_enc', side: 'rack2', from: 'lvl_frame:sdi_out', to: 'enc_frame:sdi_in', media: 'sdi', color: '#06b6d4', dressed: true, labeled: true, labelText: 'LV↔ENC', fault: null }
    ]
  };

  /* --------------------------------------------------------------------------
     RACK 3 — EXACT LAYOUT TOP TO BOTTOM:
     U42     (1U)  Always-On SD Card Stream Caster
     U41     (1U)  Dual 1U Bay: Echo Test CFM (Left) + Audio Cal CFM (Right)
     U34–31  (4U)  Dual Q-SYS Cores A / B
     U20     (1U)  PDU-R3-MAIN
     -------------------------------------------------------------------------- */
  const rack3 = {
    id: 'rack3',
    name: 'RACK 3 • Always-On Caster, CFMs & Q-SYS',
    subtitle: '1U SD Caster, 1U Echo/AudioCal CFMs, Q-SYS Cores & PDU',
    devices: [
      {
        id: 'bm_box', uLabel: 'U42', uOrder: 3, type: 'blackmagic',
        hostname: 'ALWAYS-ON-CASTER', model: '1U Always-On SD Card Stream Caster (NASA QA Feed)',
        poweredOn: true, status: 'ok', manualId: 'blackmagic',
        inputLabel: 'SD SLOT 1 • CASTER',
        contentName: 'NASA_QA_FEED.mov',
        sdCardInserted: true,
        loopMode: true, // true => Loop "1" icon; false => Single Play (FREEZES!)
        ports: [
          { id: 'sdi_out1', label: 'SDI OUT 1', kind: 'sdi', status: 'ok' }
        ]
      },
      {
        id: 'cfm_echotest', uLabel: 'U41', uOrder: 2, type: 'cfm_unit',
        halfRackPair: 'r3_cfm_1u', halfSide: 'left',
        hostname: 'ECHO TEST CFM', model: '1U Half-Rack Echo Test CFM (Paired w/ Q-SYS Core B)',
        poweredOn: true, status: 'ok', manualId: 'qsys_audiocal',
        iapReady: true, ccUpstream: true, twinYellow: true,
        mimoAttached: false,
        ports: [
          { id: 'mimo_port', label: 'MIMO', kind: 'mimo', status: 'empty' },
          { id: 'qsys_link', label: 'Q-SYS B', kind: 'audio', status: 'ok' }
        ]
      },
      {
        id: 'cfm_audiocal', uLabel: 'U41', uOrder: 2, type: 'cfm_unit',
        halfRackPair: 'r3_cfm_1u', halfSide: 'right',
        hostname: 'AUDIO CAL CFM', model: '1U Half-Rack Audio Cal CFM (Paired w/ Q-SYS Core A)',
        poweredOn: true, status: 'ok', manualId: 'qsys_audiocal',
        iapReady: true, ccUpstream: true, twinYellow: true,
        mimoAttached: false,
        ports: [
          { id: 'mimo_port', label: 'MIMO', kind: 'mimo', status: 'empty' },
          { id: 'qsys_link', label: 'Q-SYS A', kind: 'audio', status: 'ok' }
        ]
      },
      {
        id: 'qsys_cores', uLabel: 'U34–31', uOrder: 1, type: 'qsys_cores',
        hostname: 'QSYS-CORE-A / B', model: 'Dual Q-SYS Cores (Automated Call Recovery & Aliasing)',
        poweredOn: true, status: 'ok', manualId: 'qsys_audiocal',
        coreAScriptOk: true,
        coreBScriptOk: true,
        aliasingFault: false,
        ports: [
          { id: 'core_a_in', label: 'CORE A IN', kind: 'audio', status: 'ok' },
          { id: 'core_b_in', label: 'CORE B IN', kind: 'audio', status: 'ok' }
        ]
      },
      {
        id: 'pdu_r3', uLabel: 'U20', uOrder: 0, type: 'pdu',
        hostname: 'PDU-R3-MAIN', model: 'Rack 3 Primary Power Distribution Unit (20A Rail)',
        poweredOn: true, status: 'ok', manualId: 'seq_power',
        amps: 7.4, ports: []
      }
    ],
    cables: [
      { id: 'c_r3_qb', side: 'rack3', from: 'cfm_echotest:qsys_link', to: 'qsys_cores:core_b_in', media: 'audio', color: '#10b981', dressed: true, labeled: true, labelText: 'ECH↔QB', fault: null },
      { id: 'c_r3_qa', side: 'rack3', from: 'cfm_audiocal:qsys_link', to: 'qsys_cores:core_a_in', media: 'audio', color: '#10b981', dressed: true, labeled: true, labelText: 'CAL↔QA', fault: null }
    ]
  };

  return { rack1, rack2, rack3 };
}

function createFreshStreamState() {
  return {
    selectedChannel: 'main', // 'always_on' | 'main' | 'audiocal'
    activeEncoderSlot: 1,    // 1 (Primary SB 1-2) or 3 (Backup SB 3-4)
    cid: 'CID-AVS-9041-A',
    expectedCid: 'CID-AVS-9041-A',
    alwaysOnCid: 'CID-AVS-QA-LOOP1',
    audioCalCid: 'CID-AVS-QSYSCAL',
    rtmpTimedOut: false,
    cidMismatch: false,
    ccPreviewOn: true,
    audioDependsOnQsys: false,
    ytInspected: false
  };
}

/* ============================================================================
   CROSS-RACK HARDWARE & NETWORK LINK HELPERS
   ============================================================================ */
function findDevAny(racks, devId) {
  if (!racks) return null;
  return (racks.rack1 && racks.rack1.devices.find(d => d.id === devId))
    || (racks.rack2 && racks.rack2.devices.find(d => d.id === devId))
    || (racks.rack3 && racks.rack3.devices.find(d => d.id === devId))
    || null;
}

function findCableBetween(rack, a, b) {
  if (!rack) return null;
  return rack.cables.find(c => (c.from === a && c.to === b) || (c.from === b && c.to === a)) || null;
}

function hasCable(rack, a, b, opts = {}) {
  if (!rack) return false;
  return rack.cables.some(c => {
    const match = (c.from === a && c.to === b) || (c.from === b && c.to === a);
    if (!match) return false;
    if (opts.media && c.media !== opts.media) return false;
    if (opts.healthy && c.fault) return false;
    if (opts.dressed && !c.dressed) return false;
    if (opts.labeled && !c.labeled) return false;
    return true;
  });
}

function hasPhysicalOverride(racks) {
  if (!racks || !racks.rack2) return false;
  return racks.rack2.cables.some(c => c.from.startsWith('patch_sdi:') || c.to.startsWith('patch_sdi:'));
}

function isHardwiredToRoss(racks) {
  if (!racks) return false;
  const pdu1 = findDevAny(racks, 'pdu_r1');
  const rtr = findDevAny(racks, 'r1_routers');
  const sw = findDevAny(racks, 'r1_net_switch');
  const pdu2 = findDevAny(racks, 'pdu_r2');
  const ult = findDevAny(racks, 'ultrix');
  if (!pdu1 || !rtr || !sw || !pdu2 || !ult) return false;
  if (!pdu1.poweredOn || !rtr.poweredOn || !sw.poweredOn || !pdu2.poweredOn || !ult.poweredOn) return false;
  const rtrLink = hasCable(racks.rack1, 'r1_routers:mgmt_rtr', 'r1_net_switch:to_rtr_mgmt', { media: 'eth', healthy: true });
  const ultPatch = hasCable(racks.rack1, 'r1_net_switch:to_r2_ultrix', 'r1_net_patch:r2_ultrix', { media: 'eth', healthy: true });
  return rtrLink && ultPatch;
}

function getR1RtmpUplinkStatus(racks) {
  if (!racks) return { up: false, fault: 'missing', reason: 'Rack state unavailable' };
  const pdu1 = findDevAny(racks, 'pdu_r1');
  const rtr = findDevAny(racks, 'r1_routers');
  const sw = findDevAny(racks, 'r1_net_switch');
  if (!pdu1.poweredOn || !sw.poweredOn || !rtr.poweredOn) {
    return { up: false, fault: 'power', reason: 'Rack 1 Network Core (PDU / Switch / Routers) powered OFF.' };
  }
  const patchCab = findCableBetween(racks.rack1, 'r1_net_switch:to_r2_rtmp', 'r1_net_patch:r2_rtmp');
  const rtrCab = findCableBetween(racks.rack1, 'r1_routers:wan_rtmp', 'r1_net_switch:to_rtr_rtmp');
  if (!patchCab) {
    return { up: false, fault: 'missing_patch', reason: 'Missing Rack 1 Cat6A patch between SW-CORE-01 (P2 R2-ENC) and PATCH-NET-R2/R3 (R2 ENC RTMP).' };
  }
  if (!rtrCab) {
    return { up: false, fault: 'missing_router', reason: 'Missing Rack 1 Cat6A uplink between SW-CORE-01 (UPLK RTMP) and CORE-RTR-01/02 (RTR RTMP).' };
  }
  if (patchCab.fault === 'packet_loss' || rtrCab.fault === 'packet_loss') {
    return {
      up: true,
      fault: 'packet_loss',
      reason: rtrCab.fault === 'packet_loss'
        ? 'High Packet Loss (14.8%): Faulted Rack 1 Switch ↔ Core Router RTMP uplink cable.'
        : 'High Packet Loss (14.8%): Faulted Rack 1 Switch ↔ R2 ENC RTMP patch cable.'
    };
  }
  if (patchCab.fault || rtrCab.fault) {
    return { up: false, fault: 'link_fault', reason: 'Rack 1 RTMP Ethernet link fault detected.' };
  }
  return { up: true, fault: null, reason: null };
}

function getAnyOpenDoorFrame(racks) {
  if (!racks) return null;
  const lvl = findDevAny(racks, 'lvl_frame');
  if (lvl && lvl.doorOpen) return lvl;
  const enc = findDevAny(racks, 'enc_frame');
  if (enc && enc.doorOpen) return enc;
  return null;
}

/* ============================================================================
   LIVE YOUTUBE STREAM HEALTH COMPUTATION (DERIVED FROM REAL RACK 1/2/3 STATE)
   ============================================================================ */
function computeYoutubeState(s) {
  const racks = s.racks;
  const st = s.stream;
  if (!racks || !st) {
    return { status: 'EXCELLENT', videoOk: true, audioOk: true, frozen: false, noMedia: false, wrongFeed: false, glitches: false, audioDelayMs: 0, packetLossPct: 0, bitrateKbps: 6200, captionsOk: true, rtmpStatus: 'CONNECTED', cidStatus: 'VALID', cid: 'CID-AVS-9041-A', issues: [], chat: [] };
  }

  const r2 = racks.rack2;
  const pdu2 = findDevAny(racks, 'pdu_r2');
  const pdu3 = findDevAny(racks, 'pdu_r3');
  const ultrix = findDevAny(racks, 'ultrix');
  const lvlFrame = findDevAny(racks, 'lvl_frame');
  const encFrame = findDevAny(racks, 'enc_frame');
  const sbCfms = findDevAny(racks, 'sb_cfms');
  const dashCluster = findDevAny(racks, 'cfm_dashboards');
  const bmBox = findDevAny(racks, 'bm_box');
  const cfmCal = findDevAny(racks, 'cfm_audiocal');
  const cfmEcho = findDevAny(racks, 'cfm_echotest');
  const qsys = findDevAny(racks, 'qsys_cores');

  const ch = st.selectedChannel || 'main';
  const activeEnc = encFrame.cards.find(c => c.slot === st.activeEncoderSlot) || encFrame.cards[0];
  const rtmpNet = getR1RtmpUplinkStatus(racks);

  const sdiUltLvl = findCableBetween(r2, 'ultrix:sdi_pgm', 'lvl_frame:sdi_in');
  const sdiLvlEnc = findCableBetween(r2, 'lvl_frame:sdi_out', 'enc_frame:sdi_in');

  let videoOk = true;
  let audioOk = true;
  let frozen = false;
  let noMedia = false;
  let wrongFeed = false;
  let glitches = false;
  let audioDelayMs = 0;
  let packetLossPct = 0.0;
  let bitrateKbps = 6200;
  // AI Media is visible on Rack 2 as reference hardware and excluded from training,
  // so captions remain nominal whenever program video is healthy.
  let captionsOk = true;
  let rtmpStatus = 'CONNECTED';
  let cidStatus = 'VALID';
  let cid = ch === 'always_on' ? st.alwaysOnCid : (ch === 'audiocal' ? st.audioCalCid : st.cid);
  const issues = [];
  const chat = [];

  // 1) ALWAYS-ON CHANNEL (NASA QA FEED — Rack 3 1U SD Card Caster)
  if (ch === 'always_on') {
    if (!pdu3.poweredOn || !bmBox.poweredOn) {
      videoOk = false; audioOk = false; bitrateKbps = 0; rtmpStatus = 'DISCONNECTED';
      issues.push('No Video/Audio: Rack 3 1U Always-On Stream Caster is powered OFF.');
      chat.push({ user: '@QA_Monitor', msg: 'Always-On NASA QA feed is completely dark! Check Rack 3 U42 Caster power.', tone: 'err' });
    } else if (!bmBox.sdCardInserted) {
      videoOk = false; audioOk = false; noMedia = true; bitrateKbps = 0; rtmpStatus = 'NO_MEDIA';
      issues.push('No SD Card Media: Insert Always-On QA SDXC Card into Rack 3 U42 Stream Caster!');
      chat.push({ user: '@QA_Monitor', msg: 'Always-On Caster reports NO SD CARD! Load the NASA QA SD card into Rack 3 U42.', tone: 'err' });
    } else if (!bmBox.loopMode) {
      frozen = true; bitrateKbps = 420;
      issues.push('Stream Frozen: Rack 3 1U Caster in single-play mode (missing Loop "1" icon).');
      chat.push({ user: '@QA_Monitor', msg: 'NASA Always-On video froze at 00:08:14! Enable Loop "1" on the Rack 3 U42 Caster.', tone: 'warn' });
    }
    if (st.rtmpTimedOut) {
      videoOk = false; audioOk = false; bitrateKbps = 0; rtmpStatus = 'TIMEOUT'; cidStatus = 'EXPIRED';
      issues.push('Always-On Stream Timeout: Outage dropped feed too long — Re-Init RTMP & CID required.');
      chat.push({ user: '@StreamOps', msg: 'Always-On CID timed out after the power blip. Verify SD Card + Loop "1" then Re-Init RTMP here!', tone: 'err' });
    }
  }

  // 2) AUDIOCAL / ECHO CHANNEL (Rack 3 1U Dual CFMs + Q-SYS Cores)
  if (ch === 'audiocal') {
    if (!pdu3.poweredOn || !qsys.poweredOn) {
      videoOk = false; audioOk = false; bitrateKbps = 0; rtmpStatus = 'DISCONNECTED';
      issues.push('No Signal: Rack 3 Q-SYS Cores powered OFF.');
    } else {
      if (cfmCal.mimoAttached || cfmEcho.mimoAttached) {
        audioOk = false;
        issues.push('Missing Audio: Mimo Panel attached on Rack 3 U41 CFM is disrupting Q-SYS automation scripts!');
        chat.push({ user: '@AudioCal_Bot', msg: 'ERROR: Q-SYS call recovery script interrupted! Unplug any attached Mimo panel on Rack 3 U41.', tone: 'err' });
      }
      if (qsys.aliasingFault) {
        audioDelayMs = 460;
        issues.push('Audio Aliasing / Delay (+460ms): Q-SYS Core B script stuck — needs localized Mimo diagnostic reset.');
        chat.push({ user: '@AVS_Engineer', msg: 'Echo Test has +460ms aliasing delay. Attach Mimo to Echo Test CFM (Rack 3 U41), reset Q-SYS B, then disconnect Mimo!', tone: 'warn' });
      }
    }
  }

  // 3) PRIMARY PROGRAM CHANNEL (Rack 1 Network Core + Rack 2 Ultrix, Downflow Bay, Level Procs & Encoders)
  if (ch === 'main') {
    if (!pdu2.poweredOn || !encFrame.poweredOn) {
      videoOk = false; audioOk = false; bitrateKbps = 0; rtmpStatus = 'DISCONNECTED';
      issues.push('No Video or Audio from Encoders: Rack 2 PDU (U20) or 2U Encoder Frame (U31–30) is powered OFF.');
      chat.push({ user: '@EP_Producer', msg: 'STREAM DOWN! Zero video or audio from StreamBank Encoders — check Rack 2 power!', tone: 'err' });
    } else {
      // Check active Encoder card in 2U OPENGEAR-ENC-01 (Slot 1 Primary SB1-2 or Slot 3 Backup SB3-4)
      if (!activeEnc || activeEnc.extracted || activeEnc.status !== 'ok' || !activeEnc.iapReady || !activeEnc.twinYellow) {
        videoOk = false; audioOk = false; bitrateKbps = 0; rtmpStatus = 'DISCONNECTED';
        issues.push(`No Video/Audio from Encoder Slot ${st.activeEncoderSlot} (${activeEnc ? activeEnc.name : 'N/A'}): IAP / Twin Yellow LED fault.`);
        chat.push({ user: '@EP_Producer', msg: `No video or audio hitting YouTube from 2U ENC Slot ${st.activeEncoderSlot}! Check Ross DashBoard or failover/reseat!`, tone: 'err' });
      }

      // Check Rack 1 RTMP Ethernet Switch / Router Uplink
      if (!rtmpNet.up) {
        videoOk = false; audioOk = false; bitrateKbps = 0; rtmpStatus = 'DISCONNECTED';
        issues.push(`RTMP Disconnected (Rack 1): ${rtmpNet.reason}`);
        chat.push({ user: '@StreamOps', msg: 'RTMP ingest link is dead — check Rack 1 U42–U38 Switch/Router patches!', tone: 'err' });
      } else if (rtmpNet.fault === 'packet_loss') {
        packetLossPct = 14.8; bitrateKbps = 1820; glitches = true;
        issues.push(rtmpNet.reason);
        chat.push({ user: '@Viewer_QA', msg: 'Video is buffering and super pixelated — seeing 14.8% packet loss! Check Rack 1 RTMP Ethernet cabling!', tone: 'warn' });
      }

      // Check SDI Ingest (Ultrix → Level Procs → Encoders) & Ultrix Crosspoint
      if (!ultrix.poweredOn || !lvlFrame.poweredOn || !sdiUltLvl || sdiUltLvl.fault || !sdiLvlEnc || sdiLvlEnc.fault) {
        videoOk = false; bitrateKbps = 0;
        issues.push('No Video Input: Rack 2 12G-SDI chain (Ultrix → 2U Level Procs → 2U Encoders) lost or powered OFF.');
      } else if (ultrix.crosspointError) {
        videoOk = false; bitrateKbps = 0;
        issues.push('No Video: Rack 2 1U Ross Ultrix crosspoint unrouted (Open Ross DashBoard via Rack 1 hardwired Ethernet).');
        chat.push({ user: '@EP_Producer', msg: 'Encoders are online but receiving black video — check Ross Ultrix crosspoints!', tone: 'warn' });
      }

      // Check Physical Downflow Patch Panel Override (Rack 2 U41–40)
      if (hasPhysicalOverride(racks)) {
        wrongFeed = true;
        issues.push('Wrong Feed on Stream: Physical BNC patch cord on Rack 2 Downflow Patch Bay (U41–40) is overriding Ross Ultrix!');
        chat.push({ user: '@EP_Producer', msg: 'Wrong feed / Always-On test bars airing on StreamBank 1! Check Rack 2 U41–40 Downflow Patch Bay!', tone: 'warn' });
      }

      // Check 2U Level Processors Frame (OPENGEAR-LVL-01) for Audio Delay / Missing Audio / Airflow
      const faultLvlDelay = lvlFrame.cards.find(c => c.populated && (c.extracted || c.fault === 'audio_delay'));
      const faultLvlNoAudio = lvlFrame.cards.find(c => c.populated && c.fault === 'no_audio');
      const blockedLvlGap = lvlFrame.cards.find(c => !c.populated && c.blocked);
      if (faultLvlDelay) {
        audioDelayMs = 640;
        issues.push(`Severe Audio Delay (+640ms): ${faultLvlDelay.name} (2U Level Procs Slot ${faultLvlDelay.slot}) sync buffer lockup — hard card reseat required.`);
        chat.push({ user: '@EP_Producer', msg: `Audio is +640ms behind video! Check 2U Level Processors (Rack 2 U33–32, Slot ${faultLvlDelay.slot})!`, tone: 'warn' });
      } else if (faultLvlNoAudio) {
        audioOk = false;
        issues.push(`Missing Audio: ${faultLvlNoAudio.name} (2U Level Procs Slot ${faultLvlNoAudio.slot}) audio embedder fault.`);
        chat.push({ user: '@Viewer_QA', msg: 'Video is crisp but there is ZERO audio on the YouTube stream!', tone: 'err' });
      }
      if (blockedLvlGap) {
        glitches = true;
        issues.push(`Thermal Airflow Violation: Open cooling Slot ${blockedLvlGap.slot} in 2U Level Processors frame is blocked.`);
      }

      // Check 2U Encoder Frame Slot 7 Jitter / Airflow Gap
      const encJitter = encFrame.cards.find(c => c.populated && c.fault === 'jitter');
      const blockedEncGap = encFrame.cards.find(c => !c.populated && c.blocked);
      if (encJitter || (encFrame.cards.find(c => c.slot === 7)?.extracted)) {
        packetLossPct = Math.max(packetLossPct, 7.6);
        glitches = true;
        bitrateKbps = Math.min(bitrateKbps, 2900);
        issues.push('Video Glitches & Frame Drops: 2U Encoder Frame Slot 7 (COBALT-ENC SB 7–8) fault or thermal throttling.');
        chat.push({ user: '@Viewer_QA', msg: 'Getting weird frame stutters and green flashes on the stream! Check Rack 2 2U Encoder airflow & Slot 7!', tone: 'warn' });
      }
      if (blockedEncGap) {
        glitches = true;
        issues.push(`Thermal Airflow Violation: Open cooling Slot ${blockedEncGap.slot} in 2U Encoder Frame is blocked (Slots 2/4/6/8 must stay open).`);
      }

      // Check Rack 3 Mimo Panel affecting Program Audio when ticket links them
      if (st.audioDependsOnQsys && (cfmCal.mimoAttached || cfmEcho.mimoAttached)) {
        audioOk = false;
        issues.push('Missing Audio: Mimo Panel attached on Rack 3 U41 CFM is disrupting Q-SYS audio bus!');
        chat.push({ user: '@Audio_Op', msg: 'Program audio dropped out! Someone left a Mimo panel connected on Rack 3 U41!', tone: 'err' });
      }

      // Check RTMP Timeout & CID Mismatch
      if (st.cidMismatch) {
        cidStatus = 'MISMATCH';
        rtmpStatus = 'AUTH_ERR';
        videoOk = false; audioOk = false; bitrateKbps = 0;
        issues.push(`CID Mismatch: Stream pushing to wrong CID (${st.cid}) instead of ${st.expectedCid}.`);
        chat.push({ user: '@StreamOps', msg: `CID mismatch! Expected ${st.expectedCid} — fix CID & Re-Init RTMP in YouTube Control Room!`, tone: 'err' });
      } else if (st.rtmpTimedOut) {
        rtmpStatus = 'TIMEOUT';
        videoOk = false; audioOk = false; bitrateKbps = 0;
        issues.push('RTMP Handshake Timeout: Re-initialize RTMP ingest in YouTube Control Room.');
      }
    }

    // Check StreamBank 1-8 CFMs & CFM Dashboards 1-3 offline warnings
    const downSb = sbCfms ? sbCfms.nodes.filter(n => n.status !== 'ok') : [];
    if (downSb.length) {
      chat.push({ user: '@StreamBank_Ops', msg: `${downSb.map(n => n.name).join(', ')} offline in Rack 2 U39–38 StreamBank CFMs — physical reboot needed!`, tone: 'warn' });
    }
    const downDash = dashCluster ? dashCluster.nodes.filter(n => n.status !== 'ok') : [];
    if (downDash.length) {
      chat.push({ user: '@AVS_Desk', msg: `CFM ${downDash.map(n => n.name).join(', ')} grayed out in Chrome Remote Desktop — physical reboot needed at Rack 2 U29–28!`, tone: 'warn' });
    }
  }

  // Rear Rack Door Alarm check (either 2U Level Procs OR 2U Encoders door open!)
  const openDoorDev = getAnyOpenDoorFrame(racks);
  if (openDoorDev) {
    chat.unshift({ user: '@RackRoom_Sensor', msg: `ALARM: Rear rack wall door/thermal sensor sounding! Close ${openDoorDev.hostname} door on Rack 2!`, tone: 'err' });
  }

  let status = 'EXCELLENT';
  if (!videoOk || rtmpStatus === 'DISCONNECTED' || rtmpStatus === 'TIMEOUT' || rtmpStatus === 'AUTH_ERR' || rtmpStatus === 'NO_MEDIA') status = 'OFFLINE';
  else if (!audioOk || frozen || wrongFeed || glitches || audioDelayMs > 50 || packetLossPct > 1.0) status = 'DEGRADED';

  if (status === 'EXCELLENT' && !chat.length) {
    chat.push({ user: '@EP_Producer', msg: 'Video 1080p60, stereo audio sync (0ms), Rack 1 RTMP & StreamBank 1–8 feeds look rock solid!', tone: 'ok' });
    chat.push({ user: '@QA_Monitor', msg: `Stream health EXCELLENT on ${cid} — 0.0% packet loss.`, tone: 'ok' });
  }

  return {
    channel: ch,
    status,
    videoOk,
    audioOk,
    frozen,
    noMedia,
    wrongFeed,
    glitches,
    audioDelayMs,
    packetLossPct,
    bitrateKbps,
    captionsOk,
    rtmpStatus,
    cidStatus,
    cid,
    issues,
    chat
  };
}

/* ============================================================================
   18 AVS BREAKFIX TICKETS (L1–L3, RACK 1 / RACK 2 / RACK 3 — AI MEDIA EXCLUDED)
   ============================================================================ */
const TICKETS = [
  // -------------------- LEVEL 1: DAILY QA & MONITORING --------------------
  {
    id: 'AVS-101', level: 1, levelLabel: 'L1 QA', priority: 'P1', slaMinutes: 6, xpReward: 120,
    defaultRack: 'rack3', defaultChannel: 'always_on',
    title: 'Always-On Stream Frozen — 1U Caster Single-Play Mode',
    summary: 'The Always-On QA NASA feed on YouTube froze after one playback cycle. Inspect YT Live, then fix the 1U SD Card Caster at the top of Rack 3 (U42) so it loops continuously.',
    symptoms: ['YouTube Always-On QA feed frozen at end of clip', 'Rack 3 U42 Always-On Caster LCD shows single Play icon without the "1" loop indicator'],
    setup: (racks, stream) => {
      const bm = findDevAny(racks, 'bm_box');
      bm.loopMode = false; bm.status = 'warn';
      stream.selectedChannel = 'always_on';
    },
    objectives: [
      { id: 'yt_check', text: 'Open YT Live Monitor to confirm the frozen Always-On NASA feed', check: s => !!s.flags.ytOpened, hint: 'Tap the red "YT Live" button at the top right of the rack card.' },
      { id: 'bm_loop',  text: 'Cycle Play mode on Rack 3 U42 Always-On Caster until Loop "1" icon appears', check: s => findDevAny(s.racks, 'bm_box').loopMode === true, hint: 'Switch to Rack 3 and tap the "▶ SINGLE → Fix" button on ALWAYS-ON-CASTER (U42).' },
      { id: 'yt_ok',    text: 'Verify Always-On stream status returns to EXCELLENT', check: s => computeYoutubeState(s).status === 'EXCELLENT', hint: 'Once Loop "1" is active, stream health returns to EXCELLENT.' }
    ],
    rcaTitle: 'SOP Page 1: Always-On Caster Loop "1" Requirement',
    rcaTakeaway: 'When the Rack 3 1U Always-On Caster is left in single-play mode, playback stops after one run and freezes the 24/7 QA stream. Always verify the SD card is seated and the small "1" loop icon is active.'
  },
  {
    id: 'AVS-102', level: 1, levelLabel: 'L1 QA', priority: 'P1', slaMinutes: 6, xpReward: 130,
    defaultRack: 'rack3', defaultChannel: 'audiocal',
    title: 'Missing Audio on AudioCal — Mimo Panel Disrupting Q-SYS',
    summary: 'AudioCal / Echo Test lost audio and Q-SYS call recovery scripts stopped responding. Check YT Live and inspect the 1U Audio Cal CFM on Rack 3 (U41) for a diagnostic Mimo panel left attached.',
    symptoms: ['YT Live AudioCal channel shows flatline VU meters (NO AUDIO)', 'Q-SYS Core A reports automation script interrupted'],
    setup: (racks, stream) => {
      const cal = findDevAny(racks, 'cfm_audiocal');
      const qsys = findDevAny(racks, 'qsys_cores');
      cal.mimoAttached = true; cal.status = 'warn';
      cal.ports.find(p => p.id === 'mimo_port').status = 'warn';
      qsys.coreAScriptOk = false; qsys.status = 'warn';
      racks.rack3.cables.push({ id: 'c_mimo_cal', side: 'rack3', from: 'cfm_audiocal:mimo_port', to: 'qsys_cores:core_a_in', media: 'mimo', color: '#a855f7', dressed: false, labeled: false, labelText: 'MIMO!', fault: 'script_block' });
      stream.selectedChannel = 'audiocal';
    },
    objectives: [
      { id: 'yt_chk', text: 'Inspect YT Live AudioCal channel to confirm Missing Audio alert', check: s => !!s.flags.ytOpened, hint: 'Tap "YT Live" to view the flatlined VU meters and Q-SYS alert.' },
      { id: 'unplug_mimo', text: 'Disconnect the Mimo Panel from AUDIO CAL CFM (Rack 3 U41)', check: s => !findDevAny(s.racks, 'cfm_audiocal').mimoAttached, hint: 'Equip Disconnect / Remove in Tools and tap the purple Mimo wire (or tap "Detach Mimo" on AUDIO CAL CFM at Rack 3 U41).' },
      { id: 'audio_ok', text: 'Confirm Q-SYS automation script & AudioCal audio recover to EXCELLENT', check: s => computeYoutubeState(s).audioOk && computeYoutubeState(s).status === 'EXCELLENT', hint: 'Removing the Mimo panel restores Q-SYS automated call maintenance immediately.' }
    ],
    rcaTitle: 'SOP Page 2: Mimo Panels Must Remain Disconnected',
    rcaTakeaway: 'Mimo panels are strictly for localized troubleshooting on the Rack 3 U41 Echo Test and Audio Cal CFMs. Leaving one connected disrupts Q-SYS Core automation scripts.'
  },
  {
    id: 'AVS-103', level: 1, levelLabel: 'L1 QA', priority: 'P2', slaMinutes: 6, xpReward: 120,
    defaultRack: 'rack2', defaultChannel: 'main',
    title: 'CFM Dashboard 2 Offline After Power Flicker — Physical Reboot',
    summary: 'Following a brief rack room power blip, CFM Dashboard 2 appears grayed out and unreachable in Chrome Remote Desktop. Perform a manual physical reboot in Rack 2 (U29–28).',
    symptoms: ['CFM Dashboard 2 unreachable via Chrome Remote Desktop', 'DASH 2 front power LED offline on Rack 2 U29–28'],
    setup: (racks, stream) => {
      const dash = findDevAny(racks, 'cfm_dashboards');
      dash.nodes[1].status = 'error'; dash.nodes[1].crd = 'Offline (Grayed)';
      dash.status = 'warn';
      stream.selectedChannel = 'main';
    },
    objectives: [
      { id: 'reboot_dash2', text: 'Perform physical front-panel Reboot on DASH 2 at Rack 2 (U29–28)', check: s => findDevAny(s.racks, 'cfm_dashboards').nodes[1].status === 'ok', hint: 'Scroll to CFM DASHBOARD 1 / 2 / 3 (Rack 2, U29–28) and tap the red "Reboot" button on DASH 2.' },
      { id: 'verify_crd',   text: 'Confirm all 3 CFM Dashboards show Online with solid LEDs', check: s => findDevAny(s.racks, 'cfm_dashboards').nodes.every(n => n.status === 'ok'), hint: 'Check that DASH 1, DASH 2, and DASH 3 all report Online.' }
    ],
    rcaTitle: 'Rack 2 U29–28: CFM Dashboard 1, 2, 3 Recovery',
    rcaTakeaway: 'CFM Dashboards 1, 2, and 3 sit in the 2U bay above the Rack 2 PDU and monitor the Always-On stream feed. When Chrome Remote Desktop shows a dashboard grayed out after an outage, physically reboot it at the rack.'
  },
  {
    id: 'AVS-104', level: 1, levelLabel: 'L1 QA', priority: 'P1', slaMinutes: 5, xpReward: 110,
    defaultRack: 'rack2', defaultChannel: 'main',
    title: 'Rear Rack Wall Audio Alarm — 2U Encoder Frame Door Left Open',
    summary: 'A loud perimeter/thermal alarm is sounding from the rear rack wall! Inspect Rack 2 OPENGEAR-ENC-01 (U31–30), verify card LEDs ("IAP ready", "CC upstream", twin yellow), and secure the door.',
    symptoms: ['Rear rack wall audio alarm actively sounding', '2U Encoder Cards chassis protective front door left unlatched'],
    setup: (racks, stream) => {
      const ef = findDevAny(racks, 'enc_frame');
      ef.doorOpen = true; ef.status = 'warn';
      stream.selectedChannel = 'main';
    },
    objectives: [
      { id: 'open_cf',    text: 'Open OPENGEAR-ENC-01 (U31–30) & verify IAP ready / CC upstream / twin yellow LEDs', check: s => !!s.flags.cardFrameInspected, hint: 'Tap "ENC Frame" on OPENGEAR-ENC-01 (Rack 2, U31–30).' },
      { id: 'close_door', text: 'Close the front protective frame door to silence the rear wall alarm', check: s => !findDevAny(s.racks, 'enc_frame').doorOpen, hint: 'Tap "Close Frame Door" inside the Card Frame Workbench.' }
    ],
    rcaTitle: 'SOP Page 4: Front Chassis Door & Rear Perimeter Sensor',
    rcaTakeaway: 'Front doors on both the 2U Level Processors (U33–32) and 2U Encoder Cards (U31–30) frames must stay securely closed during operation to prevent thermal loss and rear rack wall alarms.'
  },
  {
    id: 'AVS-105', level: 1, levelLabel: 'L1 QA', priority: 'P1', slaMinutes: 7, xpReward: 140,
    defaultRack: 'rack2', defaultChannel: 'main',
    title: 'Wrong Feed on YouTube — Downflow Patch Overriding Ross Ultrix',
    summary: 'YouTube Live is broadcasting the Always-On / SMPTE test feed instead of StreamBank 1 Program even though Ross DashBoard looks clean! Clear the physical BNC override on Rack 2 Downflow Patch Panel (U41–40).',
    symptoms: ['YouTube Live showing Wrong Feed / SMPTE Test Bars on CID-AVS-9041-A', 'Physical BNC patch cord plugged from U41 AO1 OUT down into U40 SB1 IN'],
    setup: (racks, stream) => {
      const patch = findDevAny(racks, 'patch_sdi');
      patch.status = 'warn';
      patch.ports.find(p => p.id === 'out_ao1').status = 'warn';
      patch.ports.find(p => p.id === 'in_sb1').status = 'warn';
      racks.rack2.cables.push({ id: 'c_sdi_override', side: 'rack2', from: 'patch_sdi:out_ao1', to: 'patch_sdi:in_sb1', media: 'sdi', color: '#06b6d4', dressed: false, labeled: false, labelText: 'OVRD!', fault: 'override' });
      stream.selectedChannel = 'main';
    },
    objectives: [
      { id: 'yt_bars',     text: 'Check YT Live Monitor to confirm wrong feed / physical downflow override', check: s => !!s.flags.ytOpened, hint: 'Tap "YT Live" to inspect the live player feed.' },
      { id: 'pull_patch',  text: 'Disconnect the physical BNC override cord on Rack 2 Downflow Patch Bay (U41–40)', check: s => !hasPhysicalOverride(s.racks), hint: 'Equip Disconnect / Remove in Tools and tap the messy teal BNC cord patched between U41 AO1 OUT and U40 SB1 IN.' },
      { id: 'verify_prog', text: 'Verify YouTube Live automatically reverts to Ultrix Program feed (EXCELLENT)', check: s => computeYoutubeState(s).status === 'EXCELLENT' && !computeYoutubeState(s).wrongFeed, hint: 'Removing the physical patch cord immediately restores normalled downflow / Ultrix software routing.' }
    ],
    rcaTitle: 'Rack 2 U41–40: Downflow / Waterfall Patch Override Rule',
    rcaTakeaway: 'On the 2U Downflow Patch Panel (U41 Video Out ↓ U40 Video In: Always-On 1–4 & StreamBank 1–8), physical BNC cords override Ross Ultrix software routing. Unplugging leftover test patches restores normalled downflow.'
  },
  {
    id: 'AVS-106', level: 1, levelLabel: 'L1 QA', priority: 'P1', slaMinutes: 8, xpReward: 150,
    defaultRack: 'rack1', defaultChannel: 'main',
    title: 'Packet Loss (14.8%) & Messy RTMP Patch — Rack 1 Switch Recovery',
    summary: 'Viewers report pixelated glitches and 14.8% packet loss on CID-AVS-9041-A. Switch to Rack 1 (U41–38), test the sloppy RTMP patch between SW-CORE-01 and PATCH-NET-R2/R3 with the Signal Scope, replace with fresh Cat6A, Velcro-dress & TIA-606 label!',
    symptoms: ['YouTube Live shows 14.8% Packet Loss & macroblocking', 'Messy, unlabeled Cat6A cable between Rack 1 SW-CORE-01 (P2 R2-ENC) and PATCH-NET-R2/R3 (R2 ENC RTMP)'],
    setup: (racks, stream) => {
      const cab = racks.rack1.cables.find(c => c.id === 'c_r1_p2_rtmp');
      cab.fault = 'packet_loss'; cab.dressed = false; cab.labeled = false; cab.color = '#94a3b8';
      findDevAny(racks, 'r1_net_switch').ports.find(p => p.id === 'to_r2_rtmp').status = 'warn';
      findDevAny(racks, 'r1_net_patch').ports.find(p => p.id === 'r2_rtmp').status = 'warn';
      stream.selectedChannel = 'main';
    },
    objectives: [
      { id: 'scope_bad', text: 'Test the messy RTMP Ethernet patch on Rack 1 with SDI & Net Signal Scope', check: s => !!s.flags.scopedFault, hint: 'On Rack 1, equip SDI & Net Signal Scope in Tools, then tap the messy dashed wire between P2 R2-ENC and R2 ENC RTMP.' },
      { id: 'replace_c', text: 'Disconnect the faulted wire & patch fresh Blue Cat6A between P2 R2-ENC and R2 ENC RTMP', check: s => hasCable(s.racks.rack1, 'r1_net_switch:to_r2_rtmp', 'r1_net_patch:r2_rtmp', { media: 'eth', healthy: true }), hint: 'Use Disconnect / Remove on the broken wire, then pick Cat6A Ethernet (Blue) in Parts and tap P2 R2-ENC → R2 ENC RTMP.' },
      { id: 'dress_lbl', text: 'Velcro-dress the new cable into Rack 1 Panduit duct AND apply a TIA-606 wrap label', check: s => hasCable(s.racks.rack1, 'r1_net_switch:to_r2_rtmp', 'r1_net_patch:r2_rtmp', { media: 'eth', healthy: true, dressed: true, labeled: true }), hint: 'Equip Velcro Cable Dresser and tap the messy blue wire, then equip TIA-606 Cable Labeler and tap it to add the tag.' },
      { id: 'loss_zero', text: 'Confirm 0.0% Packet Loss & EXCELLENT health in YT Live Monitor', check: s => computeYoutubeState(s).status === 'EXCELLENT' && computeYoutubeState(s).packetLossPct === 0, hint: 'Open YT Live to verify 0.0% packet loss and 6,200 kbps.' }
    ],
    rcaTitle: 'Rack 1 Network Patching & Structured Panduit Cabling',
    rcaTakeaway: 'All Rack 2 encoder RTMP traffic traverses the Rack 1 U39–38 inter-rack patch panel into SW-CORE-01 and up to the Core Routers. Scope faulted uplinks, replace with verified Cat6A, Velcro-dress, and apply TIA-606 labels.'
  },

  // -------------------- LEVEL 2: SIGNAL PATH, SYNC & CARD SERVICING --------------------
  {
    id: 'AVS-201', level: 2, levelLabel: 'L2 Signal', priority: 'P1', slaMinutes: 9, xpReward: 180,
    defaultRack: 'rack2', defaultChannel: 'main',
    title: 'No Video or Audio from Encoder SB 1–2 — Hard Card Reseat (2U ENC)',
    summary: 'YouTube Live shows NO DATA (0 kbps — no video or audio). Open Ross DashBoard on Rack 2 U42 to pinpoint the hung card, clip ESD, perform the full 20–30s hard card reseat on Slot 1 of OPENGEAR-ENC-01 (U31–30), and close the frame door!',
    symptoms: ['YouTube Live OFFLINE: 0 kbps, No Video or Audio', '2U ENC Frame Slot 1 (COBALT-ENC SB 1–2) lost "IAP ready" and twin yellow LEDs'],
    setup: (racks, stream) => {
      const card = findDevAny(racks, 'enc_frame').cards.find(c => c.slot === 1);
      card.status = 'error'; card.iapReady = false; card.twinYellow = false; card.fault = 'hung_iap';
      findDevAny(racks, 'enc_frame').status = 'error';
      stream.selectedChannel = 'main';
    },
    objectives: [
      { id: 'ross_chk',  text: 'Inspect YT Live & open Ross DashBoard (Rack 2 U42) to locate the faulted card slot', check: s => !!s.flags.rossOpened, hint: 'Tap "Ross UI" on ROSS-ULTRIX-01 at the top of Rack 2 (U42) to see ENC Slot 1 in fault.' },
      { id: 'reseat_s1', text: 'With ESD clipped, open 2U ENC Frame door & hard-reseat Slot 1 (pull, wait 20–30s, re-seat)', check: s => { const c = findDevAny(s.racks, 'enc_frame').cards.find(x => x.slot === 1); return c.status === 'ok' && c.iapReady && c.twinYellow && !c.extracted && !!s.flags.esdReseat; }, hint: 'Clip ESD on the bottom bar → open ENC Frame (U31–30) → Open Door → Pull Slot 1 → wait for discharge → Re-Seat Slot 1.' },
      { id: 'door_shut', text: 'Close the 2U Encoder Frame door immediately to clear/prevent rear wall alarm', check: s => !findDevAny(s.racks, 'enc_frame').doorOpen, hint: 'Tap "Close Frame Door" right after Slot 1 latches back in.' },
      { id: 'yt_up',     text: 'Confirm "IAP ready", twin yellow LEDs & YouTube Live back EXCELLENT', check: s => computeYoutubeState(s).status === 'EXCELLENT', hint: 'Check YT Live to confirm 1080p60 video and audio restored.' }
    ],
    rcaTitle: 'SOP Page 4: Hard Card Reseating Sequence (2U Encoder Frame)',
    rcaTakeaway: 'When a StreamBank 1–8 encoder card loses "IAP ready" or twin yellow LEDs, verify the slot in Ross DashBoard, pull the lever, wait a full 20–30 seconds for backplane capacitor discharge, re-seat firmly, and close the frame door.'
  },
  {
    id: 'AVS-202', level: 2, levelLabel: 'L2 Signal', priority: 'P1', slaMinutes: 9, xpReward: 190,
    defaultRack: 'rack2', defaultChannel: 'main',
    title: 'Severe Audio Delay (+640ms) — 2U Level Processor Lockup (U33–32)',
    summary: 'Producers on YouTube Live chat report audio lagging +640ms behind video! Confirm lip-sync drift in YT Live, then open the dedicated 2U StreamBank 1–8 Level Processors frame (Rack 2 U33–32) and hard-reseat Slot 1 (LVL-PROC SB 1–2).',
    symptoms: ['YouTube Live A/V Sync meter shows +640ms Audio Delay', '2U Level Processors Frame (U33–32) Slot 1 (LVL-PROC SB 1–2) sync buffer locked up'],
    setup: (racks, stream) => {
      const card = findDevAny(racks, 'lvl_frame').cards.find(c => c.slot === 1);
      card.status = 'warn'; card.twinYellow = false; card.fault = 'audio_delay';
      findDevAny(racks, 'lvl_frame').status = 'warn';
      stream.selectedChannel = 'main';
    },
    objectives: [
      { id: 'yt_sync',   text: 'Open YT Live Monitor to observe the +640ms Audio Delay & Producer chat alert', check: s => !!s.flags.ytOpened, hint: 'Tap "YT Live" to inspect the Audio Sync gauge.' },
      { id: 'reseat_l1', text: 'Clip ESD and hard-reseat LVL-PROC SB 1–2 (2U Level Procs Slot 1) with 20–30s discharge', check: s => { const c = findDevAny(s.racks, 'lvl_frame').cards.find(x => x.slot === 1); return c.status === 'ok' && !c.fault && !c.extracted && !!s.flags.esdReseat; }, hint: 'Clip ESD → open "Level Procs" on OPENGEAR-LVL-01 (Rack 2, U33–32) → Open Door → Pull Slot 1 → wait discharge → Re-Seat.' },
      { id: 'door_ok',   text: 'Close the 2U Level Processors frame door to silence the perimeter alarm', check: s => !findDevAny(s.racks, 'lvl_frame').doorOpen, hint: 'Tap "Close Frame Door" inside the Level Processors Card Frame Workbench.' },
      { id: 'sync_0ms',  text: 'Verify 0 ms Audio Sync & EXCELLENT stream status in YT Live', check: s => computeYoutubeState(s).audioDelayMs === 0 && computeYoutubeState(s).status === 'EXCELLENT', hint: 'Open YT Live to confirm Audio Sync is back at 0 ms (Locked).' }
    ],
    rcaTitle: 'Audio Delay Troubleshooting — Dedicated 2U Level Processors Frame',
    rcaTakeaway: 'StreamBank 1–8 Level Processors live in their own 2U frame (Rack 2 U33–32) directly above the 2U Encoder Cards frame. When video is crisp but audio lags +640ms behind, hard-reseating the locked Level Proc card restores 0 ms sync.'
  },
  {
    id: 'AVS-203', level: 2, levelLabel: 'L2 Signal', priority: 'P2', slaMinutes: 8, xpReward: 170,
    defaultRack: 'rack1', defaultChannel: 'main',
    title: 'Ross DashBoard Unreachable — Rack 1 Hardwired Patch & Ultrix Crosspoint',
    summary: 'YouTube Live shows black video because a Ross Ultrix crosspoint dropped, but Ross DashBoard will NOT connect! Patch hardwired Blue Cat6A on Rack 1 (SW-CORE-01 ↔ PATCH-NET R2 ULTRIX), dress & label it, then restore the crosspoint on Rack 2 U42.',
    symptoms: ['YouTube Live receiving black video (0 kbps)', 'Ross DashBoard refused — hardwired Ethernet link on Rack 1 (P1 R2-ULT ↔ R2 ULTRIX) is missing'],
    setup: (racks, stream) => {
      racks.rack1.cables = racks.rack1.cables.filter(c => c.id !== 'c_r1_p1_ult');
      const ult = findDevAny(racks, 'ultrix');
      ult.crosspointError = true; ult.status = 'warn';
      ult.lcdText = 'ULTRIX 1U | CROSSPOINT UNROUTED';
      findDevAny(racks, 'r1_net_switch').ports.find(p => p.id === 'to_r2_ultrix').status = 'empty';
      findDevAny(racks, 'r1_net_patch').ports.find(p => p.id === 'r2_ultrix').status = 'empty';
      stream.selectedChannel = 'main';
    },
    objectives: [
      { id: 'wire_eth',  text: 'Rack 1: Patch Blue Cat6A between SW-CORE-01 (P1 R2-ULT) and PATCH-NET-R2/R3 (R2 ULTRIX)', check: s => hasCable(s.racks.rack1, 'r1_net_switch:to_r2_ultrix', 'r1_net_patch:r2_ultrix', { media: 'eth', healthy: true }), hint: 'On Rack 1, pick Cat6A Ethernet (Blue) in Parts, then tap P1 R2-ULT → R2 ULTRIX.' },
      { id: 'hygiene',   text: 'Rack 1: Velcro-dress & TIA-606 label the hardwired Ultrix Ethernet patch', check: s => hasCable(s.racks.rack1, 'r1_net_switch:to_r2_ultrix', 'r1_net_patch:r2_ultrix', { media: 'eth', healthy: true, dressed: true, labeled: true }), hint: 'Use Velcro Cable Dresser and TIA-606 Labeler directly on the new blue wire in Rack 1.' },
      { id: 'fix_xpt',   text: 'Rack 2: Open Ross DashBoard (U42) & restore software crosspoint', check: s => !findDevAny(s.racks, 'ultrix').crosspointError && computeYoutubeState(s).status === 'EXCELLENT', hint: 'Switch to Rack 2 → tap "Ross UI" on ROSS-ULTRIX-01 (U42) → tap "Restore Route".' }
    ],
    rcaTitle: 'SOP Page 3: Hardwired Ethernet via Rack 1 for Ross DashBoard',
    rcaTakeaway: 'Direct IP access to Ross DashBoard (10.88.4.10) requires an intact hardwired Ethernet path from Rack 2 Ultrix through Rack 1 PATCH-NET-R2/R3 into SW-CORE-01 and CORE-RTR-01.'
  },
  {
    id: 'AVS-204', level: 2, levelLabel: 'L2 Signal', priority: 'P1', slaMinutes: 7, xpReward: 180,
    defaultRack: 'rack3', defaultChannel: 'always_on',
    title: 'Always-On Stream Dark — Missing SD Card in Rack 3 1U Caster',
    summary: 'The Always-On stream went completely dark and YouTube Live reports NO MEDIA! Inspect YT Live, load an Always-On QA SDXC Card from Parts into the Rack 3 U42 1U Stream Caster, and verify Loop "1" playback returns to EXCELLENT.',
    symptoms: ['YouTube Live Always-On channel OFFLINE (NO_MEDIA / 0 kbps)', 'Rack 3 U42 1U Always-On Stream Caster SD Card slot is empty'],
    setup: (racks, stream) => {
      const bm = findDevAny(racks, 'bm_box');
      bm.sdCardInserted = false;
      bm.loopMode = false;
      bm.status = 'error';
      stream.selectedChannel = 'always_on';
    },
    objectives: [
      { id: 'yt_nomedia', text: 'Open YT Live Monitor to confirm NO SD CARD MEDIA alert on Always-On channel', check: s => !!s.flags.ytOpened, hint: 'Tap "YT Live" to confirm the Always-On stream is dark with NO_MEDIA.' },
      { id: 'insert_sd',  text: 'Insert Always-On QA SDXC Card into the Rack 3 U42 1U Stream Caster', check: s => findDevAny(s.racks, 'bm_box').sdCardInserted === true, hint: 'Open Parts → select "Always-On QA SDXC Card" → tap the SD slot on ALWAYS-ON-CASTER (Rack 3 U42).' },
      { id: 'enable_lp',  text: 'Enable Loop "1" mode on the Rack 3 1U Stream Caster', check: s => findDevAny(s.racks, 'bm_box').loopMode === true, hint: 'Tap "▶ SINGLE → Fix" on ALWAYS-ON-CASTER until Loop "1" (↻1 LOOP) is active.' },
      { id: 'ao_live',    text: 'Confirm Always-On NASA feed is streaming EXCELLENT in YT Live', check: s => computeYoutubeState(s).status === 'EXCELLENT', hint: 'Check YT Live to confirm NASA QA playback is live and looping.' }
    ],
    rcaTitle: 'Rack 3 U42: Always-On SD Card Caster Media Recovery',
    rcaTakeaway: 'The top 1U device in Rack 3 acts as the dedicated Always-On SD Card Stream Caster. Always verify the QA SDXC card is seated securely and Loop "1" mode is engaged after any card swap.'
  },
  {
    id: 'AVS-205', level: 2, levelLabel: 'L2 Signal', priority: 'P2', slaMinutes: 9, xpReward: 190,
    defaultRack: 'rack3', defaultChannel: 'audiocal',
    title: 'Echo Test Aliasing Delay — Localized Mimo Attach, Reset & Disconnect!',
    summary: 'Echo Test audio has +460ms aliasing delay on Q-SYS Core B. Temporarily attach a Mimo Panel to the 1U Echo Test CFM (Rack 3 U41 Left) to trigger localized Q-SYS Core B script recovery, then IMMEDIATELY disconnect the Mimo Panel!',
    symptoms: ['YT Live AudioCal channel shows +460ms aliasing delay', 'Q-SYS Core B needs localized diagnostic reset via temporary Mimo Panel on Echo Test CFM'],
    setup: (racks, stream) => {
      const qsys = findDevAny(racks, 'qsys_cores');
      qsys.aliasingFault = true; qsys.coreBScriptOk = false; qsys.status = 'warn';
      stream.selectedChannel = 'audiocal';
    },
    objectives: [
      { id: 'attach_m', text: 'Temporarily attach Mimo Diagnostic Panel to ECHO TEST CFM (Rack 3 U41 Left)', check: s => !!s.flags.mimoAttachedEcho, hint: 'Pick Mimo Diagnostic Panel in Parts, then tap MIMO on ECHO TEST CFM (Rack 3, U41 left side).' },
      { id: 'reset_qb', text: 'Trigger localized Q-SYS Core B Aliasing Script Reset while Mimo is attached', check: s => !findDevAny(s.racks, 'qsys_cores').aliasingFault, hint: 'Tap "Reset Core B" on QSYS-CORE-A / B (Rack 3, U34–31).' },
      { id: 'detach_m', text: 'IMMEDIATELY disconnect the Mimo Panel after reset so Q-SYS automation resumes!', check: s => !!s.flags.mimoAttachedEcho && !findDevAny(s.racks, 'cfm_echotest').mimoAttached, hint: 'Use Disconnect / Remove (or tap "Detach Mimo" on ECHO TEST CFM) right away!' },
      { id: 'cal_ok',   text: 'Verify 0 ms delay & EXCELLENT AudioCal health in YT Live', check: s => computeYoutubeState(s).status === 'EXCELLENT' && computeYoutubeState(s).audioDelayMs === 0, hint: 'Open YT Live to confirm AudioCal/Echo Test is clean.' }
    ],
    rcaTitle: 'SOP Page 2: Attach Exclusively for Troubleshooting, Disconnect Immediately',
    rcaTakeaway: 'Echo Test CFM and Audio Cal CFM share Rack 3 U41. Mimo panels give localized diagnostic access for Q-SYS resets, but leaving one plugged in breaks Q-SYS automation — always unplug immediately after.'
  },
  {
    id: 'AVS-206', level: 2, levelLabel: 'L2 Signal', priority: 'P2', slaMinutes: 9, xpReward: 200,
    defaultRack: 'rack2', defaultChannel: 'main',
    title: 'Frame Drops & Thermal Airflow Fault — Clear Slot 6 & Reseat ENC SB 7–8',
    summary: 'YouTube Live shows stuttering frame drops and jitter! Someone inserted a filler plate into open airflow Slot 6 inside the 2U Encoder Frame (Rack 2 U31–30), overheating COBALT-ENC SB 7–8 (Slot 7). Clear Slot 6, hard-reseat Slot 7 with ESD, and close the door!',
    symptoms: ['YouTube Live shows 7.6% jitter/frame drops', '2U Encoder Frame Slot 6 cooling gap improperly blocked; Slot 7 overheated'],
    setup: (racks, stream) => {
      const ef = findDevAny(racks, 'enc_frame');
      ef.cards.find(c => c.slot === 6).blocked = true;
      const scl = ef.cards.find(c => c.slot === 7);
      scl.status = 'error'; scl.twinYellow = false; scl.fault = 'jitter';
      ef.status = 'error';
      stream.selectedChannel = 'main';
    },
    objectives: [
      { id: 'clear_s6',  text: 'Open 2U ENC Frame (U31–30) & clear the blockage from open airflow Slot 6', check: s => !findDevAny(s.racks, 'enc_frame').cards.find(c => c.slot === 6).blocked, hint: 'Open ENC Frame on Rack 2 (U31–30) → Open Door → tap "Remove" on Slot 6.' },
      { id: 'reseat_s7', text: 'Clip ESD & hard-reseat COBALT-ENC SB 7–8 (Slot 7) with 20–30s discharge', check: s => { const c = findDevAny(s.racks, 'enc_frame').cards.find(x => x.slot === 7); return c.status === 'ok' && !c.fault && !c.extracted && !!s.flags.esdReseat; }, hint: 'Clip ESD → Pull Slot 7 → wait for 20–30s discharge → Re-Seat Slot 7.' },
      { id: 'close_d',   text: 'Close the 2U Encoder Frame door immediately', check: s => !findDevAny(s.racks, 'enc_frame').doorOpen, hint: 'Tap "Close Frame Door" to clear the rear wall alarm.' },
      { id: 'yt_smooth', text: 'Verify 1080p60 0.0% drop & EXCELLENT health in YT Live', check: s => computeYoutubeState(s).status === 'EXCELLENT' && !computeYoutubeState(s).glitches, hint: 'Check YT Live to confirm glitches and frame drops are gone.' }
    ],
    rcaTitle: 'SOP Page 4: Odd-Slot Airflow Spacing (Slots 1, 3, 5, 7)',
    rcaTakeaway: 'Open even slots (2, 4, 6, 8) are deliberately kept empty between active StreamBank 1–8 encoder and level proc cards to guarantee cooling airflow. Blocking them triggers heat-induced frame drops.'
  },

  // -------------------- LEVEL 3: OUTAGE RECOVERY, RTMP/CID & SEQUENTIAL POWER --------------------
  {
    id: 'AVS-301', level: 3, levelLabel: 'L3 Outage', priority: 'P1', slaMinutes: 8, xpReward: 210,
    defaultRack: 'rack3', defaultChannel: 'always_on',
    title: 'Always-On Stream Timeout After Outage — Loop "1" & RTMP/CID Recovery',
    summary: 'An unannounced building power blip dropped Rack 3 long enough to trigger an Always-On YouTube stream timeout AND reset the 1U Caster to single-play mode. Restore Loop "1" on Rack 3 U42, then manually re-initialize RTMP & CID in YT Live!',
    symptoms: ['YT Live shows RTMP TIMEOUT & CID EXPIRED on CID-AVS-QA-LOOP1', 'Rack 3 U42 Always-On Caster reset to single-play icon'],
    setup: (racks, stream) => {
      const bm = findDevAny(racks, 'bm_box');
      bm.loopMode = false; bm.status = 'warn';
      stream.selectedChannel = 'always_on';
      stream.rtmpTimedOut = true;
    },
    objectives: [
      { id: 'bm_fix',   text: 'Set Rack 3 U42 Always-On Caster back to Loop Mode (small "1" icon)', check: s => findDevAny(s.racks, 'bm_box').loopMode === true, hint: 'On Rack 3 ALWAYS-ON-CASTER (U42), tap "▶ SINGLE → Fix" until Loop "1" shows.' },
      { id: 'reinit',   text: 'Open YT Live Monitor & click "Re-Init RTMP / Sync CID" to re-establish the Always-On stream', check: s => !s.stream.rtmpTimedOut && !!s.flags.rtmpReinitialized, hint: 'Open YT Live and tap the blue "Re-Init RTMP / Sync CID" control button.' },
      { id: 'qa_green', text: 'Confirm Always-On NASA feed is live & EXCELLENT', check: s => computeYoutubeState(s).status === 'EXCELLENT', hint: 'Confirm RTMP CONNECTED, CID VALID, and NASA video streaming.' }
    ],
    rcaTitle: 'SOP Page 1: Always-On Stream Timeout Recovery',
    rcaTakeaway: 'When an unannounced power outage drops the Always-On feed past YouTube\'s ingest timeout window, verifying the SD card and Loop "1" alone is not enough — you must also re-initialize the RTMP stream connection and CID.'
  },
  {
    id: 'AVS-302', level: 3, levelLabel: 'L3 Outage', priority: 'P2', slaMinutes: 9, xpReward: 220,
    defaultRack: 'rack2', defaultChannel: 'main',
    title: 'Scheduled Rack 2 Power-Down — Strict Top-to-Bottom SOP (PDU Last!)',
    summary: 'Facilities scheduled electrical maintenance on Rack 2. Equip the Sequential Power Key and power down active Rack 2 units strictly TOP TO BOTTOM (Ultrix → SB 1–8 CFMs → 2U Level Procs → 2U Encoders → CFM Dashboards), shutting off PDU-R2-MAIN LAST!',
    symptoms: ['Maintenance window open: Rack 2 must be powered down safely (AI Media slots are excluded)', 'Turning off PDU-R2-MAIN before active hardware above it triggers a surge violation!'],
    setup: (racks, stream) => {
      stream.selectedChannel = 'main';
    },
    objectives: [
      { id: 'units_off', text: 'Power OFF active Rack 2 units Top → Bottom (Ultrix → SB 1–8 CFMs → Level Procs → Encoders → Dashboards)', check: s => ['ultrix', 'sb_cfms', 'lvl_frame', 'enc_frame', 'cfm_dashboards'].every(id => !findDevAny(s.racks, id).poweredOn), hint: 'Equip Sequential Power Key in Tools, then power OFF top-to-bottom: ROSS-ULTRIX-01 (U42) → CFM-STREAMBANK 1–8 (U39–38) → OPENGEAR-LVL-01 (U33–32) → OPENGEAR-ENC-01 (U31–30) → CFM DASHBOARD 1–3 (U29–28).' },
      { id: 'pdu_last',  text: 'Shut OFF PDU-R2-MAIN (U20) LAST once all active equipment above it is powered down', check: s => !findDevAny(s.racks, 'pdu_r2').poweredOn && !!s.flags.pduDownOrderOk, hint: 'Only after all 5 active units above are OFF, tap Power on PDU-R2-MAIN (U20).' }
    ],
    rcaTitle: 'SOP Page 5: Sequential Power-Down (Top → Bottom, PDU Last)',
    rcaTakeaway: 'Never kill the Rack 2 PDU while Ultrix, StreamBank CFMs, Level Processors, Encoders, and Dashboards are under load. Shutting down active units top-to-bottom and killing the PDU last prevents inductive line surges.'
  },
  {
    id: 'AVS-303', level: 3, levelLabel: 'L3 Outage', priority: 'P1', slaMinutes: 10, xpReward: 240,
    defaultRack: 'rack2', defaultChannel: 'main',
    title: 'Post-Outage Rack 2 Cold Start — PDU First, Bottom-to-Top Power-Up!',
    summary: 'Rack 2 is completely dark after electrical maintenance! Equip the Sequential Power Key and bring Rack 2 online in strict SOP order: switch ON PDU-R2-MAIN (U20) FIRST, then power up active units BOTTOM TO TOP, and verify YouTube Live returns!',
    symptoms: ['Rack 2 completely powered OFF; YouTube Live OFFLINE (0 kbps)', 'Strict SOP: PDU FIRST → Dashboards → Encoders → Level Procs → SB 1–8 CFMs → Ultrix'],
    setup: (racks, stream) => {
      ['pdu_r2', 'cfm_dashboards', 'enc_frame', 'lvl_frame', 'sb_cfms', 'ultrix'].forEach(id => {
        const d = findDevAny(racks, id);
        d.poweredOn = false; d.status = 'off';
      });
      findDevAny(racks, 'sb_cfms').nodes.forEach(n => { n.status = 'off'; n.crd = 'Powered Off'; });
      findDevAny(racks, 'cfm_dashboards').nodes.forEach(n => { n.status = 'off'; n.crd = 'Powered Off'; });
      stream.selectedChannel = 'main';
    },
    objectives: [
      { id: 'pdu_first', text: 'Switch ON PDU-R2-MAIN (U20) FIRST to stabilize the 20A power rail', check: s => findDevAny(s.racks, 'pdu_r2').poweredOn && !!s.flags.pduUpFirstOk, hint: 'Equip Sequential Power Key in Tools and tap PDU-R2-MAIN at the bottom of Rack 2 (U20) FIRST!' },
      { id: 'units_up',  text: 'Power ON Rack 2 active units strictly Bottom → Top (Dashboards → Encoders → Level Procs → SB CFMs → Ultrix)', check: s => ['cfm_dashboards', 'enc_frame', 'lvl_frame', 'sb_cfms', 'ultrix'].every(id => findDevAny(s.racks, id).poweredOn), hint: 'Work upward: CFM DASHBOARD 1–3 (U29–28) → OPENGEAR-ENC-01 (U31–30) → OPENGEAR-LVL-01 (U33–32) → CFM-STREAMBANK 1–8 (U39–38) → ROSS-ULTRIX-01 (U42).' },
      { id: 'post_boot', text: 'Verify "IAP ready", twin yellow LEDs & YouTube Live back EXCELLENT', check: s => computeYoutubeState(s).status === 'EXCELLENT' && !!s.flags.ytOpened, hint: 'Open YT Live Monitor to confirm stream recovery.' }
    ],
    rcaTitle: 'SOP Page 5: Sequential Power-Up (PDU First, Bottom → Top)',
    rcaTakeaway: 'Always energize primary PDUs first to verify clean rail power, then bring active units up sequentially from bottom to top, finishing with post-boot LED verification in both 2U frames and YouTube Live.'
  },
  {
    id: 'AVS-304', level: 3, levelLabel: 'L3 Outage', priority: 'P1', slaMinutes: 10, xpReward: 250,
    defaultRack: 'rack2', defaultChannel: 'main',
    title: 'Primary Encoder Dead Mid-Event — Backup Failover (Slot 3) & CID Fix',
    summary: 'During a live executive broadcast, Primary Encoder Slot 1 (COBALT-ENC SB 1–2) died and the backup CID mismatched! Fail over RTMP ingest to Backup Encoder (Slot 3) + validate CID in YouTube Live Control Room, then hard-reseat Slot 1 in Rack 2 U31–30 and close the door!',
    symptoms: ['YouTube Live OFFLINE: 2U ENC Slot 1 dead + CID Mismatch', 'Backup Encoder Slot 3 (COBALT-ENC SB 3–4) is healthy & standing by'],
    setup: (racks, stream) => {
      const s1 = findDevAny(racks, 'enc_frame').cards.find(c => c.slot === 1);
      s1.status = 'error'; s1.iapReady = false; s1.twinYellow = false; s1.fault = 'hung_iap';
      findDevAny(racks, 'enc_frame').status = 'error';
      stream.selectedChannel = 'main';
      stream.cid = 'CID-AVS-OLD-99';
      stream.cidMismatch = true;
    },
    objectives: [
      { id: 'failover',  text: 'In YT Live Monitor, switch active ingest to Backup Encoder (Slot 3) & fix CID to CID-AVS-9041-A', check: s => s.stream.activeEncoderSlot === 3 && !s.stream.cidMismatch, hint: 'Open YT Live → tap "Failover → Slot 3 (Backup)" and "Re-Init RTMP / Sync CID".' },
      { id: 'reseat_p1', text: 'Clip ESD, open 2U ENC Frame (U31–30), hard-reseat Slot 1 (20–30s) & close door', check: s => { const c = findDevAny(s.racks, 'enc_frame').cards.find(x => x.slot === 1); return c.status === 'ok' && c.iapReady && !findDevAny(s.racks, 'enc_frame').doorOpen && !!s.flags.esdReseat; }, hint: 'Clip ESD → ENC Frame (U31–30) → Open Door → Pull Slot 1 → wait discharge → Re-Seat → Close Door.' },
      { id: 'live_ok',   text: 'Verify YouTube Live is EXCELLENT with RTMP Connected & Valid CID', check: s => computeYoutubeState(s).status === 'EXCELLENT' && computeYoutubeState(s).cidStatus === 'VALID', hint: 'Confirm green EXCELLENT badge in YT Live.' }
    ],
    rcaTitle: 'Live Failover + CID Verification + Primary Restoration',
    rcaTakeaway: 'When Primary Encoder Slot 1 fails mid-event, immediately fail over RTMP to Backup Encoder Slot 3 and validate the target YouTube CID to minimize downtime before hard-reseating the primary card.'
  },
  {
    id: 'AVS-305', level: 3, levelLabel: 'L3 Outage', priority: 'P1', slaMinutes: 12, xpReward: 270,
    defaultRack: 'rack1', defaultChannel: 'main',
    title: 'All-3-Rack Broadcast Crisis — Rack 1 Router Link + Rack 2 Patch + Rack 3 Mimo',
    summary: 'Three simultaneous failures hit across ALL THREE RACKS: Rack 1 Switch→Router RTMP uplink has 14.8% packet loss, Rack 2 Downflow Patch Bay has a physical override airing wrong video, and Rack 3 U41 Audio Cal CFM has a Mimo panel killing audio! Audit Racks 1, 2 & 3.',
    symptoms: ['Rack 1: 14.8% packet loss on messy Switch ↔ Core Router RTMP uplink', 'Rack 2: Wrong video from physical BNC override on U41–40 Downflow Patch Bay', 'Rack 3: Missing Audio from Mimo panel left attached on U41 Audio Cal CFM'],
    setup: (racks, stream) => {
      // Fault 1: Rack 1 Switch -> Core Router RTMP uplink fault
      const rtrCab = racks.rack1.cables.find(c => c.id === 'c_r1_rtr_rtmp');
      rtrCab.fault = 'packet_loss'; rtrCab.dressed = false; rtrCab.labeled = false; rtrCab.color = '#94a3b8';
      findDevAny(racks, 'r1_routers').ports.find(p => p.id === 'wan_rtmp').status = 'warn';
      findDevAny(racks, 'r1_net_switch').ports.find(p => p.id === 'to_rtr_rtmp').status = 'warn';
      // Fault 2: Rack 2 Downflow Patch Panel physical BNC override
      const patch = findDevAny(racks, 'patch_sdi');
      patch.status = 'warn';
      racks.rack2.cables.push({ id: 'c_sdi_override', side: 'rack2', from: 'patch_sdi:out_ao1', to: 'patch_sdi:in_sb1', media: 'sdi', color: '#06b6d4', dressed: false, labeled: false, labelText: 'OVRD!', fault: 'override' });
      // Fault 3: Rack 3 Mimo panel left on Audio Cal CFM
      const cal = findDevAny(racks, 'cfm_audiocal');
      cal.mimoAttached = true; cal.status = 'warn';
      findDevAny(racks, 'qsys_cores').coreAScriptOk = false;
      racks.rack3.cables.push({ id: 'c_mimo_cal', side: 'rack3', from: 'cfm_audiocal:mimo_port', to: 'qsys_cores:core_a_in', media: 'mimo', color: '#a855f7', dressed: false, labeled: false, labelText: 'MIMO!', fault: 'script_block' });
      stream.selectedChannel = 'main';
      stream.audioDependsOnQsys = true;
    },
    objectives: [
      { id: 'fix_r1',   text: 'Rack 1: Replace, Velcro-dress & TIA-606 label the Switch ↔ Router RTMP uplink (U42–U40)', check: s => hasCable(s.racks.rack1, 'r1_routers:wan_rtmp', 'r1_net_switch:to_rtr_rtmp', { media: 'eth', healthy: true, dressed: true, labeled: true }), hint: 'On Rack 1, disconnect broken gray wire between RTR RTMP & UPLK RTMP → patch Blue Cat6A → Velcro dress → TIA-606 label.' },
      { id: 'fix_r2',   text: 'Rack 2: Disconnect the physical BNC override on U41–40 Downflow Patch Bay', check: s => !hasPhysicalOverride(s.racks), hint: 'Switch to Rack 2 and use Disconnect / Remove on the messy teal BNC cord between AO1 OUT and SB1 IN.' },
      { id: 'fix_mimo', text: 'Rack 3: Disconnect the Mimo Panel on U41 AUDIO CAL CFM to restore Q-SYS audio', check: s => !findDevAny(s.racks, 'cfm_audiocal').mimoAttached, hint: 'Switch to Rack 3 and disconnect the purple Mimo panel on AUDIO CAL CFM (U41 right side).' },
      { id: 'all_ok',   text: 'Confirm Video, Audio & 0.0% Packet Loss EXCELLENT in YT Live Monitor', check: s => { const y = computeYoutubeState(s); return y.status === 'EXCELLENT' && y.videoOk && y.audioOk && y.packetLossPct === 0 && !y.wrongFeed; }, hint: 'Open YT Live to verify all metrics are green!' }
    ],
    rcaTitle: 'Cross-Rack Signal Path Triage (Rack 1 + Rack 2 + Rack 3)',
    rcaTakeaway: 'Real broadcast emergencies span all three racks. Using YouTube Live telemetry to separate WAN/RTMP networking (Rack 1), video routing (Rack 2 Downflow Bay/Ultrix), and Q-SYS audio (Rack 3 U41 CFMs) keeps triage fast and calm.'
  },
  {
    id: 'AVS-306', level: 3, levelLabel: 'L3 Outage', priority: 'P1', slaMinutes: 14, xpReward: 320,
    defaultRack: 'rack2', defaultChannel: 'main',
    title: 'Full StreamBank Certification — All 3 Racks End-to-End Recovery',
    summary: 'Final AVS Rack Room Capstone across Rack 1, Rack 2 & Rack 3! Fix & dress/label messy Rack 1 RTMP patch, hard-reseat Rack 2 2U Level Proc Slot 3 (+640ms delay) & close door, reboot offline SB-3 CFM & CFM Dashboard 3, insert/loop SD Card on Rack 3 Caster, and confirm 100% EXCELLENT!',
    symptoms: ['Rack 1: 14.8% packet loss on messy RTMP patch (SW-CORE-01 ↔ PATCH-NET)', 'Rack 2: +640ms audio delay on 2U Level Proc Slot 3; SB-3 CFM & DASH 3 offline', 'Rack 3: Always-On Caster SD card ejected & Loop "1" off'],
    setup: (racks, stream) => {
      // Rack 1 messy faulted RTMP patch
      const rtmp = racks.rack1.cables.find(c => c.id === 'c_r1_p2_rtmp');
      rtmp.fault = 'packet_loss'; rtmp.dressed = false; rtmp.labeled = false; rtmp.color = '#94a3b8';
      // Rack 2 Level Proc Slot 3 audio delay
      const lvl = findDevAny(racks, 'lvl_frame').cards.find(c => c.slot === 3);
      lvl.status = 'warn'; lvl.twinYellow = false; lvl.fault = 'audio_delay';
      findDevAny(racks, 'lvl_frame').status = 'warn';
      // Rack 2 SB-3 CFM & DASH 3 offline
      const sb = findDevAny(racks, 'sb_cfms');
      sb.nodes[2].status = 'error'; sb.nodes[2].crd = 'Offline'; sb.status = 'warn';
      const dash = findDevAny(racks, 'cfm_dashboards');
      dash.nodes[2].status = 'error'; dash.nodes[2].crd = 'Offline (Grayed)'; dash.status = 'warn';
      // Rack 3 Caster SD card missing & single play
      const bm = findDevAny(racks, 'bm_box');
      bm.sdCardInserted = false; bm.loopMode = false; bm.status = 'error';
      stream.selectedChannel = 'main';
    },
    objectives: [
      { id: 'c_rtmp',  text: 'Rack 1: Replace, Velcro-dress & TIA-606 label the RTMP patch (P2 R2-ENC ↔ R2 ENC RTMP)', check: s => hasCable(s.racks.rack1, 'r1_net_switch:to_r2_rtmp', 'r1_net_patch:r2_rtmp', { media: 'eth', healthy: true, dressed: true, labeled: true }), hint: 'Switch to Rack 1 → Disconnect broken gray wire → patch Blue Cat6A between P2 R2-ENC & R2 ENC RTMP → Velcro dress → TIA-606 label.' },
      { id: 'c_lvl3',  text: 'Rack 2: Clip ESD, hard-reseat 2U Level Proc Slot 3 (U33–32) & close frame door', check: s => { const c = findDevAny(s.racks, 'lvl_frame').cards.find(x => x.slot === 3); return c.status === 'ok' && !c.fault && !findDevAny(s.racks, 'lvl_frame').doorOpen && !!s.flags.esdReseat; }, hint: 'Clip ESD → open "Level Procs" (Rack 2 U33–32) → Open Door → Pull Slot 3 → wait discharge → Re-Seat → Close Door.' },
      { id: 'c_cfms',  text: 'Rack 2: Physically reboot offline SB-3 CFM (U39–38) AND DASH 3 (U29–28)', check: s => findDevAny(s.racks, 'sb_cfms').nodes[2].status === 'ok' && findDevAny(s.racks, 'cfm_dashboards').nodes[2].status === 'ok', hint: 'On Rack 2, tap Reboot on SB-3 (U39–38) and Reboot on DASH 3 (U29–28).' },
      { id: 'c_bm',    text: 'Rack 3: Insert Always-On QA SDXC Card & enable Loop "1" on 1U Caster (U42)', check: s => { const bm = findDevAny(s.racks, 'bm_box'); return bm.sdCardInserted && bm.loopMode; }, hint: 'Switch to Rack 3 → pick Always-On QA SDXC Card in Parts → tap SD slot on U42 Caster → enable Loop "1".' },
      { id: 'c_yt',    text: 'Confirm 0.0% Packet Loss, 0 ms Sync, RTMP Connected & EXCELLENT in YT Live', check: s => { const y = computeYoutubeState(s); return y.status === 'EXCELLENT' && y.packetLossPct === 0 && y.audioDelayMs === 0; }, hint: 'Open YT Live Monitor to confirm everything is green!' }
    ],
    rcaTitle: 'StreamBank BreakFix Full 3-Rack Certification',
    rcaTakeaway: 'You mastered every procedure across Rack 1, Rack 2, and Rack 3: core switch/router structured cabling, ESD-safe 2U Level Proc & Encoder card reseating, StreamBank 1–8 CFMs & Dashboards, Downflow patch discipline, and Rack 3 SD Card Caster + Q-SYS QA!'
  }
];
