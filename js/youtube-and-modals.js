/* ============================================================================
   STREAMBANK BREAKFIX — YOUTUBE LIVE CONTROL ROOM,
   DUAL 2U OPENGEAR CARD FRAME WORKBENCH (LEVEL PROCS + ENCODERS),
   ROSS DASHBOARD & SIGNAL SCOPE
   ============================================================================ */

/* ----------------------------------------------------------------------------
   1. YOUTUBE LIVE STREAM MONITOR MODAL
   ---------------------------------------------------------------------------- */
function openYoutubeModal() {
  state.flags.ytOpened = true;
  openModal('modal-youtube');
  renderYoutubeModal();
  checkTicketProgress();
  renderAll();
}

function selectYoutubeChannel(ch) {
  state.stream.selectedChannel = ch;
  playSfx('click');
  renderYoutubeModal();
  renderRackChromeAndTelemetry();
}

function toggleYoutubeCc() {
  state.stream.ccPreviewOn = !state.stream.ccPreviewOn;
  playSfx('click');
  renderYoutubeModal();
}

function reinitYoutubeRtmp() {
  const st = state.stream;
  const bm = findDevAny(state.racks, 'bm_box');
  if (st.selectedChannel === 'always_on') {
    if (!bm.sdCardInserted) {
      playSfx('beep_err');
      showToast('Insert the Always-On QA SDXC Card into Rack 3 U42 Caster BEFORE re-initializing RTMP!', 'warn');
      return;
    }
    if (!bm.loopMode) {
      playSfx('beep_err');
      showToast('Set Rack 3 U42 Always-On Caster to Loop "1" mode BEFORE re-initializing the Always-On stream!', 'warn');
      return;
    }
  }
  st.rtmpTimedOut = false;
  st.cidMismatch = false;
  st.cid = st.expectedCid;
  state.flags.rtmpReinitialized = true;
  playSfx('beep_ok');
  showToast(`RTMP handshake re-initialized & CID (${st.selectedChannel === 'always_on' ? st.alwaysOnCid : st.cid}) validated!`, 'ok');
  checkTicketProgress();
  renderYoutubeModal();
  renderAll();
}

function toggleEncoderFailover() {
  const st = state.stream;
  st.activeEncoderSlot = st.activeEncoderSlot === 1 ? 3 : 1;
  playSfx('latch');
  showToast(`RTMP ingest switched to 2U ENC Slot ${st.activeEncoderSlot} (${st.activeEncoderSlot === 1 ? 'COBALT-ENC SB 1–2 Primary' : 'COBALT-ENC SB 3–4 Backup'}).`, 'ok');
  checkTicketProgress();
  renderYoutubeModal();
  renderAll();
}

function renderYoutubeModal() {
  const body = document.getElementById('yt-modal-body');
  if (!body || !state.racks) return;

  const yt = computeYoutubeState(state);
  const ch = state.stream.selectedChannel;
  const statusPillCls = yt.status === 'EXCELLENT'
    ? 'bg-[#16a34a] text-white'
    : (yt.status === 'DEGRADED' ? 'bg-[#d97706] text-white' : 'bg-[#dc2626] text-white led-fault');

  // Dynamic visual video stage inside the 16:9 YouTube player
  let screenContent = '';
  if (!yt.videoOk) {
    const errHeadline = yt.noMedia
      ? 'NO SD CARD MEDIA — INSERT SD CARD IN RACK 3'
      : (yt.rtmpStatus === 'TIMEOUT'
        ? 'RTMP STREAM TIMEOUT — RE-INIT REQUIRED'
        : (yt.cidStatus === 'MISMATCH'
          ? 'CID MISMATCH — STREAM REJECTED'
          : 'NO VIDEO OR AUDIO FROM ENCODER'));
    screenContent = `
      <div class="absolute inset-0 bg-[#05070b] flex flex-col items-center justify-center p-4 text-center">
        <div class="w-9 h-9 rounded-full border-2 border-[#334155] border-t-[#ef4444] spin-loader mb-2.5"></div>
        <div class="text-xs font-mono font-extrabold text-[#f87171] tracking-wide">
          ${errHeadline}
        </div>
        <div class="text-[10.5px] text-[#94a3b8] mt-1 max-w-xs">
          ${yt.issues[0] ? escapeHtml(yt.issues[0]) : 'Check Rack 1 Network Core, Rack 2 2U Encoders, or Rack 3 Caster.'}
        </div>
      </div>
    `;
  } else if (yt.wrongFeed) {
    screenContent = `
      <div class="absolute inset-0 yt-color-bars opacity-85"></div>
      <div class="absolute inset-0 bg-black/45 flex flex-col items-center justify-center p-3 text-center">
        <div class="px-3 py-1.5 rounded-lg bg-[#78350f]/95 border border-[#f59e0b] text-[#fef3c7] font-mono text-xs font-extrabold">
          WRONG FEED — DOWNFLOW PATCH OVERRIDE!
        </div>
        <div class="text-[10.5px] text-white font-semibold mt-1.5 drop-shadow">
          Physical BNC cord on Rack 2 Downflow Patch Bay (U41–40) is overriding Ross Ultrix!
        </div>
      </div>
    `;
  } else if (yt.frozen) {
    screenContent = `
      <div class="absolute inset-0 bg-gradient-to-br from-[#0c1b33] via-[#091224] to-[#04070d] flex flex-col items-center justify-center p-3 text-center">
        <div class="w-16 h-16 rounded-full bg-gradient-to-tr from-[#1d4ed8] via-[#38bdf8] to-[#e0f2fe] opacity-40 blur-[1px] mb-1"></div>
        <div class="px-3 py-1.5 rounded-lg bg-[#78350f]/95 border border-[#f59e0b] text-[#fef3c7] font-mono text-xs font-extrabold">
          ⏸ STREAM FROZEN — SINGLE PLAY ENDED
        </div>
        <div class="text-[10.5px] text-[#cbd5e1] mt-1">
          Rack 3 U42 Always-On Caster missing Loop "1" icon!
        </div>
      </div>
    `;
  } else {
    const channelLabel = ch === 'always_on'
      ? 'NASA ORBITAL QA FEED • 1U CASTER LOOP "1"'
      : (ch === 'audiocal' ? 'Q-SYS AUDIOCAL / ECHO DIAGNOSTIC BUS' : `STREAMBANK LIVE • 2U ENC SLOT ${state.stream.activeEncoderSlot}`);
    screenContent = `
      <div class="absolute inset-0 ${ch === 'always_on' ? 'bg-gradient-to-br from-[#041024] via-[#0a2342] to-[#020617]' : (ch === 'audiocal' ? 'bg-gradient-to-br from-[#04201c] via-[#07332d] to-[#030d0c]' : 'bg-gradient-to-br from-[#0e172a] via-[#172554] to-[#090d16]')}">
        <div class="absolute inset-0 flex items-center justify-center ${yt.glitches ? 'yt-glitch-anim' : (ch === 'always_on' ? 'yt-orbit-anim' : '')}">
          ${ch === 'always_on' ? `
            <div class="w-24 h-24 rounded-full bg-gradient-to-tr from-[#1d4ed8] via-[#06b6d4] to-[#bbf7d0] opacity-75 shadow-[0_0_40px_rgba(56,189,248,0.45)]"></div>
          ` : `
            <div class="text-center px-3">
              <div class="text-[10px] font-mono tracking-widest text-[#38bdf8] font-bold">STREAMBANK LIVE 1080p60</div>
              <div class="text-xs sm:text-sm font-black text-white tracking-tight mt-0.5">${escapeHtml(channelLabel)}</div>
            </div>
          `}
        </div>
        ${yt.glitches ? `
          <div class="absolute inset-x-0 top-1/3 h-4 bg-[#22c55e]/35 yt-glitch-anim"></div>
          <div class="absolute inset-x-0 top-1/2 h-3 bg-[#ef4444]/40 yt-glitch-anim"></div>
          <div class="absolute top-9 inset-x-3 text-center">
            <span class="px-2 py-0.5 rounded bg-[#dc2626]/95 text-white font-mono text-[10px] font-extrabold">PACKET LOSS ${yt.packetLossPct}% • FRAME DROPS!</span>
          </div>
        ` : ''}
      </div>
    `;
  }

  // Audio VU Meter + Sync Bar overlay at bottom of player
  const vuSection = !yt.audioOk
    ? `<div class="px-2 py-0.5 rounded bg-[#dc2626]/95 text-white font-mono text-[9.5px] font-extrabold led-fault">🔇 NO AUDIO (-∞ dB)</div>`
    : (yt.audioDelayMs > 0
      ? `<div class="px-2 py-0.5 rounded bg-[#d97706]/95 text-white font-mono text-[9.5px] font-extrabold led-fault">⏱ AUDIO DELAY +${yt.audioDelayMs}ms</div>`
      : `
        <div class="flex items-center gap-1.5 bg-black/70 px-2 py-1 rounded border border-white/15">
          <span class="text-[9px] font-mono text-[#94a3b8]">VU</span>
          <div class="w-16 space-y-0.5">
            <div class="h-1 bg-[#1e293b] rounded-full overflow-hidden"><div class="h-full bg-gradient-to-r from-[#22c55e] via-[#84cc16] to-[#facc15] ${yt.frozen ? 'w-1/6' : 'vu-bar-a'}"></div></div>
            <div class="h-1 bg-[#1e293b] rounded-full overflow-hidden"><div class="h-full bg-gradient-to-r from-[#22c55e] via-[#84cc16] to-[#facc15] ${yt.frozen ? 'w-1/6' : 'vu-bar-b'}"></div></div>
          </div>
          <span class="text-[9px] font-mono text-[#4ade80] font-bold">0ms</span>
        </div>
      `);

  // Closed Captions overlay inside player (nominal reference — AI Media excluded from training)
  let ccOverlay = '';
  if (state.stream.ccPreviewOn && yt.videoOk && ch === 'main') {
    ccOverlay = `<div class="absolute bottom-9 inset-x-3 flex justify-center pointer-events-none"><span class="px-2.5 py-0.5 rounded bg-black/85 text-white font-mono text-[10px] border border-white/15">[CC] Captions nominal (AI Media excluded from training)</span></div>`;
  }

  const rtmpNet = getR1RtmpUplinkStatus(state.racks);

  body.innerHTML = `
    <!-- Channel Selector Tabs -->
    <div class="grid grid-cols-3 gap-1 bg-[var(--background)] p-1 rounded-xl border border-[var(--border)]">
      <button onclick="selectYoutubeChannel('main')" class="py-1.5 px-1 rounded-lg text-[11px] font-bold transition-colors ${ch === 'main' ? 'bg-[#dc2626] text-white' : 'text-[var(--muted-foreground)]'}">Program</button>
      <button onclick="selectYoutubeChannel('always_on')" class="py-1.5 px-1 rounded-lg text-[11px] font-bold transition-colors ${ch === 'always_on' ? 'bg-[#dc2626] text-white' : 'text-[var(--muted-foreground)]'}">Always-On</button>
      <button onclick="selectYoutubeChannel('audiocal')" class="py-1.5 px-1 rounded-lg text-[11px] font-bold transition-colors ${ch === 'audiocal' ? 'bg-[#dc2626] text-white' : 'text-[var(--muted-foreground)]'}">AudioCal</button>
    </div>

    <!-- 16:9 Live YouTube Player -->
    <div class="yt-player-frame rounded-xl border border-[var(--border)] shadow-lg">
      ${screenContent}

      <!-- Top HUD Overlay -->
      <div class="absolute top-2 left-2 right-2 flex items-center justify-between gap-1.5 z-10">
        <div class="flex items-center gap-1.5 min-w-0">
          <span class="px-1.5 py-0.5 rounded text-[9.5px] font-extrabold ${yt.videoOk && !yt.frozen ? 'bg-[#dc2626] text-white' : 'bg-[#334155] text-[#cbd5e1]'}">${yt.videoOk ? (yt.frozen ? 'FROZEN' : '● LIVE') : 'OFFLINE'}</span>
          <span class="px-1.5 py-0.5 rounded bg-black/75 border border-white/15 text-white font-mono text-[9.5px] font-bold truncate">${escapeHtml(yt.cid)}</span>
        </div>
        <span class="px-1.5 py-0.5 rounded text-[9.5px] font-extrabold shrink-0 ${statusPillCls}">${yt.status}</span>
      </div>

      ${ccOverlay}

      <!-- Bottom Player Controls Bar -->
      <div class="absolute bottom-0 inset-x-0 px-2 py-1.5 bg-gradient-to-t from-black/90 to-transparent flex items-center justify-between gap-2 z-10">
        ${vuSection}
        <button onclick="toggleYoutubeCc()" class="px-2 py-0.5 rounded font-mono text-[10px] font-extrabold border ${state.stream.ccPreviewOn ? 'bg-white text-black border-white' : 'bg-black/60 text-[#cbd5e1] border-white/25'}">
          CC ${state.stream.ccPreviewOn ? 'ON' : 'OFF'}
        </button>
      </div>
    </div>

    <!-- 6-Tile Live Encoder & Ingest Telemetry Grid -->
    <div class="grid grid-cols-2 gap-2 text-xs tnum">
      <div class="bg-[var(--background)] border border-[var(--border)] rounded-xl p-2">
        <div class="text-[10px] text-[var(--muted-foreground)] font-semibold">RTMP Ingest Status</div>
        <div class="font-mono text-xs font-extrabold mt-0.5 ${yt.rtmpStatus === 'CONNECTED' ? 'text-[var(--success)]' : 'text-[var(--error)]'}">${yt.rtmpStatus}</div>
      </div>
      <div class="bg-[var(--background)] border border-[var(--border)] rounded-xl p-2">
        <div class="flex items-center justify-between gap-1 text-[10px] font-semibold">
          <span class="text-[var(--muted-foreground)]">Channel CID</span>
          <span class="font-mono font-bold ${yt.cidStatus === 'VALID' ? 'text-[var(--success)]' : 'text-[var(--error)]'}">${yt.cidStatus}</span>
        </div>
        <div class="font-mono text-[11px] font-extrabold mt-0.5 truncate text-[var(--foreground)]">${escapeHtml(yt.cid)}</div>
      </div>
      <div class="bg-[var(--background)] border border-[var(--border)] rounded-xl p-2">
        <div class="text-[10px] text-[var(--muted-foreground)] font-semibold">Packet Loss &amp; Bitrate</div>
        <div class="font-mono text-xs font-extrabold mt-0.5 ${yt.packetLossPct > 0 || yt.bitrateKbps === 0 ? 'text-[var(--error)]' : 'text-[var(--success)]'}">${yt.packetLossPct.toFixed(1)}% • ${yt.bitrateKbps.toLocaleString()} kbps</div>
      </div>
      <div class="bg-[var(--background)] border border-[var(--border)] rounded-xl p-2">
        <div class="text-[10px] text-[var(--muted-foreground)] font-semibold">Audio Sync / Delay</div>
        <div class="font-mono text-xs font-extrabold mt-0.5 ${!yt.audioOk ? 'text-[var(--error)]' : (yt.audioDelayMs > 0 ? 'text-[var(--warning)]' : 'text-[var(--success)]')}">${!yt.audioOk ? 'MISSING AUDIO' : (yt.audioDelayMs > 0 ? `+${yt.audioDelayMs} ms DELAY` : '0 ms (Locked)')}</div>
      </div>
      <div class="bg-[var(--background)] border border-[var(--border)] rounded-xl p-2">
        <div class="text-[10px] text-[var(--muted-foreground)] font-semibold">Rack 1 Core Uplink</div>
        <div class="font-mono text-xs font-extrabold mt-0.5 ${rtmpNet.up && !rtmpNet.fault ? 'text-[var(--success)]' : 'text-[var(--error)]'}">${rtmpNet.up && !rtmpNet.fault ? 'SW→RTR HEALTHY' : (rtmpNet.fault === 'packet_loss' ? '14.8% LOSS (R1)' : 'LINK DOWN (R1)')}</div>
      </div>
      <div class="bg-[var(--background)] border border-[var(--border)] rounded-xl p-2">
        <div class="text-[10px] text-[var(--muted-foreground)] font-semibold">Active 2U ENC Source</div>
        <div class="font-mono text-xs font-extrabold mt-0.5 text-[var(--primary)]">Slot ${state.stream.activeEncoderSlot} (${state.stream.activeEncoderSlot === 1 ? 'SB 1–2 Pri' : 'SB 3–4 Bkp'})</div>
      </div>
    </div>

    <!-- Stream Control Actions -->
    <div class="grid grid-cols-2 gap-2">
      <button onclick="reinitYoutubeRtmp()" class="py-2 px-2.5 rounded-xl text-xs font-bold bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90">
        Re-Init RTMP / Sync CID
      </button>
      <button onclick="toggleEncoderFailover()" class="py-2 px-2.5 rounded-xl text-xs font-bold bg-[var(--secondary)] text-[var(--secondary-foreground)] border border-[var(--border)] hover:opacity-90">
        Failover → Slot ${state.stream.activeEncoderSlot === 1 ? '3 (SB 3–4)' : '1 (SB 1–2)'}
      </button>
    </div>

    <!-- Active Fault Summary (if any) -->
    ${yt.issues.length ? `
      <div class="bg-[#7f1d1d]/20 border border-[var(--error)]/50 rounded-xl p-2.5 space-y-1">
        <div class="text-[10.5px] font-extrabold uppercase tracking-wider text-[var(--error)]">Detected Broadcast Faults (${yt.issues.length})</div>
        <ul class="space-y-1 text-xs text-[var(--foreground)]">
          ${yt.issues.map(i => `<li class="flex items-start gap-1.5"><span class="text-[var(--error)] font-bold">•</span><span>${escapeHtml(i)}</span></li>`).join('')}
        </ul>
      </div>
    ` : ''}

    <!-- Live AVS Producer & Viewer Chat -->
    <div class="bg-[var(--background)] border border-[var(--border)] rounded-xl p-2.5 space-y-1.5">
      <div class="text-[10.5px] font-bold uppercase tracking-wider text-[var(--muted-foreground)] flex items-center justify-between">
        <span>Live Stream Chat &amp; Alerts</span>
        <span class="text-[var(--primary)] font-mono">${yt.chat.length} msg</span>
      </div>
      <div class="space-y-1.5 text-xs">
        ${yt.chat.map(c => `
          <div class="p-2 rounded-lg bg-[var(--card)] border border-[var(--border)] leading-snug">
            <span class="font-mono font-bold ${c.tone === 'err' ? 'text-[var(--error)]' : (c.tone === 'warn' ? 'text-[var(--warning)]' : 'text-[var(--success)]')}">${escapeHtml(c.user)}:</span>
            <span class="text-[var(--foreground)] ml-1">${escapeHtml(c.msg)}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

/* ----------------------------------------------------------------------------
   2. DUAL 2U OPENGEAR CARD FRAME WORKBENCH (LEVEL PROCS U33-32 + ENCODERS U31-30)
   ---------------------------------------------------------------------------- */
let cardDischargeTimers = {};

function getActiveCardFrameDev() {
  const id = state.activeCardFrameId || 'enc_frame';
  return findDevAny(state.racks, id) || findDevAny(state.racks, 'enc_frame');
}

function openCardFrameModal(frameId) {
  if (frameId === 'lvl_frame' || frameId === 'enc_frame') {
    state.activeCardFrameId = frameId;
  } else {
    const openDoorDev = getAnyOpenDoorFrame(state.racks);
    if (openDoorDev) state.activeCardFrameId = openDoorDev.id;
    else {
      const lvl = findDevAny(state.racks, 'lvl_frame');
      const enc = findDevAny(state.racks, 'enc_frame');
      const lvlBad = lvl && lvl.status !== 'ok';
      const encBad = enc && enc.status !== 'ok';
      state.activeCardFrameId = (lvlBad && !encBad) ? 'lvl_frame' : 'enc_frame';
    }
  }
  state.flags.cardFrameInspected = true;
  openModal('modal-cardframe');
  renderCardFrameModal();
  checkTicketProgress();
  renderAll();
}

function switchCardFrameTab(frameId) {
  state.activeCardFrameId = frameId;
  playSfx('click');
  renderCardFrameModal();
}

function toggleCardFrameDoor() {
  const ef = getActiveCardFrameDev();
  if (!ef) return;
  ef.doorOpen = !ef.doorOpen;
  if (ef.doorOpen) {
    playSfx('alarm');
    showToast(`${ef.hostname} door OPEN — rear rack wall perimeter/thermal alarm active! Close immediately after reseating.`, 'warn');
  } else {
    playSfx('latch');
    showToast(`${ef.hostname} protective front door CLOSED — rear rack wall perimeter alarm silenced.`, 'ok');
  }
  updateFrameDerivedStatus();
  checkTicketProgress();
  renderCardFrameModal();
  renderAll();
}

function pullOpenGearCard(slotNum) {
  const ef = getActiveCardFrameDev();
  if (!ef) return;
  const frameId = ef.id;
  const card = ef.cards.find(c => c.slot === slotNum);
  if (!card || !card.populated) return;
  if (!ef.doorOpen) {
    playSfx('beep_err');
    showToast(`Open the front protective door on ${ef.hostname} first!`, 'warn');
    return;
  }
  checkEsdOrWarn('esdReseat');
  card.extracted = true;
  card.dischargeReady = false;
  card.dischargeSec = 3; // Fast interactive 3s sim representing 20-30s backplane discharge SOP
  playSfx('latch');
  showToast(`Pulled release lever on ${ef.hostname} Slot ${slotNum} (${card.name}). Wait 20–30s SOP capacitor discharge...`, 'info');
  renderCardFrameModal();
  renderAll();

  const timerKey = `${frameId}:${slotNum}`;
  if (cardDischargeTimers[timerKey]) clearInterval(cardDischargeTimers[timerKey]);
  cardDischargeTimers[timerKey] = setInterval(() => {
    const curFrame = findDevAny(state.racks, frameId);
    const curCard = curFrame ? curFrame.cards.find(c => c.slot === slotNum) : null;
    if (!curCard || !curCard.extracted) {
      clearInterval(cardDischargeTimers[timerKey]);
      return;
    }
    curCard.dischargeSec = Math.max(0, (curCard.dischargeSec || 0) - 1);
    if (curCard.dischargeSec === 0) {
      curCard.dischargeReady = true;
      clearInterval(cardDischargeTimers[timerKey]);
      playSfx('beep_ok');
      showToast(`${curFrame.hostname} Slot ${slotNum} discharge complete (20–30s SOP elapsed)! Align rails & tap Re-Seat.`, 'ok');
    }
    renderCardFrameModal();
  }, 950);
}

function reseatOpenGearCard(slotNum) {
  const ef = getActiveCardFrameDev();
  if (!ef) return;
  const card = ef.cards.find(c => c.slot === slotNum);
  if (!card || !card.extracted) return;
  if (!card.dischargeReady) {
    playSfx('beep_err');
    showToast('Hold on! Wait for the 20–30s discharge timer to complete before re-seating the card.', 'warn');
    return;
  }
  card.extracted = false;
  card.dischargeReady = false;
  card.status = 'ok';
  card.iapReady = true;
  card.ccUpstream = true;
  card.twinYellow = true;
  card.fault = null;
  playSfx('beep_ok');
  showToast(`${ef.hostname} Slot ${slotNum} (${card.name}) seated & latched! Green LEDs, "IAP ready" & twin yellow LEDs restored. Close door now!`, 'ok');
  updateFrameDerivedStatus();
  checkTicketProgress();
  renderCardFrameModal();
  renderAll();
}

function clearBlockedAirflowSlot(slotNum) {
  const ef = getActiveCardFrameDev();
  if (!ef) return;
  const slot = ef.cards.find(c => c.slot === slotNum);
  if (!slot || !slot.blocked) return;
  if (!ef.doorOpen) {
    playSfx('beep_err');
    showToast(`Open the front protective door on ${ef.hostname} first!`, 'warn');
    return;
  }
  slot.blocked = false;
  playSfx('latch');
  showToast(`Cleared improper blockage from open cooling Slot ${slotNum} in ${ef.hostname}! Odd-slot airflow (1/3/5/7) restored.`, 'ok');
  updateFrameDerivedStatus();
  checkTicketProgress();
  renderCardFrameModal();
  renderAll();
}

function renderCardFrameModal() {
  const body = document.getElementById('cf-body');
  const titleEl = document.getElementById('cf-title');
  const lvl = findDevAny(state.racks, 'lvl_frame');
  const enc = findDevAny(state.racks, 'enc_frame');
  const ef = getActiveCardFrameDev();
  if (!body || !ef) return;

  if (titleEl) {
    titleEl.textContent = ef.id === 'lvl_frame'
      ? 'OPENGEAR-LVL-01 • 2U StreamBank 1–8 Level Procs'
      : 'OPENGEAR-ENC-01 • 2U StreamBank 1–8 Encoder Cards';
  }

  const lvlAlert = lvl && (lvl.status !== 'ok' || lvl.doorOpen);
  const encAlert = enc && (enc.status !== 'ok' || enc.doorOpen);

  body.innerHTML = `
    <!-- 2U Frame Switcher (Level Processors U33-32 vs Encoder Cards U31-30) -->
    <div class="grid grid-cols-2 gap-1 bg-[var(--background)] p-1 rounded-xl border border-[var(--border)]">
      <button onclick="switchCardFrameTab('lvl_frame')" class="py-1.5 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors ${ef.id === 'lvl_frame' ? 'bg-[#7e22ce] text-white' : 'text-[var(--muted-foreground)]'}">
        <span class="w-2 h-2 rounded-full ${lvlAlert ? 'bg-[#ef4444] led-fault' : 'bg-[#22c55e]'}"></span>
        <span>2U Level Procs (U33–32)</span>
      </button>
      <button onclick="switchCardFrameTab('enc_frame')" class="py-1.5 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors ${ef.id === 'enc_frame' ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'text-[var(--muted-foreground)]'}">
        <span class="w-2 h-2 rounded-full ${encAlert ? 'bg-[#ef4444] led-fault' : 'bg-[#22c55e]'}"></span>
        <span>2U Encoders (U31–30)</span>
      </button>
    </div>

    <!-- Protective Door & ESD Control Strip -->
    <div class="rounded-xl p-2.5 border ${ef.doorOpen ? 'bg-[#7f1d1d]/30 border-[#ef4444]' : 'bg-[var(--background)] border-[var(--border)]'} space-y-2">
      <div class="flex items-center justify-between gap-2">
        <div class="min-w-0">
          <div class="text-xs font-extrabold ${ef.doorOpen ? 'text-[#f87171]' : 'text-[var(--success)]'}">
            ${ef.doorOpen ? `🚨 ${ef.hostname} DOOR OPEN — REAR WALL ALARM ACTIVE!` : `🔒 ${ef.hostname} Protective Door CLOSED (Nominal)`}
          </div>
          <div class="text-[11px] text-[var(--muted-foreground)] mt-0.5">
            ${ef.doorOpen ? 'Close immediately after reseating cards to silence perimeter sensor.' : 'Open door only when pulling or reseating a faulted StreamBank 1–8 card.'}
          </div>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <button onclick="toggleCardFrameDoor()" class="py-2 px-2.5 rounded-lg text-xs font-extrabold ${ef.doorOpen ? 'bg-[#16a34a] text-white' : 'bg-[var(--secondary)] text-[var(--foreground)] border border-[var(--border)]'}">
          ${ef.doorOpen ? 'Close Frame Door ✓' : 'Open Frame Door'}
        </button>
        <button onclick="selectTool('esd'); renderCardFrameModal();" class="py-2 px-2.5 rounded-lg text-xs font-extrabold border ${state.esdOn ? 'bg-[#14532d]/40 text-[#4ade80] border-[#22c55e]/60' : 'bg-[#78350f]/35 text-[#fbbf24] border-[#f59e0b]/60'}">
          ⚡ ${state.esdOn ? 'ESD Grounded ✓' : 'Clip ESD Strap'}
        </button>
      </div>
    </div>

    <!-- 8-Slot openGear Card Chassis (Odd Slots 1/3/5/7 Active for StreamBank 1-8, Even Slots Open Airflow) -->
    <div class="space-y-2">
      ${ef.cards.map(c => {
        if (!c.populated) {
          return `
            <div class="rounded-xl border px-3 py-2 flex items-center justify-between gap-2 ${c.blocked ? 'bg-[#78350f]/35 border-[#f59e0b]' : 'bg-[var(--background)]/60 border-dashed border-[var(--border)]'}">
              <div class="min-w-0">
                <div class="font-mono text-xs font-bold ${c.blocked ? 'text-[#fbbf24]' : 'text-[var(--muted-foreground)]'}">
                  SLOT ${c.slot} • ${c.blocked ? 'BLOCKED! (AIRFLOW VIOLATION)' : 'OPEN AIRFLOW SLOT'}
                </div>
                <div class="text-[10.5px] text-[var(--muted-foreground)]">
                  ${c.blocked ? 'Even slots (2, 4, 6, 8) MUST remain open for cooling!' : 'Deliberately left open between active cards for cooling.'}
                </div>
              </div>
              ${c.blocked ? `<button onclick="clearBlockedAirflowSlot(${c.slot})" class="px-2.5 py-1.5 rounded-lg bg-[#f59e0b] text-[#0f172a] text-[11px] font-extrabold shrink-0">Remove</button>` : `<span class="text-[10px] font-mono text-[var(--success)] shrink-0">AIRFLOW OK</span>`}
            </div>
          `;
        }

        const isHealthy = ef.poweredOn && !c.extracted && c.status === 'ok' && c.iapReady && c.twinYellow;
        let btnHtml = '';
        if (!ef.poweredOn) {
          btnHtml = `<span class="text-[10px] font-mono text-[#64748b]">FRAME OFF</span>`;
        } else if (c.extracted) {
          btnHtml = c.dischargeReady
            ? `<button onclick="reseatOpenGearCard(${c.slot})" class="px-3 py-1.5 rounded-lg bg-[#16a34a] text-white text-xs font-extrabold shrink-0">Re-Seat &amp; Latch</button>`
            : `<span class="px-2.5 py-1.5 rounded-lg bg-[#1e293b] text-[#38bdf8] font-mono text-[10.5px] font-bold shrink-0">Wait 20–30s (${c.dischargeSec}s)...</span>`;
        } else {
          btnHtml = `<button onclick="pullOpenGearCard(${c.slot})" class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold shrink-0 ${isHealthy ? 'bg-[var(--secondary)] text-[var(--foreground)] border border-[var(--border)]' : 'bg-[#dc2626] text-white'}">Pull Lever</button>`;
        }

        return `
          <div class="rounded-xl border p-2.5 ${c.extracted ? 'bg-[#082f49]/40 border-[#38bdf8] border-dashed' : (isHealthy ? 'bg-[var(--background)] border-[var(--border)]' : 'bg-[#7f1d1d]/25 border-[#ef4444]')}">
            <div class="flex items-center justify-between gap-2">
              <div class="min-w-0">
                <div class="flex items-center gap-1.5">
                  <span class="px-1.5 py-0.5 rounded bg-[var(--secondary)] font-mono text-[10px] font-extrabold">SLOT ${c.slot}</span>
                  <span class="font-mono text-xs font-bold truncate">${escapeHtml(c.name)}</span>
                </div>
                <div class="text-[10.5px] text-[var(--muted-foreground)] mt-0.5">${escapeHtml(c.role)}</div>
              </div>
              ${btnHtml}
            </div>
            <div class="mt-2 pt-1.5 border-t border-[var(--border)]/70 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
              <span class="${c.extracted ? 'text-[#38bdf8]' : (c.iapReady && ef.poweredOn ? 'text-[#4ade80]' : 'text-[#f87171]')} font-bold">
                ${c.extracted ? 'EXTRACTED FROM BACKPLANE' : (ef.poweredOn ? (c.iapReady ? '✓ IAP ready' : '✕ IAP FAULT') : 'POWER OFF')}
              </span>
              <span class="${c.ccUpstream && ef.poweredOn && !c.extracted ? 'text-[#38bdf8]' : 'text-[#fbbf24]'} font-bold">
                ${c.extracted ? '—' : (c.ccUpstream && ef.poweredOn ? '✓ CC upstream' : '! CC LOST')}
              </span>
              <span class="inline-flex items-center gap-1">
                <span class="text-[var(--muted-foreground)]">LEDs:</span>
                <span class="w-2.5 h-2.5 rounded-full ${c.twinYellow && ef.poweredOn && !c.extracted ? 'bg-[#facc15]' : 'bg-[#ef4444] led-fault'}"></span>
                <span class="w-2.5 h-2.5 rounded-full ${c.twinYellow && ef.poweredOn && !c.extracted ? 'bg-[#facc15]' : 'bg-[#334155]'}"></span>
              </span>
            </div>
            ${c.fault ? `<div class="mt-1.5 text-[10.5px] font-mono text-[#fca5a5]">Fault: ${c.fault === 'audio_delay' ? 'Audio sync buffer locked (+640ms delay)' : (c.fault === 'jitter' ? 'Thermal scaler/encoder lockup (frame drops)' : 'Application processor hung — hard reseat needed')}</div>` : ''}
          </div>
        `;
      }).join('')}
    </div>
  `;
}

/* ----------------------------------------------------------------------------
   3. ROSS DASHBOARD / ULTRIX TOPOLOGY UI (HARDWIRED RACK 1 ETHERNET ENFORCED!)
   ---------------------------------------------------------------------------- */
function openRossDashboard() {
  openModal('modal-ross');
  renderRossModal();
}

function restoreUltrixCrosspoint() {
  const ult = findDevAny(state.racks, 'ultrix');
  if (!ult) return;
  ult.crosspointError = false;
  ult.status = 'ok';
  ult.lcdText = 'ULTRIX 1U | SW ROUTE: DOWNFLOW → SB 1–8';
  playSfx('beep_ok');
  showToast('Ross Ultrix crosspoint restored: Downflow → StreamBank 1–8 software route active!', 'ok');
  checkTicketProgress();
  renderRossModal();
  renderAll();
}

function renderRossTopologyBlock(frameDev, badgeLabel) {
  return `
    <div class="bg-[var(--background)] border border-[var(--border)] rounded-xl p-3 space-y-2">
      <div class="flex items-center justify-between gap-2">
        <span class="text-[11px] font-bold uppercase tracking-wider text-[var(--primary)] truncate">${escapeHtml(badgeLabel)}</span>
        <button onclick="closeModal('modal-ross'); openCardFrameModal('${frameDev.id}');" class="text-[11px] font-bold text-[var(--primary)] underline shrink-0">Open Frame →</button>
      </div>
      <div class="space-y-1.5 text-xs">
        ${frameDev.cards.filter(c => c.populated || c.blocked).map(c => {
          if (!c.populated) {
            return `<div class="p-2 rounded-lg bg-[#78350f]/30 border border-[#f59e0b] font-mono text-[11px] text-[#fde68a]">SLOT ${c.slot}: AIRFLOW GAP BLOCKED — Remove immediately!</div>`;
          }
          const ok = !c.extracted && c.status === 'ok' && c.iapReady && c.twinYellow;
          return `
            <div class="p-2 rounded-lg bg-[var(--card)] border ${ok ? 'border-[var(--border)]' : 'border-[#ef4444]'} flex items-center justify-between gap-2">
              <div class="min-w-0">
                <div class="font-mono font-bold truncate">Slot ${c.slot}: ${escapeHtml(c.name)}</div>
                <div class="text-[10.5px] text-[var(--muted-foreground)]">${c.fault ? escapeHtml(c.fault.toUpperCase()) : (c.extracted ? 'EXTRACTED' : 'IAP ready • Twin Yellow OK')}</div>
              </div>
              <span class="px-2 py-0.5 rounded font-mono text-[10px] font-bold shrink-0 ${ok ? 'bg-[#14532d]/40 text-[#4ade80]' : 'bg-[#dc2626] text-white'}">${ok ? 'NOMINAL' : 'FAULT'}</span>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function renderRossModal() {
  const body = document.getElementById('ross-body');
  if (!body || !state.racks) return;

  const hardwired = isHardwiredToRoss(state.racks);
  const ult = findDevAny(state.racks, 'ultrix');
  const lvl = findDevAny(state.racks, 'lvl_frame');
  const ef = findDevAny(state.racks, 'enc_frame');
  const physOv = hasPhysicalOverride(state.racks);

  if (!hardwired) {
    body.innerHTML = `
      <div class="rounded-xl border border-[#ef4444] bg-[#7f1d1d]/25 p-4 text-center space-y-2.5">
        <div class="text-sm font-extrabold text-[#f87171]">CONNECTION REFUSED — 10.88.4.10</div>
        <p class="text-xs text-[var(--foreground)] leading-relaxed">
          <strong>SOP Hardwired Ethernet Rule:</strong> Direct IP access to <strong>Ross DashBoard / Ultrix</strong> requires an intact hardwired Cat6A Ethernet patch on <strong>Rack 1</strong> between <code>SW-CORE-01 (P1 R2-ULT)</code> ↔ <code>PATCH-NET-R2/R3 (R2 ULTRIX)</code> and up to <code>CORE-RTR-01 (RTR MGMT)</code>. It cannot be accessed over Wi-Fi!
        </p>
        <div class="flex flex-wrap justify-center gap-2">
          <button onclick="closeModal('modal-ross'); setActiveRack('rack1');" class="px-3 py-2 rounded-lg text-xs font-bold bg-[var(--secondary)] text-[var(--foreground)] border border-[var(--border)]">
            Jump to Rack 1
          </button>
          <button onclick="closeModal('modal-ross'); setActiveRack('rack1'); openPartsForCategory('Network & Control');" class="px-3 py-2 rounded-lg text-xs font-bold bg-[var(--primary)] text-[var(--primary-foreground)]">
            Get Blue Cat6A in Parts
          </button>
        </div>
      </div>
    `;
    return;
  }

  state.flags.rossOpened = true;
  checkTicketProgress();

  body.innerHTML = `
    <div class="rounded-xl bg-[#14532d]/20 border border-[#22c55e]/50 px-3 py-2 text-xs flex items-center justify-between">
      <span class="font-bold text-[#4ade80]">✓ Hardwired Rack 1 Ethernet Connected (10.88.4.10)</span>
      <span class="font-mono text-[10.5px] text-[var(--muted-foreground)]">ULTRIX 1U</span>
    </div>

    <!-- Ultrix Routing Crosspoints -->
    <div class="bg-[var(--background)] border border-[var(--border)] rounded-xl p-3 space-y-2">
      <div class="text-[11px] font-bold uppercase tracking-wider text-[var(--primary)]">Ultrix Software Routing Matrix (U42 → Downflow U41–40)</div>
      ${physOv ? `
        <div class="p-2 rounded-lg bg-[#78350f]/40 border border-[#f59e0b] text-xs text-[#fde68a]">
          <strong>WARNING:</strong> Physical BNC patch cord detected on <code>DOWNFLOW-PATCH-BAY (U41–40)</code>! Physical patches override Ultrix software routing until disconnected.
        </div>
      ` : ''}
      <div class="flex items-center justify-between gap-2 text-xs p-2 rounded-lg bg-[var(--card)] border border-[var(--border)]">
        <div>
          <div class="font-mono font-bold">SRC: DOWNFLOW PGM → DST: SB 1–8 LVL / ENC</div>
          <div class="text-[11px] ${ult.crosspointError ? 'text-[var(--error)] font-bold' : 'text-[var(--success)]'}">
            ${ult.crosspointError ? '✕ UNROUTED (Black Output)' : '✓ Active Software Crosspoint'}
          </div>
        </div>
        ${ult.crosspointError ? `<button onclick="restoreUltrixCrosspoint()" class="px-2.5 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-bold shrink-0">Restore Route</button>` : ''}
      </div>
    </div>

    ${renderRossTopologyBlock(lvl, '2U Level Processors (OPENGEAR-LVL-01 • U33–32)')}
    ${renderRossTopologyBlock(ef, '2U Encoder Cards (OPENGEAR-ENC-01 • U31–30)')}
  `;
}

/* ----------------------------------------------------------------------------
   4. BROADCAST SDI / ETHERNET SIGNAL SCOPE MODAL
   ---------------------------------------------------------------------------- */
function openSignalScopeModal(cab) {
  const title = document.getElementById('scope-title');
  const sub = document.getElementById('scope-subtitle');
  const body = document.getElementById('scope-body');
  if (!body) return;

  const isFault = !!cab.fault;
  title.textContent = cab.media === 'sdi' ? '12G-SDI Broadcast Signal Analyzer' : 'Fluke / Broadcast Ethernet Scope';
  sub.textContent = `Testing ${cab.from.toUpperCase()} ↔ ${cab.to.toUpperCase()}`;

  let diagMsg = 'Continuity, eye-pattern & CRC checksums PASS. 0.0% packet/frame loss.';
  if (cab.fault === 'packet_loss') diagMsg = 'FAIL — Severe CRC / Pair 3-6 impedance fault on Rack 1 Ethernet patch causing 14.8% RTMP packet loss! Disconnect and replace with verified Blue Cat6A.';
  else if (cab.fault === 'override') diagMsg = 'NOTICE — Active physical 12G-SDI BNC patch cord on Rack 2 Downflow Patch Bay (U41–40), physically overriding Ross Ultrix software routing! Disconnect to restore normalled downflow.';
  else if (cab.fault === 'script_block') diagMsg = 'WARNING — Mimo diagnostic panel link active on Rack 3 U41! Per SOP, Mimo panels disrupt Q-SYS automation scripts and must be disconnected immediately.';

  body.innerHTML = `
    <div class="rounded-xl border-2 p-3.5 space-y-2.5 bg-[#090d14] ${isFault ? 'border-[#ef4444]' : 'border-[#22c55e]'}">
      <div class="flex items-center justify-between gap-2 font-mono text-xs font-extrabold">
        <span class="text-[#fde047]">STREAMBANK SCOPE // ${cab.media.toUpperCase()}</span>
        <span class="px-2 py-0.5 rounded ${isFault ? 'bg-[#991b1b] text-white' : 'bg-[#14532d] text-[#86efac]'}">${isFault ? 'ALERT / FAIL' : 'PASS 100%'}</span>
      </div>
      <div class="grid grid-cols-2 gap-2 font-mono text-xs">
        <div class="bg-[#111827] border border-[#1e293b] rounded-lg p-2">
          <div class="text-[10px] text-[#94a3b8]">Signal Integrity</div>
          <div class="font-bold mt-0.5 ${isFault ? 'text-[#f87171]' : 'text-[#4ade80]'}">${isFault ? 'DEGRADED / FAULT' : 'LOCKED OK'}</div>
        </div>
        <div class="bg-[#111827] border border-[#1e293b] rounded-lg p-2">
          <div class="text-[10px] text-[#94a3b8]">Packet / CRC Loss</div>
          <div class="font-bold mt-0.5 ${cab.fault === 'packet_loss' ? 'text-[#f87171]' : 'text-[#4ade80]'}">${cab.fault === 'packet_loss' ? '14.8% LOSS' : '0.0%'}</div>
        </div>
        <div class="bg-[#111827] border border-[#1e293b] rounded-lg p-2">
          <div class="text-[10px] text-[#94a3b8]">Velcro Dressed</div>
          <div class="font-bold mt-0.5 ${cab.dressed ? 'text-[#4ade80]' : 'text-[#fbbf24]'}">${cab.dressed ? 'Yes (Panduit)' : 'No (Messy)'}</div>
        </div>
        <div class="bg-[#111827] border border-[#1e293b] rounded-lg p-2">
          <div class="text-[10px] text-[#94a3b8]">TIA-606 Tag</div>
          <div class="font-bold mt-0.5 ${cab.labeled ? 'text-white' : 'text-[#fbbf24]'}">${cab.labeled ? escapeHtml(cab.labelText) : 'Unlabeled'}</div>
        </div>
      </div>
      <p class="text-xs text-[#e2e8f0] leading-relaxed pt-1 border-t border-[#1e293b]">${diagMsg}</p>
    </div>
  `;
  openModal('modal-scope');
}
