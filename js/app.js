/* ============================================================================
   STREAMBANK BREAKFIX — CORE STATE, SFX, INTERACTIONS, POWER SOP,
   TICKET EVALUATOR & MOBILE UI RENDERERS
   ============================================================================ */

const STORAGE_KEY = 'streambank_breakfix_v2';

const state = {
  appMode: 'ops',       // 'ops' | 'manual' | 'sandbox'
  leftTab: 'active',    // 'active' | 'queue'
  rightTab: 'tools',    // 'tools' | 'parts' | 'inspect'
  toolboxOpen: false,
  ticketSheetOpen: false,
  mobileSettingsOpen: false,
  cablesTrayCollapsed: true,
  toolboxAutoClose: true,
  partsGroupFilter: 'all',
  partsSearch: '',
  assistMode: 'guided', // 'guided' | 'standard' | 'pro'
  soundOn: true,
  queueLevelFilter: 'all',
  queueSearch: '',

  activeTicketId: 'AVS-101',
  activeRack: 'rack3',       // 'rack1' | 'rack2' | 'rack3'
  activeCardFrameId: 'enc_frame', // 'lvl_frame' | 'enc_frame'
  racks: null,
  stream: createFreshStreamState(),

  activeTool: 'inspect',
  activePart: null,
  pendingCableStart: null,
  esdOn: false,

  selectedDeviceId: null,
  selectedCableId: null,
  selectedPortInfo: null,

  flags: {},
  safetyPenalties: 0,
  hintsRevealed: 0,
  ticketStartMs: Date.now(),
  slaInterval: null,
  prevObjDoneCount: 0,

  xp: 0,
  completed: {}
};

/* ============================================================================
   1. PERSISTENCE & WEBAUDIO SFX
   ============================================================================ */
function loadSavedProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (typeof saved.xp === 'number') state.xp = saved.xp;
    if (saved.completed && typeof saved.completed === 'object') state.completed = saved.completed;
    if (saved.assistMode) state.assistMode = saved.assistMode;
    if (typeof saved.soundOn === 'boolean') state.soundOn = saved.soundOn;
    if (typeof saved.toolboxAutoClose === 'boolean') state.toolboxAutoClose = saved.toolboxAutoClose;
  } catch (e) {}
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      xp: state.xp,
      completed: state.completed,
      assistMode: state.assistMode,
      soundOn: state.soundOn,
      toolboxAutoClose: state.toolboxAutoClose
    }));
  } catch (e) {}
}

let audioCtx = null;
function playSfx(type) {
  if (!state.soundOn) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const tone = (freq, dur, wave = 'sine', vol = 0.06, delay = 0) => {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = wave;
      o.frequency.setValueAtTime(freq, now + delay);
      g.gain.setValueAtTime(vol, now + delay);
      g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(now + delay); o.stop(now + delay + dur);
    };
    if (type === 'click') tone(560, 0.04, 'triangle', 0.04);
    else if (type === 'latch') { tone(230, 0.05, 'square', 0.045); tone(460, 0.06, 'triangle', 0.04, 0.04); }
    else if (type === 'clean') { tone(440, 0.06, 'sine', 0.05); tone(660, 0.08, 'sine', 0.05, 0.05); }
    else if (type === 'beep_ok') { tone(784, 0.07, 'sine', 0.05); tone(1046, 0.11, 'sine', 0.05, 0.07); }
    else if (type === 'beep_err') { tone(200, 0.12, 'sawtooth', 0.05); tone(155, 0.14, 'sawtooth', 0.05, 0.11); }
    else if (type === 'alarm') { tone(880, 0.12, 'square', 0.05); tone(660, 0.12, 'square', 0.05, 0.13); }
    else if (type === 'win') { tone(523, 0.09, 'sine', 0.06, 0); tone(659, 0.09, 'sine', 0.06, 0.09); tone(784, 0.09, 'sine', 0.06, 0.18); tone(1046, 0.22, 'sine', 0.07, 0.27); }
  } catch (e) {}
}

function showToast(msg, tone = 'info') {
  const box = document.getElementById('toast-container');
  if (!box) return;
  while (box.children.length >= 2) box.firstChild.remove();
  const el = document.createElement('div');
  const border = tone === 'ok' ? 'border-[var(--success)]' : (tone === 'warn' ? 'border-[var(--warning)]' : (tone === 'err' ? 'border-[var(--error)]' : 'border-[var(--primary)]'));
  const badge = tone === 'ok' ? 'text-[var(--success)]' : (tone === 'warn' ? 'text-[var(--warning)]' : (tone === 'err' ? 'text-[var(--error)]' : 'text-[var(--primary)]'));
  const icon = tone === 'ok' ? '✓' : (tone === 'warn' ? '!' : (tone === 'err' ? '✕' : 'i'));
  el.className = `toast-anim pointer-events-auto bg-[var(--card)] border-l-4 ${border} border border-[var(--border)] rounded-xl px-3 py-2 shadow-xl text-xs flex items-start gap-2`;
  el.innerHTML = `<span class="font-bold text-sm leading-none ${badge}">${icon}</span><span class="text-[var(--foreground)] leading-snug">${msg}</span>`;
  box.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s';
    setTimeout(() => el.remove(), 260);
  }, 3900);
}

function checkEsdOrWarn(flagName) {
  if (state.esdOn) {
    if (flagName) state.flags[flagName] = true;
    return true;
  }
  state.safetyPenalties += 10;
  playSfx('beep_err');
  showToast('ESD SAFETY WARNING: Clip your ESD Wrist Strap on the bottom bar before handling encoder cards! (-10 Safety)', 'warn');
  return false;
}

/* ============================================================================
   2. TICKET / SANDBOX LOADING & MODE SWITCHERS
   ============================================================================ */
function getActiveTicket() {
  if (state.appMode !== 'ops') return null;
  return TICKETS.find(t => t.id === state.activeTicketId) || TICKETS[0];
}

function clearAllCardTimers() {
  Object.keys(cardDischargeTimers).forEach(k => {
    clearInterval(cardDischargeTimers[k]);
    delete cardDischargeTimers[k];
  });
}

function loadTicket(ticketId) {
  clearAllCardTimers();
  const t = TICKETS.find(x => x.id === ticketId) || TICKETS[0];
  state.appMode = 'ops';
  state.activeTicketId = t.id;
  state.leftTab = 'active';
  state.racks = createRackRoomBase();
  state.stream = createFreshStreamState();
  state.activeRack = t.defaultRack || 'rack2';
  state.stream.selectedChannel = t.defaultChannel || 'main';
  t.setup(state.racks, state.stream);
  updateFrameDerivedStatus();

  state.cablesTrayCollapsed = true;
  state.pendingCableStart = null;
  state.activeTool = 'inspect';
  state.activePart = null;
  state.selectedDeviceId = null;
  state.selectedCableId = null;
  state.selectedPortInfo = null;
  closeToolPopup(true);
  closeTicketSheet(true);
  state.flags = {};
  state.safetyPenalties = 0;
  state.hintsRevealed = 0;
  state.prevObjDoneCount = 0;
  state.ticketStartMs = Date.now();

  if (state.slaInterval) clearInterval(state.slaInterval);
  state.slaInterval = setInterval(updateSlaClockOnly, 1000);
  playSfx('click');
  renderAll();
}

function loadSandbox() {
  clearAllCardTimers();
  state.appMode = 'sandbox';
  state.racks = createRackRoomBase();
  state.stream = createFreshStreamState();
  state.activeRack = 'rack2';
  state.cablesTrayCollapsed = true;
  state.pendingCableStart = null;
  state.activeTool = 'inspect';
  state.activePart = null;
  state.selectedDeviceId = null;
  state.selectedCableId = null;
  state.selectedPortInfo = null;
  closeToolPopup(true);
  closeTicketSheet(true);
  if (state.slaInterval) { clearInterval(state.slaInterval); state.slaInterval = null; }
  playSfx('click');
  showToast('Free AVS Rack Room Sandbox loaded! Test Rack 1/2/3, 2U Card Frames, Ross UI & YT Live freely.', 'info');
  renderAll();
}

function updateSlaClockOnly() {
  if (state.appMode !== 'ops') return;
  const elapsed = Math.floor((Date.now() - state.ticketStartMs) / 1000);
  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const ss = String(elapsed % 60).padStart(2, '0');
  ['ticket-sla-clock', 'sop-bar-clock'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = `${mm}:${ss}`;
  });
}

function setAppMode(mode) {
  playSfx('click');
  if (mode === 'manual') {
    closeToolPopup(true);
    closeTicketSheet(true);
  }
  if (mode === 'sandbox') {
    loadSandbox();
    return;
  }
  state.appMode = mode;
  if (mode === 'ops' && !state.racks) loadTicket(state.activeTicketId);
  renderAll();
}

function setActiveRack(rackId) {
  state.activeRack = rackId;
  state.pendingCableStart = null;
  playSfx('click');
  renderAll();
}

function toggleCablesTray() {
  state.cablesTrayCollapsed = !state.cablesTrayCollapsed;
  playSfx('click');
  renderRackView();
}

function toggleMobileSettings() {
  state.mobileSettingsOpen = !state.mobileSettingsOpen;
  const bar = document.getElementById('mobile-settings-bar');
  if (bar) bar.classList.toggle('hidden', !state.mobileSettingsOpen);
  playSfx('click');
}

function setAssistMode(m) { state.assistMode = m; saveProgress(); playSfx('click'); renderAll(); }
function toggleSound() { state.soundOn = !state.soundOn; saveProgress(); playSfx('click'); renderHeader(); }
function setLeftTab(tab) { state.leftTab = tab; playSfx('click'); renderLeftPane(); }
function setRightTab(tab) { state.rightTab = tab; playSfx('click'); renderToolboxPopup(); renderCompactDock(); }

function openTicketSheet(tab, opts = {}) {
  if (state.appMode === 'manual') return;
  if (state.toolboxOpen) closeToolPopup(true);
  if (tab) state.leftTab = tab;
  state.ticketSheetOpen = true;
  document.getElementById('modal-ticket')?.classList.remove('hidden');
  if (!opts.silent) playSfx('click');
  renderLeftPane();
  renderCompactDock();
}
function closeTicketSheet(silent = false) {
  const was = state.ticketSheetOpen;
  state.ticketSheetOpen = false;
  document.getElementById('modal-ticket')?.classList.add('hidden');
  if (was && !silent) playSfx('click');
  renderCompactDock();
}
function toggleTicketSheet() { state.ticketSheetOpen ? closeTicketSheet() : openTicketSheet(); }

function openToolPopup(tab, opts = {}) {
  if (state.appMode === 'manual') return;
  if (state.ticketSheetOpen) closeTicketSheet(true);
  if (tab) state.rightTab = tab;
  state.toolboxOpen = true;
  document.getElementById('modal-toolbox')?.classList.remove('hidden');
  if (!opts.silent) playSfx('click');
  renderToolboxPopup();
  renderCompactDock();
}
function closeToolPopup(silent = false) {
  const was = state.toolboxOpen;
  state.toolboxOpen = false;
  document.getElementById('modal-toolbox')?.classList.add('hidden');
  if (was && !silent) playSfx('click');
  renderCompactDock();
}
function toggleToolPopup(tab) { (state.toolboxOpen && state.rightTab === tab) ? closeToolPopup() : openToolPopup(tab); }
function toggleToolboxAutoClose() { state.toolboxAutoClose = !state.toolboxAutoClose; saveProgress(); playSfx('click'); renderToolboxPopup(); }
function openActiveEquipmentPopup() { openToolPopup(state.activePart ? 'parts' : 'tools'); }
function openPartsForCategory(groupName) { state.partsGroupFilter = groupName || 'all'; state.partsSearch = ''; openToolPopup('parts'); }

function openModal(id) {
  if (id !== 'modal-toolbox' && state.toolboxOpen) closeToolPopup(true);
  if (id !== 'modal-ticket' && state.ticketSheetOpen) closeTicketSheet(true);
  document.getElementById(id)?.classList.remove('hidden');
  playSfx('click');
}
function closeModal(id) {
  document.getElementById(id)?.classList.add('hidden');
  playSfx('click');
}

function clearActiveTool() {
  state.activeTool = 'inspect';
  state.activePart = null;
  state.pendingCableStart = null;
  playSfx('click');
  renderAll();
}
function cancelPendingCable() {
  state.pendingCableStart = null;
  playSfx('click');
  renderAll();
}

function selectTool(toolId) {
  if (toolId === 'esd') {
    state.esdOn = !state.esdOn;
    playSfx('latch');
    showToast(state.esdOn ? 'ESD Wrist Strap grounded to rack chassis!' : 'ESD Wrist Strap unclipped.', state.esdOn ? 'ok' : 'warn');
    renderAll();
    return;
  }
  state.activeTool = toolId;
  state.activePart = null;
  state.pendingCableStart = null;
  playSfx('click');
  if (state.toolboxAutoClose && state.toolboxOpen) closeToolPopup(true);
  renderAll();
}

function selectPart(partId) {
  state.activePart = partId;
  state.activeTool = 'part';
  state.pendingCableStart = null;
  playSfx('click');
  if (state.toolboxAutoClose && state.toolboxOpen) closeToolPopup(true);
  renderAll();
}

/* ============================================================================
   3. PHYSICAL HARDWARE INTERACTIONS (CASTER SD/LOOP, SB CFMs, DASHBOARDS, MIMO, POWER)
   ============================================================================ */
function updateFrameDerivedStatus() {
  if (!state.racks) return;

  // Sync both 2U openGear frames on Rack 2 (Level Procs U33-32 & Encoders U31-30)
  ['lvl_frame', 'enc_frame'].forEach(fid => {
    const f = findDevAny(state.racks, fid);
    if (!f) return;
    f.cards.filter(c => c.populated).forEach(c => {
      if (c.status === 'ok' && !c.extracted) c.ccUpstream = true;
    });
    const anyBad = f.cards.some(c =>
      (c.populated && (c.status !== 'ok' || c.extracted || !c.iapReady || !c.twinYellow))
      || (!c.populated && c.blocked)
    );
    f.status = !f.poweredOn ? 'off' : (anyBad || f.doorOpen ? 'error' : 'ok');
  });

  // Sync Rack 2 Downflow Patch Panel (U41 Video Out ↓ U40 Video In)
  const patch = findDevAny(state.racks, 'patch_sdi');
  if (patch) {
    const ov = hasPhysicalOverride(state.racks);
    patch.status = ov ? 'warn' : 'ok';
    patch.ports.forEach(p => {
      const key = `patch_sdi:${p.id}`;
      const cab = findCableForPort(state.racks.rack2, key);
      p.status = cab ? 'warn' : 'ok';
    });
  }

  // Sync Rack 1 networking port statuses based on active cables
  if (state.racks.rack1) {
    ['r1_routers', 'r1_net_switch', 'r1_net_patch'].forEach(did => {
      const d = findDevAny(state.racks, did);
      if (!d) return;
      d.ports.forEach(p => {
        const cab = findCableForPort(state.racks.rack1, `${did}:${p.id}`);
        if (!d.poweredOn && !d.passive) p.status = 'empty';
        else if (!cab) p.status = 'empty';
        else p.status = cab.fault ? 'warn' : 'ok';
      });
    });
  }

  // Sync Rack 3 Always-On SD Card Caster
  const bm = findDevAny(state.racks, 'bm_box');
  if (bm) {
    bm.status = !bm.poweredOn ? 'off' : (!bm.sdCardInserted ? 'error' : (bm.loopMode ? 'ok' : 'warn'));
  }

  // Sync Rack 3 1U Dual CFMs & Dual Q-SYS Cores
  const cal = findDevAny(state.racks, 'cfm_audiocal');
  const echo = findDevAny(state.racks, 'cfm_echotest');
  const qsys = findDevAny(state.racks, 'qsys_cores');
  if (cal && echo && qsys) {
    qsys.coreAScriptOk = !cal.mimoAttached;
    qsys.coreBScriptOk = !echo.mimoAttached && !qsys.aliasingFault;
    qsys.status = !qsys.poweredOn ? 'off' : ((cal.mimoAttached || echo.mimoAttached || qsys.aliasingFault) ? 'warn' : 'ok');
  }
}

function toggleBlackmagicLoop() {
  const bm = findDevAny(state.racks, 'bm_box');
  if (!bm || !bm.poweredOn) {
    playSfx('beep_err');
    showToast('Rack 3 U42 Always-On Caster is powered OFF!', 'warn');
    return;
  }
  if (!bm.sdCardInserted) {
    playSfx('beep_err');
    showToast('Insert the Always-On QA SDXC Card into Rack 3 U42 Caster first!', 'warn');
    return;
  }
  bm.loopMode = !bm.loopMode;
  updateFrameDerivedStatus();
  playSfx(bm.loopMode ? 'beep_ok' : 'click');
  showToast(bm.loopMode ? 'Caster Loop Mode ACTIVE (small "1" icon displayed)! Always-On NASA feed looping.' : 'Switched to single-play mode (warning: stream will freeze after 1 cycle!).', bm.loopMode ? 'ok' : 'warn');
  checkTicketProgress();
  renderAll();
}

function handleCasterSdSlotClick() {
  const bm = findDevAny(state.racks, 'bm_box');
  if (!bm) return;

  if (state.activePart === 'sd_card_qa') {
    if (bm.sdCardInserted) {
      showToast('Always-On QA SDXC Card is already seated in ALWAYS-ON-CASTER!', 'info');
      clearActiveTool();
      return;
    }
    bm.sdCardInserted = true;
    updateFrameDerivedStatus();
    playSfx('latch');
    showToast('Inserted Always-On QA SDXC Card (NASA_QA_FEED.mov) into Rack 3 U42 Caster! Verify Loop "1" is active.', 'ok');
    clearActiveTool();
    checkTicketProgress();
    renderAll();
    return;
  }

  if (state.activeTool === 'unplug') {
    if (!bm.sdCardInserted) {
      showToast('SD Card slot on Rack 3 U42 Caster is already empty.', 'info');
      return;
    }
    bm.sdCardInserted = false;
    updateFrameDerivedStatus();
    playSfx('latch');
    showToast('Ejected SDXC Card from Rack 3 U42 Caster — Always-On feed now reports NO MEDIA.', 'warn');
    checkTicketProgress();
    renderAll();
    return;
  }

  if (!bm.sdCardInserted) {
    playSfx('click');
    showToast('SD Card slot is empty! Pick "Always-On QA SDXC Card" in Parts, then tap the SD slot to insert.', 'info');
    openPartsForCategory('Media & Playback');
    return;
  }

  handleDeviceClick('bm_box');
}

function toggleCasterSdCard() {
  const bm = findDevAny(state.racks, 'bm_box');
  if (!bm) return;
  bm.sdCardInserted = !bm.sdCardInserted;
  updateFrameDerivedStatus();
  playSfx(bm.sdCardInserted ? 'beep_ok' : 'latch');
  showToast(bm.sdCardInserted ? 'Seated Always-On QA SDXC Card in Rack 3 U42 Caster.' : 'Ejected SDXC Card from Rack 3 U42 Caster.', bm.sdCardInserted ? 'ok' : 'warn');
  checkTicketProgress();
  renderAll();
}

function rebootRackNode(devId, nodeId) {
  const dev = findDevAny(state.racks, devId);
  if (!dev || !dev.poweredOn || !dev.nodes) return;
  const node = dev.nodes.find(n => n.id === nodeId);
  if (!node) return;
  node.status = 'ok';
  node.crd = 'Online';
  dev.status = dev.nodes.every(n => n.status === 'ok') ? 'ok' : 'warn';
  playSfx('beep_ok');
  showToast(`Physically rebooted ${node.name} on ${dev.hostname} (${dev.uLabel})! Solid LED & Online status restored.`, 'ok');
  checkTicketProgress();
  renderAll();
}

function detachMimoFromUnit(devId) {
  const dev = findDevAny(state.racks, devId);
  if (!dev || !dev.mimoAttached) return;
  dev.mimoAttached = false;
  dev.status = 'ok';
  const mp = dev.ports.find(p => p.id === 'mimo_port');
  if (mp) mp.status = 'empty';
  state.racks.rack3.cables = state.racks.rack3.cables.filter(c => !(c.media === 'mimo' && (c.from.startsWith(devId + ':') || c.to.startsWith(devId + ':'))));
  updateFrameDerivedStatus();
  playSfx('latch');
  showToast(`Disconnected Mimo Panel from ${dev.hostname}! Q-SYS automation scripts resumed immediately.`, 'ok');
  checkTicketProgress();
  renderAll();
}

function triggerQsysCoreBReset() {
  const echo = findDevAny(state.racks, 'cfm_echotest');
  const qsys = findDevAny(state.racks, 'qsys_cores');
  if (!qsys || !qsys.poweredOn) return;
  if (!echo.mimoAttached) {
    playSfx('beep_err');
    showToast('Attach a Mimo Diagnostic Panel to ECHO TEST CFM (Rack 3 U41 Left) first for localized troubleshooting (then disconnect it immediately after!).', 'warn');
    return;
  }
  qsys.aliasingFault = false;
  playSfx('beep_ok');
  showToast('Q-SYS Core B aliasing script reset! NOW disconnect the Mimo Panel from ECHO TEST CFM immediately per SOP!', 'ok');
  updateFrameDerivedStatus();
  checkTicketProgress();
  renderAll();
}

/* SOP Page 5: Strict Sequential Power-Down (Top→Bottom, PDU Last) & Power-Up (PDU First, Bottom→Top) */
function handleUnitPowerToggle(devId) {
  const rack = getActiveRackObj();
  const dev = rack.devices.find(d => d.id === devId);
  if (!dev) return;
  if (dev.passive || dev.trainingExcluded) {
    showToast(`${dev.hostname} is passive / excluded from power sequencing drills.`, 'info');
    return;
  }

  const pdu = rack.devices.find(d => d.type === 'pdu');
  const nonPduUnits = rack.devices.filter(d => d.type !== 'pdu' && !d.passive && !d.trainingExcluded);

  // POWERING OFF (Top → Bottom, PDU Last)
  if (dev.poweredOn) {
    if (dev.type === 'pdu') {
      const stillOn = nonPduUnits.filter(u => u.poweredOn);
      if (stillOn.length > 0) {
        state.safetyPenalties += 10;
        playSfx('beep_err');
        showToast(`SURGE VIOLATION (-10 Safety)! Power OFF active hardware Top → Bottom BEFORE shutting off ${dev.hostname}! (${stillOn[0].hostname} is still ON)`, 'err');
        renderAll();
        return;
      }
      dev.poweredOn = false;
      dev.status = 'off';
      state.flags.pduDownOrderOk = true;
      playSfx('latch');
      showToast(`${dev.hostname} switched OFF last — zero inductive surge!`, 'ok');
    } else {
      const higherStillOn = nonPduUnits.filter(u => u.uOrder > dev.uOrder && u.poweredOn);
      if (higherStillOn.length > 0) {
        playSfx('beep_err');
        showToast(`SOP Power-Down Order: Shut down Top → Bottom! Power off ${higherStillOn[0].hostname} first.`, 'warn');
        return;
      }
      dev.poweredOn = false;
      dev.status = 'off';
      if (dev.nodes) dev.nodes.forEach(n => { n.status = 'off'; n.crd = 'Powered Off'; });
      playSfx('latch');
      showToast(`Powered OFF ${dev.hostname} (Top → Bottom sequence).`, 'info');
    }
  } else {
    // POWERING ON (PDU First → Bottom → Top)
    if (dev.type === 'pdu') {
      dev.poweredOn = true;
      dev.status = 'ok';
      state.flags.pduUpFirstOk = true;
      playSfx('beep_ok');
      showToast(`${dev.hostname} energized FIRST (20A rail stable)! Now power active units ON Bottom → Top.`, 'ok');
    } else {
      if (pdu && !pdu.poweredOn) {
        playSfx('beep_err');
        showToast(`Switch ON ${pdu.hostname} FIRST before powering up rack hardware!`, 'warn');
        return;
      }
      const lowerStillOff = nonPduUnits.filter(u => u.uOrder < dev.uOrder && !u.poweredOn);
      if (lowerStillOff.length > 0) {
        playSfx('beep_err');
        showToast(`SOP Power-Up Order: Power ON Bottom → Top! Start ${lowerStillOff[lowerStillOff.length - 1].hostname} first.`, 'warn');
        return;
      }
      dev.poweredOn = true;
      dev.status = 'ok';
      if (dev.nodes) dev.nodes.forEach(n => { n.status = 'ok'; n.crd = 'Online'; });
      playSfx('beep_ok');
      showToast(`Powered ON ${dev.hostname} (Bottom → Top sequence).`, 'ok');
    }
  }

  updateFrameDerivedStatus();
  checkTicketProgress();
  renderAll();
}

/* ============================================================================
   4. DEVICE, PORT & CABLE CLICK HANDLERS
   ============================================================================ */
function handleDeviceClick(devId, evt) {
  if (evt) evt.stopPropagation();
  const dev = findDevAny(state.racks, devId);
  if (!dev) return;

  if (state.activePart === 'sd_card_qa' && devId === 'bm_box') {
    handleCasterSdSlotClick();
    return;
  }

  if (state.activeTool === 'power') {
    if (dev.passive || dev.trainingExcluded) {
      showToast(dev.type === 'aimedia_slot'
        ? 'AI Media Captions (U37–U34) are visible for rack layout reference only — excluded from training.'
        : `${dev.hostname} is a passive patch bay and has no power switch.`, 'info');
      return;
    }
    handleUnitPowerToggle(devId);
    return;
  }

  state.selectedDeviceId = devId;
  state.selectedCableId = null;
  state.selectedPortInfo = null;
  state.rightTab = 'inspect';
  playSfx('click');
  renderAll();
  openToolPopup('inspect', { silent: true });
}

function handlePortClick(devId, portId, evt) {
  if (evt) evt.stopPropagation();
  const rack = getActiveRackObj();
  const dev = rack.devices.find(d => d.id === devId);
  if (!dev) return;
  const port = (dev.ports || []).find(p => p.id === portId);
  if (!port) return;

  const key = `${devId}:${portId}`;
  const existingCab = findCableForPort(rack, key);

  // If cable tool active and cable plugged into this port, act directly on that cable
  if (['scope', 'velcro', 'labeler', 'unplug'].includes(state.activeTool) && existingCab) {
    handleCableClick(existingCab.id, evt);
    return;
  }

  // Part: Always-On SD Card tapped on a port instead of the SD slot
  if (state.activePart === 'sd_card_qa') {
    playSfx('beep_err');
    showToast('Tap the SD CARD SLOT on Rack 3 U42 ALWAYS-ON-CASTER to insert the Always-On QA SDXC Card.', 'warn');
    return;
  }

  // Part: Mimo Panel attach (1-tap part directly onto MIMO PORT!)
  if (state.activePart === 'mimo_panel') {
    if (port.kind !== 'mimo') {
      playSfx('beep_err');
      showToast('Mimo Diagnostic Panels only plug into MIMO on Echo Test CFM or Audio Cal CFM (Rack 3 U41).', 'warn');
      return;
    }
    if (dev.mimoAttached) {
      showToast(`Mimo Panel is already attached to ${dev.hostname}.`, 'info');
      return;
    }
    dev.mimoAttached = true;
    port.status = 'warn';
    if (devId === 'cfm_echotest') state.flags.mimoAttachedEcho = true;
    const targetQ = devId === 'cfm_echotest' ? 'qsys_cores:core_b_in' : 'qsys_cores:core_a_in';
    rack.cables.push({
      id: 'c_mimo_' + Date.now(),
      side: 'rack3',
      from: key,
      to: targetQ,
      media: 'mimo',
      color: '#a855f7',
      dressed: false,
      labeled: false,
      labelText: 'MIMO!',
      fault: 'script_block'
    });
    updateFrameDerivedStatus();
    playSfx('latch');
    showToast(`Attached Mimo Panel to ${dev.hostname} for localized troubleshooting. Remember to disconnect immediately after!`, 'warn');
    clearActiveTool();
    checkTicketProgress();
    renderAll();
    return;
  }

  // Part: Cable patching (2-tap start → destination)
  if (state.activePart) {
    const part = PARTS_CATALOG.find(p => p.id === state.activePart);
    if (!part) return;
    if (port.kind === 'mimo') {
      playSfx('beep_err');
      showToast('Use Mimo Diagnostic Panel (not a patch cord) on MIMO port.', 'warn');
      return;
    }
    if (existingCab) {
      playSfx('beep_err');
      showToast('That port already has a cable plugged in. Use Disconnect / Remove first.', 'warn');
      return;
    }

    if (!state.pendingCableStart) {
      state.pendingCableStart = key;
      playSfx('click');
      showToast(`Wire start: ${dev.hostname} ${port.fullLabel || port.label}. Now tap the destination port!`, 'info');
      renderAll();
      return;
    }

    if (state.pendingCableStart === key) {
      state.pendingCableStart = null;
      renderAll();
      return;
    }

    const fromKey = state.pendingCableStart;
    const toKey = key;
    state.pendingCableStart = null;

    const [d1, p1] = fromKey.split(':');
    const [d2, p2] = toKey.split(':');
    const devA = rack.devices.find(d => d.id === d1);
    const devB = rack.devices.find(d => d.id === d2);
    const portA = devA ? devA.ports.find(x => x.id === p1) : null;
    const portB = devB ? devB.ports.find(x => x.id === p2) : null;
    if (!portA || !portB) return;

    // Validate cable media matches port kind
    if (part.media === 'eth' && (portA.kind !== 'eth' || portB.kind !== 'eth')) {
      playSfx('beep_err');
      showToast('Blue Cat6A Ethernet connects Ethernet ports on Rack 1 (CORE-RTR, SW-CORE-01, PATCH-NET-R2/R3).', 'warn');
      renderAll();
      return;
    }
    if (part.media === 'sdi' && (portA.kind !== 'sdi' || portB.kind !== 'sdi')) {
      playSfx('beep_err');
      showToast('12G-SDI BNC patch cords only connect SDI video ports.', 'warn');
      renderAll();
      return;
    }
    if (part.media === 'audio' && (portA.kind !== 'audio' || portB.kind !== 'audio')) {
      playSfx('beep_err');
      showToast('Green AES/XLR Audio cords only connect Q-SYS / CFM audio ports.', 'warn');
      renderAll();
      return;
    }

    const s1 = d1.replace(/[^a-zA-Z0-9]/g, '').slice(0, 2).toUpperCase();
    const s2 = d2.replace(/[^a-zA-Z0-9]/g, '').slice(0, 2).toUpperCase();
    const newCab = {
      id: 'cab_' + Date.now(),
      side: rack.id,
      from: fromKey,
      to: toKey,
      media: part.media,
      color: part.color,
      dressed: false, // Starts messy so player visually dresses into Panduit duct!
      labeled: false, // Starts unlabeled so player stamps TIA-606 wrap tag!
      labelText: `${s1}↔${s2}`,
      fault: (fromKey.startsWith('patch_sdi:') || toKey.startsWith('patch_sdi:')) ? 'override' : null
    };
    rack.cables.push(newCab);
    portA.status = 'ok';
    portB.status = 'ok';

    updateFrameDerivedStatus();
    playSfx('latch');
    showToast('Cable patched & link UP! Now use Velcro Cable Dresser and TIA-606 Cable Labeler on the wire.', 'ok');
    checkTicketProgress();
    renderAll();
    return;
  }

  // Default Inspect mode: inspect device + port
  state.selectedDeviceId = devId;
  state.selectedCableId = null;
  state.selectedPortInfo = { devId, portId, label: port.fullLabel || port.label, kind: port.kind, status: port.status };
  state.rightTab = 'inspect';
  playSfx('click');
  renderAll();
  openToolPopup('inspect', { silent: true });
}

function handleCableClick(cableId, evt) {
  if (evt) evt.stopPropagation();
  const rack = getActiveRackObj();
  const cab = rack.cables.find(c => c.id === cableId);
  if (!cab) return;
  state.selectedCableId = cableId;
  state.selectedDeviceId = null;

  // Tool: Signal Scope
  if (state.activeTool === 'scope') {
    if (cab.fault) state.flags.scopedFault = true;
    openSignalScopeModal(cab);
    checkTicketProgress();
    renderAll();
    return;
  }

  // Tool: Velcro Cable Dresser
  if (state.activeTool === 'velcro') {
    if (cab.dressed) {
      showToast('This cable is already dressed neatly in the right-side Panduit duct with Velcro!', 'info');
      return;
    }
    cab.dressed = true;
    playSfx('clean');
    showToast('Cable snapped cleanly into the Panduit vertical duct and secured with Velcro straps!', 'ok');
    checkTicketProgress();
    renderAll();
    return;
  }

  // Tool: TIA-606 Cable Labeler
  if (state.activeTool === 'labeler') {
    cab.labeled = true;
    if (!cab.labelText || cab.labelText.includes('!')) {
      const [d1] = cab.from.split(':');
      const [d2] = cab.to.split(':');
      cab.labelText = `${d1.replace(/[^a-zA-Z0-9]/g, '').slice(0, 2).toUpperCase()}↔${d2.replace(/[^a-zA-Z0-9]/g, '').slice(0, 2).toUpperCase()}`;
    }
    playSfx('click');
    showToast(`Stamped ANSI/TIA-606-C wrap label (${cab.labelText}) directly onto the wire.`, 'ok');
    checkTicketProgress();
    renderAll();
    return;
  }

  // Tool: Disconnect / Remove
  if (state.activeTool === 'unplug') {
    if (cab.media === 'mimo') {
      const [d1] = cab.from.split(':');
      detachMimoFromUnit(d1);
      return;
    }
    rack.cables = rack.cables.filter(c => c.id !== cableId);
    const [d1, p1] = cab.from.split(':');
    const [d2, p2] = cab.to.split(':');
    const devA = rack.devices.find(d => d.id === d1);
    const devB = rack.devices.find(d => d.id === d2);
    const portA = devA ? devA.ports.find(p => p.id === p1) : null;
    const portB = devB ? devB.ports.find(p => p.id === p2) : null;
    if (portA) portA.status = 'empty';
    if (portB) portB.status = 'empty';
    state.selectedCableId = null;
    updateFrameDerivedStatus();
    playSfx('latch');
    showToast(cab.fault === 'override' ? 'Removed physical BNC override! Feed reverted to default Ross Ultrix software routing.' : `Disconnected wire (${cab.labelText || cab.media.toUpperCase()}).`, 'ok');
    checkTicketProgress();
    renderAll();
    return;
  }

  // Default: Open Inspector sheet for cable
  state.rightTab = 'inspect';
  playSfx('click');
  renderAll();
  openToolPopup('inspect', { silent: true });
}

function runInspectorCableAction(toolId, cableId) {
  const keepOpen = (toolId === 'velcro' || toolId === 'labeler');
  state.activeTool = toolId;
  state.activePart = null;
  state.pendingCableStart = null;
  if (!keepOpen && state.toolboxOpen) closeToolPopup(true);
  handleCableClick(cableId);
}

/* ============================================================================
   5. TICKET EVALUATION & DEBRIEF
   ============================================================================ */
function checkTicketProgress() {
  const t = getActiveTicket();
  if (!t) return;
  const doneCount = t.objectives.filter(o => o.check(state)).length;
  if (doneCount > state.prevObjDoneCount) {
    state.prevObjDoneCount = doneCount;
    playSfx('beep_ok');
    if (doneCount === t.objectives.length) {
      showToast(`All SOP checks PASSED for ${t.id}! Tap "Close Ticket ✓" on the SOP bar!`, 'ok');
    }
  }
}

function closeActiveTicket() {
  const t = getActiveTicket();
  if (!t) return;
  if (!t.objectives.every(o => o.check(state))) {
    playSfx('beep_err');
    showToast('Complete all SOP verification items before closing this ticket.', 'warn');
    return;
  }

  const elapsedSec = Math.floor((Date.now() - state.ticketStartMs) / 1000);
  const slaSec = t.slaMinutes * 60;
  const rootPts = 40;
  const safetyPts = Math.max(5, 20 - state.safetyPenalties);
  const craftPts = 20;
  const speedPts = elapsedSec <= slaSec ? 20 : 14;
  const hintPen = state.assistMode === 'standard' ? Math.min(10, state.hintsRevealed * 3) : 0;
  const totalScore = Math.max(60, Math.min(100, rootPts + safetyPts + craftPts + speedPts - hintPen));
  const grade = totalScore >= 95 ? 'S' : (totalScore >= 85 ? 'A' : (totalScore >= 75 ? 'B' : 'C'));

  const firstTime = !state.completed[t.id];
  if (firstTime) state.xp += t.xpReward;
  state.completed[t.id] = { score: Math.max(totalScore, state.completed[t.id]?.score || 0), grade };
  saveProgress();
  playSfx('win');

  const idx = TICKETS.findIndex(x => x.id === t.id);
  const nextTicket = TICKETS[idx + 1] || null;

  document.getElementById('debrief-title').textContent = `${t.id}: ${t.title}`;
  document.getElementById('debrief-grade').textContent = `Grade ${grade} • ${totalScore}%`;
  document.getElementById('debrief-body').innerHTML = `
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
      <div class="bg-[var(--background)] border border-[var(--border)] rounded-lg p-2">
        <div class="text-[11px] text-[var(--muted-foreground)]">Root Cause</div>
        <div class="text-sm font-bold text-[var(--success)] tnum">${rootPts}/40</div>
      </div>
      <div class="bg-[var(--background)] border border-[var(--border)] rounded-lg p-2">
        <div class="text-[11px] text-[var(--muted-foreground)]">Safety &amp; SOP</div>
        <div class="text-sm font-bold ${safetyPts === 20 ? 'text-[var(--success)]' : 'text-[var(--warning)]'} tnum">${safetyPts}/20</div>
      </div>
      <div class="bg-[var(--background)] border border-[var(--border)] rounded-lg p-2">
        <div class="text-[11px] text-[var(--muted-foreground)]">Craftsmanship</div>
        <div class="text-sm font-bold text-[var(--success)] tnum">${craftPts}/20</div>
      </div>
      <div class="bg-[var(--background)] border border-[var(--border)] rounded-lg p-2">
        <div class="text-[11px] text-[var(--muted-foreground)]">SLA Time</div>
        <div class="text-sm font-bold text-[var(--primary)] tnum">${Math.floor(elapsedSec / 60)}m ${elapsedSec % 60}s</div>
      </div>
    </div>

    <div class="bg-[var(--background)] border border-[var(--border)] rounded-xl p-3.5 space-y-1">
      <div class="text-[11px] font-bold uppercase tracking-wider text-[var(--primary)]">${escapeHtml(t.rcaTitle)}</div>
      <p class="text-xs sm:text-sm leading-relaxed text-[var(--foreground)]">${escapeHtml(t.rcaTakeaway)}</p>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border)]">
      <div class="text-xs font-semibold text-[var(--muted-foreground)]">
        ${firstTime ? `+${t.xpReward} XP • Rank: ${getCareerRank(state.xp)}` : `Re-certified! Best: ${state.completed[t.id].score}%`}
      </div>
      <div class="flex items-center gap-2">
        <button onclick="closeModal('modal-debrief')" class="px-3 py-2 rounded-lg text-xs font-semibold bg-[var(--secondary)] text-[var(--secondary-foreground)] border border-[var(--border)]">Stay</button>
        ${nextTicket ? `
          <button onclick="closeModal('modal-debrief'); loadTicket('${nextTicket.id}')" class="px-3.5 py-2 rounded-lg text-xs font-bold bg-[var(--primary)] text-[var(--primary-foreground)]">
            Next: ${nextTicket.id} →
          </button>
        ` : `
          <button onclick="closeModal('modal-debrief'); setAppMode('sandbox')" class="px-3.5 py-2 rounded-lg text-xs font-bold bg-[var(--primary)] text-[var(--primary-foreground)]">
            Open Sandbox Lab
          </button>
        `}
      </div>
    </div>
  `;
  openModal('modal-debrief');
  renderAll();
}

/* ============================================================================
   6. UI PANEL RENDERERS (HEADER, SOP BAR, TICKET SHEET, DOCK, TOOLBOX, MANUAL)
   ============================================================================ */
function renderHeader() {
  const doneCount = Object.keys(state.completed).length;
  const rankEl = document.getElementById('hdr-rank-badge');
  if (rankEl) rankEl.textContent = getCareerRank(state.xp);
  const progEl = document.getElementById('hdr-progress-text');
  if (progEl) progEl.textContent = `${doneCount}/${TICKETS.length}`;
  const xpEl = document.getElementById('hdr-xp-text');
  if (xpEl) xpEl.textContent = `${state.xp} XP`;
  const assistEl = document.getElementById('assist-select');
  if (assistEl) assistEl.value = state.assistMode;
  const sfxEl = document.getElementById('btn-sfx');
  if (sfxEl) sfxEl.textContent = state.soundOn ? 'SFX: On' : 'SFX: Off';

  ['ops', 'manual', 'sandbox'].forEach(m => {
    const b = document.getElementById('nav-' + m);
    if (!b) return;
    b.className = state.appMode === m
      ? 'px-2 py-1 rounded-md text-[11px] font-bold bg-[var(--primary)] text-[var(--primary-foreground)] transition-colors'
      : 'px-2 py-1 rounded-md text-[11px] font-semibold text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors';
  });

  const ws = document.getElementById('view-workspace');
  const mn = document.getElementById('view-manual');
  const dock = document.getElementById('compact-action-dock');
  if (state.appMode === 'manual') {
    ws?.classList.add('hidden');
    dock?.classList.add('hidden');
    mn?.classList.remove('hidden');
    renderManual();
  } else {
    mn?.classList.add('hidden');
    ws?.classList.remove('hidden');
    dock?.classList.remove('hidden');
  }
}

function renderMobileSopBar() {
  const bar = document.getElementById('mobile-sop-bar');
  if (!bar) return;

  if (state.appMode === 'sandbox') {
    bar.innerHTML = `
      <div class="bg-[var(--card)]/95 backdrop-blur-md border border-[var(--border)] rounded-xl px-3 py-2 shadow-md flex items-center justify-between gap-2">
        <div class="text-xs font-bold text-[var(--foreground)] truncate">AVS Rack Room Sandbox (Rack 1, 2 &amp; 3)</div>
        <button onclick="loadSandbox()" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[var(--secondary)] text-[var(--secondary-foreground)] border border-[var(--border)] shrink-0">Reset</button>
      </div>
    `;
    return;
  }

  const t = getActiveTicket();
  if (!t) return;
  const objs = t.objectives.map(o => ({ ...o, ok: o.check(state) }));
  const doneCnt = objs.filter(o => o.ok).length;
  const allDone = doneCnt === objs.length;
  const nextPending = objs.find(o => !o.ok);
  const pCol = t.priority === 'P1' ? 'text-[var(--error)]' : 'text-[var(--warning)]';

  bar.innerHTML = `
    <div class="bg-[var(--card)]/95 backdrop-blur-md border ${allDone ? 'border-[var(--success)]' : 'border-[var(--border)]'} rounded-xl px-3 py-2 shadow-md space-y-1">
      <div class="flex items-center justify-between gap-2">
        <button onclick="openTicketSheet('active')" class="flex-1 min-w-0 flex items-center gap-1.5 text-left">
          <span class="font-mono text-[11px] font-extrabold ${pCol} shrink-0">${t.id}</span>
          <span class="text-xs font-bold text-[var(--foreground)] truncate">${escapeHtml(t.title)}</span>
        </button>
        ${allDone ? `
          <button onclick="closeActiveTicket()" class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-[var(--success)] text-white shrink-0">Close Ticket ✓</button>
        ` : `
          <button onclick="openTicketSheet('active')" class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-[var(--secondary)] text-[var(--foreground)] border border-[var(--border)] tnum shrink-0">${doneCnt}/${objs.length} ▾</button>
        `}
      </div>
      <button onclick="openTicketSheet('active')" class="w-full flex items-center justify-between gap-2 text-left text-[11px] leading-snug text-[var(--muted-foreground)]">
        <span class="line-clamp-2 flex-1">
          ${allDone
            ? '<strong class="text-[var(--success)]">All SOP checks verified!</strong> Tap Close Ticket to complete.'
            : `<strong class="text-[var(--primary)]">Next:</strong> ${escapeHtml(state.assistMode === 'guided' && nextPending.hint ? nextPending.hint : nextPending.text)}`}
        </span>
        <span id="sop-bar-clock" class="font-mono text-[10.5px] tnum shrink-0 opacity-80">00:00</span>
      </button>
    </div>
  `;
  updateSlaClockOnly();
}

function renderQueueListHtml() {
  const q = (state.queueSearch || '').trim().toLowerCase();
  const filtered = TICKETS.filter(t => {
    if (state.queueLevelFilter !== 'all' && String(t.level) !== String(state.queueLevelFilter)) return false;
    if (!q) return true;
    return `${t.id} ${t.title} ${t.summary} ${t.levelLabel}`.toLowerCase().includes(q);
  });

  if (!filtered.length) {
    return `<div class="p-4 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs text-center text-[var(--muted-foreground)]">No tickets match "${escapeHtml(state.queueSearch)}".</div>`;
  }

  return filtered.map(t => {
    const done = state.completed[t.id];
    const isAct = state.activeTicketId === t.id && state.appMode === 'ops';
    return `
      <button onclick="loadTicket('${t.id}')" class="w-full text-left p-2.5 rounded-xl border transition-colors ${isAct ? 'border-[var(--primary)] bg-[var(--secondary)]' : 'border-[var(--border)] bg-[var(--background)]'}">
        <div class="flex items-center justify-between gap-1.5">
          <div class="flex items-center gap-1.5">
            <span class="font-mono text-xs font-bold text-[var(--primary)]">${t.id}</span>
            <span class="text-[10.5px] px-1.5 py-0.5 rounded bg-[var(--card)] border border-[var(--border)]">${t.levelLabel}</span>
          </div>
          ${done
            ? `<span class="text-[10.5px] font-bold text-[var(--success)] tnum">✓ ${done.grade} (${done.score}%)</span>`
            : `<span class="text-[10.5px] font-mono text-[var(--muted-foreground)]">${getRackShortLabel(t.defaultRack)}</span>`}
        </div>
        <div class="text-xs font-semibold mt-1 leading-snug">${escapeHtml(t.title)}</div>
      </button>
    `;
  }).join('');
}

function renderQueueListOnly() {
  const el = document.getElementById('queue-ticket-list');
  if (el) el.innerHTML = renderQueueListHtml();
}

function renderLeftPane() {
  const body = document.getElementById('left-pane-body');
  if (!body) return;
  const tabAct = document.getElementById('ltab-active');
  const tabQue = document.getElementById('ltab-queue');
  if (tabAct && tabQue) {
    tabAct.className = state.leftTab === 'active'
      ? 'flex-1 py-1.5 px-2 text-xs font-semibold rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)]'
      : 'flex-1 py-1.5 px-2 text-xs font-semibold rounded-lg text-[var(--muted-foreground)]';
    tabQue.className = state.leftTab === 'queue'
      ? 'flex-1 py-1.5 px-2 text-xs font-semibold rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)]'
      : 'flex-1 py-1.5 px-2 text-xs font-semibold rounded-lg text-[var(--muted-foreground)]';
    tabQue.textContent = `Queue (${Object.keys(state.completed).length}/${TICKETS.length})`;
  }

  if (state.appMode === 'sandbox' && state.leftTab === 'active') {
    body.innerHTML = `
      <div class="space-y-3">
        <div class="p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-2">
          <div class="text-sm font-bold">Free AVS Rack Room Sandbox</div>
          <p class="text-xs text-[var(--muted-foreground)] leading-relaxed">
            Practice every Rack Room SOP procedure freely across Rack 1, Rack 2 &amp; Rack 3: core switch/router patching, Downflow BNC patch bay, StreamBank 1–8 CFMs, 2U Level Procs &amp; Encoders, CFM Dashboards 1–3, SD Card Caster, 1U Echo/AudioCal CFMs, Q-SYS Cores, and sequential PDU power order.
          </p>
          <div class="flex gap-2 pt-1">
            <button onclick="loadSandbox(); closeTicketSheet();" class="flex-1 py-2 rounded-lg text-xs font-bold bg-[var(--secondary)] border border-[var(--border)]">Reset Sandbox</button>
            <button onclick="loadTicket(state.activeTicketId)" class="flex-1 py-2 rounded-lg text-xs font-bold bg-[var(--primary)] text-[var(--primary-foreground)]">Return to Tickets</button>
          </div>
        </div>
      </div>
    `;
    return;
  }

  if (state.leftTab === 'queue') {
    const levels = [
      { id: 'all', lbl: 'All (18)' },
      { id: '1', lbl: 'L1 QA' },
      { id: '2', lbl: 'L2 Signal' },
      { id: '3', lbl: 'L3 Outage' }
    ];
    body.innerHTML = `
      <div class="space-y-2.5">
        <div class="flex flex-wrap gap-1">
          ${levels.map(lv => `
            <button onclick="state.queueLevelFilter='${lv.id}'; renderLeftPane();" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${state.queueLevelFilter === lv.id ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]' : 'bg-[var(--background)] border-[var(--border)] text-[var(--muted-foreground)]'}">${lv.lbl}</button>
          `).join('')}
        </div>
        <input id="queue-search-input" type="text" value="${escapeHtml(state.queueSearch || '')}" oninput="state.queueSearch=this.value; renderQueueListOnly();" placeholder="Search tickets (Rack 1, Caster, SD Card, Mimo, Delay)..." class="w-full px-3 py-2 rounded-lg text-xs bg-[var(--background)] border border-[var(--border)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:border-[var(--primary)]" />
        <div id="queue-ticket-list" class="space-y-2">${renderQueueListHtml()}</div>
      </div>
    `;
    return;
  }

  const t = getActiveTicket();
  if (!t) return;
  const objs = t.objectives.map(o => ({ ...o, ok: o.check(state) }));
  const allDone = objs.every(o => o.ok);
  const nextPending = objs.find(o => !o.ok);

  body.innerHTML = `
    <div class="space-y-3">
      <div class="flex items-start justify-between gap-2">
        <div>
          <div class="flex items-center gap-1.5">
            <span class="px-2 py-0.5 rounded text-xs font-mono font-bold ${t.priority === 'P1' ? 'bg-[var(--error)]/20 text-[var(--error)]' : 'bg-[var(--warning)]/20 text-[var(--warning)]'}">${t.priority} • ${t.id}</span>
            <span class="text-xs font-semibold text-[var(--muted-foreground)]">${t.levelLabel}</span>
          </div>
          <h2 class="text-sm font-bold mt-1 leading-snug">${escapeHtml(t.title)}</h2>
        </div>
        <div class="text-right shrink-0">
          <div class="text-[10.5px] text-[var(--muted-foreground)]">SLA ${t.slaMinutes}m</div>
          <div id="ticket-sla-clock" class="font-mono text-xs font-bold tnum">00:00</div>
        </div>
      </div>

      <p class="text-xs text-[var(--foreground)] leading-relaxed bg-[var(--background)] border border-[var(--border)] rounded-xl p-2.5">${escapeHtml(t.summary)}</p>

      <div>
        <div class="text-[11px] font-bold uppercase tracking-wider text-[var(--muted-foreground)] mb-1">Reported Symptoms</div>
        <ul class="space-y-1 text-xs">
          ${t.symptoms.map(s => `<li class="flex items-start gap-1.5"><span class="text-[var(--warning)]">▸</span><span>${escapeHtml(s)}</span></li>`).join('')}
        </ul>
      </div>

      <div>
        <div class="text-[11px] font-bold uppercase tracking-wider text-[var(--muted-foreground)] mb-1.5">SOP Verification Checklist</div>
        <div class="space-y-1.5">
          ${objs.map(o => `
            <div class="p-2 rounded-lg border text-xs flex items-start gap-2 ${o.ok ? 'border-[var(--success)]/50 bg-[var(--success)]/10' : 'border-[var(--border)] bg-[var(--background)]'}">
              <span class="mt-0.5 w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${o.ok ? 'bg-[var(--success)] text-white' : 'border border-[var(--muted-foreground)]'}">${o.ok ? '✓' : ''}</span>
              <span class="${o.ok ? 'line-through opacity-80' : ''}">${escapeHtml(o.text)}</span>
            </div>
          `).join('')}
        </div>
      </div>

      ${nextPending && state.assistMode === 'guided' ? `
        <div class="p-2.5 rounded-xl bg-[var(--primary)]/10 border border-[var(--primary)]/40 text-xs">
          <div class="font-bold text-[var(--primary)] mb-0.5">Guided Next Step</div>
          <div>${escapeHtml(nextPending.hint)}</div>
        </div>
      ` : ''}

      <div class="flex items-center gap-2 pt-1">
        <button onclick="closeActiveTicket()" class="flex-1 py-2.5 rounded-xl text-xs font-extrabold ${allDone ? 'bg-[var(--success)] text-white shadow' : 'bg-[var(--secondary)] text-[var(--muted-foreground)] border border-[var(--border)]'}">
          ${allDone ? 'Verify & Close Ticket ✓' : 'Complete SOP Checks Above'}
        </button>
        <button onclick="loadTicket('${t.id}')" class="px-3 py-2.5 rounded-xl text-xs font-semibold bg-[var(--secondary)] border border-[var(--border)]">Reset</button>
      </div>
    </div>
  `;
  updateSlaClockOnly();
}

function renderRackChromeAndTelemetry() {
  const rack = getActiveRackObj();
  if (!rack) return;
  const yt = computeYoutubeState(state);
  const openDoorDev = getAnyOpenDoorFrame(state.racks);

  // Door Alarm Banner (triggers if EITHER 2U Level Procs OR 2U Encoders door is open!)
  const alarmEl = document.getElementById('rack-alarm-banner');
  const alarmSub = document.getElementById('rack-alarm-sub');
  if (alarmEl) alarmEl.classList.toggle('hidden', !openDoorDev);
  if (alarmSub && openDoorDev) {
    alarmSub.textContent = `${openDoorDev.hostname} (${openDoorDev.uLabel}) door open on Rack 2 — close immediately!`;
  }

  document.getElementById('rack-env-title').textContent = rack.name;
  document.getElementById('rack-side-badge').textContent = rack.subtitle;

  ['rack1', 'rack2', 'rack3'].forEach((rid, idx) => {
    const btn = document.getElementById(`btn-rack-${idx + 1}`);
    if (!btn) return;
    btn.className = state.activeRack === rid
      ? 'px-2 py-1 rounded-md text-[11px] font-bold bg-[var(--primary)] text-[var(--primary-foreground)]'
      : 'px-2 py-1 rounded-md text-[11px] font-semibold text-[var(--muted-foreground)]';
  });

  // YT Live Button Live Health Dot
  const ytBtn = document.getElementById('btn-open-yt');
  const ytDot = document.getElementById('yt-btn-dot');
  if (ytBtn && ytDot) {
    if (yt.status === 'EXCELLENT') {
      ytBtn.className = 'px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold bg-[#16a34a] text-white flex items-center gap-1.5 shadow-sm';
      ytDot.className = 'w-2 h-2 rounded-full bg-[#bbf7d0] shrink-0';
    } else if (yt.status === 'DEGRADED') {
      ytBtn.className = 'px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold bg-[#d97706] text-white flex items-center gap-1.5 shadow-sm';
      ytDot.className = 'w-2 h-2 rounded-full bg-[#fef08a] led-fault shrink-0';
    } else {
      ytBtn.className = 'px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold bg-[#dc2626] text-white flex items-center gap-1.5 shadow-sm';
      ytDot.className = 'w-2 h-2 rounded-full bg-white led-fault shrink-0';
    }
  }

  // Active Tool Chip
  const lbl = document.getElementById('active-tool-label');
  const ind = document.getElementById('active-tool-indicator');
  const clearBtn = document.getElementById('btn-clear-tool');
  const isDefault = !state.activePart && state.activeTool === 'inspect';
  if (state.activePart) {
    const p = PARTS_CATALOG.find(x => x.id === state.activePart);
    lbl.textContent = p ? p.name : state.activePart;
    ind.innerHTML = `<span class="w-2.5 h-2.5 rounded-full border border-black/30" style="background:${p ? p.color : '#38bdf8'}"></span>`;
  } else {
    const tl = TOOLS_CATALOG.find(x => x.id === state.activeTool);
    lbl.textContent = tl ? tl.name : 'Inspect / Interact';
    ind.innerHTML = `<span class="text-xs leading-none">${tl ? tl.icon : '🔍'}</span>`;
  }
  clearBtn?.classList.toggle('hidden', isDefault);

  const pendEl = document.getElementById('cable-pending-badge');
  if (pendEl) {
    if (state.pendingCableStart) {
      pendEl.classList.remove('hidden');
      pendEl.innerHTML = `
        <span class="truncate">Patching from ${escapeHtml(formatEndpointLabel(rack, state.pendingCableStart))} → Tap destination</span>
        <button onclick="cancelPendingCable()" class="px-2 py-0.5 rounded bg-black/25 text-white text-[11px] font-bold shrink-0">Cancel</button>
      `;
    } else {
      pendEl.classList.add('hidden');
    }
  }

  // 3-Column Live Telemetry Strip
  const tel = document.getElementById('env-telemetry-bar');
  if (tel) {
    const stCol = yt.status === 'EXCELLENT' ? 'text-[var(--success)]' : (yt.status === 'DEGRADED' ? 'text-[var(--warning)]' : 'text-[var(--error)]');
    const syncCol = !yt.audioOk ? 'text-[var(--error)]' : (yt.audioDelayMs > 0 ? 'text-[var(--warning)]' : 'text-[var(--success)]');
    const lossCol = yt.packetLossPct > 0 ? 'text-[var(--error)]' : 'text-[var(--success)]';
    tel.innerHTML = `
      <span class="truncate">YT: <strong class="${stCol}">${yt.status}</strong></span>
      <span class="text-center truncate">Sync: <strong class="${syncCol}">${!yt.audioOk ? 'NO AUD' : (yt.audioDelayMs > 0 ? '+' + yt.audioDelayMs + 'ms' : '0ms')}</strong></span>
      <span class="text-right truncate">Loss: <strong class="${lossCol}">${yt.packetLossPct.toFixed(1)}%</strong></span>
    `;
  }
}

function renderCompactDock() {
  const btnTicket = document.getElementById('dock-btn-ticket');
  const btnTools = document.getElementById('dock-btn-tools');
  const btnParts = document.getElementById('dock-btn-parts');
  const btnInspect = document.getElementById('dock-btn-inspect');
  const btnEsd = document.getElementById('dock-btn-esd');
  if (!btnTools || !btnParts || !btnInspect) return;

  const badgeTicket = document.getElementById('dock-badge-ticket');
  const badgeTools = document.getElementById('dock-badge-tools');
  const badgeParts = document.getElementById('dock-badge-parts');
  const badgeInspect = document.getElementById('dock-badge-inspect');
  const esdDot = document.getElementById('dock-esd-dot');
  const esdLabel = document.getElementById('dock-esd-label');

  const t = getActiveTicket();
  if (btnTicket) btnTicket.className = `thumb-tab ${state.ticketSheetOpen ? 'thumb-tab-active' : ''}`;
  if (badgeTicket) {
    if (t) {
      const done = t.objectives.filter(o => o.check(state)).length;
      const all = done === t.objectives.length;
      badgeTicket.textContent = all ? '✓' : `${done}/${t.objectives.length}`;
      badgeTicket.className = `absolute top-1 right-1.5 px-1 py-0.2 rounded-full text-[9px] font-bold tnum ${all ? 'bg-[var(--success)] text-white' : 'bg-[var(--primary)] text-[var(--primary-foreground)]'}`;
    } else {
      badgeTicket.className = 'hidden';
    }
  }

  const equippedTool = !state.activePart && state.activeTool !== 'inspect';
  const toolsOpen = state.toolboxOpen && state.rightTab === 'tools';
  btnTools.className = `thumb-tab ${toolsOpen ? 'thumb-tab-active' : (equippedTool ? 'thumb-tab-equipped' : '')}`;
  badgeTools?.classList.toggle('hidden', !equippedTool || toolsOpen);

  const equippedPart = state.activePart ? PARTS_CATALOG.find(p => p.id === state.activePart) : null;
  const partsOpen = state.toolboxOpen && state.rightTab === 'parts';
  btnParts.className = `thumb-tab ${partsOpen ? 'thumb-tab-active' : (equippedPart ? 'thumb-tab-equipped' : '')}`;
  if (badgeParts) {
    if (equippedPart && !partsOpen) {
      badgeParts.classList.remove('hidden');
      badgeParts.style.background = equippedPart.color;
    } else badgeParts.classList.add('hidden');
  }

  const inspectOpen = state.toolboxOpen && state.rightTab === 'inspect';
  btnInspect.className = `thumb-tab ${inspectOpen ? 'thumb-tab-active' : ''}`;
  badgeInspect?.classList.toggle('hidden', !(state.selectedCableId || state.selectedDeviceId) || inspectOpen);

  if (btnEsd && esdDot && esdLabel) {
    btnEsd.className = state.esdOn ? 'thumb-tab thumb-tab-esd-on' : 'thumb-tab';
    esdDot.className = `w-2.5 h-2.5 rounded-full mb-0.5 ${state.esdOn ? 'bg-[#22c55e]' : 'bg-[var(--warning)]'}`;
    esdLabel.textContent = state.esdOn ? 'ESD On' : 'ESD Off';
  }
}

function renderPartsGridHtml() {
  const q = (state.partsSearch || '').trim().toLowerCase();
  const filtered = PARTS_CATALOG.filter(p => {
    if (state.partsGroupFilter !== 'all' && p.group !== state.partsGroupFilter) return false;
    if (!q) return true;
    return `${p.name} ${p.spec} ${p.group}`.toLowerCase().includes(q);
  });
  if (!filtered.length) return `<div class="p-4 text-center text-xs text-[var(--muted-foreground)]">No parts match "${escapeHtml(state.partsSearch)}".</div>`;
  return `
    <div class="space-y-2">
      ${filtered.map(p => {
        const active = state.activePart === p.id;
        return `
          <button onclick="selectPart('${p.id}')" class="w-full text-left p-2.5 rounded-xl border flex items-center justify-between gap-2.5 ${active ? 'border-[var(--primary)] bg-[var(--secondary)] ring-1 ring-[var(--primary)]/30' : 'border-[var(--border)] bg-[var(--background)]'}">
            <div class="flex items-center gap-2.5 min-w-0">
              <span class="w-3.5 h-3.5 rounded-full shrink-0 border border-black/30" style="background:${p.color}"></span>
              <div class="min-w-0">
                <div class="text-xs font-bold truncate">${escapeHtml(p.name)}</div>
                <div class="text-[11px] text-[var(--muted-foreground)] truncate">${escapeHtml(p.spec)}</div>
              </div>
            </div>
            ${active ? '<span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[var(--primary)] text-[var(--primary-foreground)] shrink-0">ACTIVE</span>' : ''}
          </button>
        `;
      }).join('')}
    </div>
  `;
}

function renderToolboxPopup() {
  const body = document.getElementById('right-pane-body');
  if (!body) return;

  ['tools', 'parts', 'inspect'].forEach(tab => {
    const b = document.getElementById('rtab-' + tab);
    if (!b) return;
    b.className = state.rightTab === tab
      ? 'px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[var(--primary)] text-[var(--primary-foreground)]'
      : 'px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[var(--muted-foreground)]';
  });

  const autoBtn = document.getElementById('btn-toolbox-autoclose');
  if (autoBtn) {
    autoBtn.classList.toggle('hidden', state.rightTab === 'inspect');
    autoBtn.textContent = state.toolboxAutoClose ? 'Auto-close' : 'Pinned';
  }
  const tipEl = document.getElementById('toolbox-footer-tip');

  // TOOLS
  if (state.rightTab === 'tools') {
    if (tipEl) tipEl.textContent = 'Tap a tool to equip it and return straight to the rack.';
    const esdTool = TOOLS_CATALOG.find(t => t.isToggle);
    const others = TOOLS_CATALOG.filter(t => !t.isToggle);
    body.innerHTML = `
      <div class="space-y-2.5">
        <button onclick="selectTool('esd')" class="w-full text-left p-3 rounded-xl border ${state.esdOn ? 'border-[var(--success)] bg-[var(--success)]/10' : 'border-[var(--warning)]/60 bg-[var(--background)]'}">
          <div class="flex items-center justify-between gap-2 text-xs font-bold">
            <span>${esdTool.icon} ${esdTool.name}</span>
            <span class="px-2 py-0.5 rounded text-[10.5px] font-bold ${state.esdOn ? 'bg-[var(--success)] text-white' : 'bg-[var(--secondary)] text-[var(--warning)]'}">${state.esdOn ? 'GROUNDED' : 'UNCLIPPED'}</span>
          </div>
          <p class="text-xs text-[var(--muted-foreground)] mt-1 leading-snug">${esdTool.desc}</p>
        </button>
        <div class="grid grid-cols-1 gap-2">
          ${others.map(tl => {
            const act = state.activeTool === tl.id && !state.activePart;
            return `
              <button onclick="selectTool('${tl.id}')" class="w-full text-left p-3 rounded-xl border ${act ? 'border-[var(--primary)] bg-[var(--secondary)] ring-1 ring-[var(--primary)]/30' : 'border-[var(--border)] bg-[var(--background)]'}">
                <div class="flex items-center justify-between gap-2 text-xs font-bold">
                  <span>${tl.icon} ${tl.name}</span>
                  ${act ? '<span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[var(--primary)] text-[var(--primary-foreground)]">ACTIVE</span>' : ''}
                </div>
                <p class="text-xs text-[var(--muted-foreground)] mt-1 leading-snug">${tl.desc}</p>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
    return;
  }

  // PARTS
  if (state.rightTab === 'parts') {
    if (tipEl) tipEl.textContent = 'Pick a cable, Mimo panel, or Always-On SD card, then tap the target slot/port on the rack.';
    const groups = ['all', 'Broadcast Cables', 'Network & Control', 'Diagnostic Gear', 'Media & Playback'];
    body.innerHTML = `
      <div class="space-y-3">
        <div class="flex flex-wrap gap-1.5">
          ${groups.map(g => `
            <button onclick="state.partsGroupFilter='${g}'; renderToolboxPopup();" class="px-2.5 py-1 rounded-lg text-xs font-semibold border ${state.partsGroupFilter === g ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]' : 'bg-[var(--background)] border-[var(--border)] text-[var(--muted-foreground)]'}">${g === 'all' ? 'All' : g}</button>
          `).join('')}
        </div>
        ${renderPartsGridHtml()}
      </div>
    `;
    return;
  }

  // INSPECTOR
  if (tipEl) tipEl.textContent = 'Tap any rack unit, port, or wire in Inspect mode to see live SOP details.';
  const rack = getActiveRackObj();

  if (state.selectedCableId && rack) {
    const cab = rack.cables.find(c => c.id === state.selectedCableId);
    if (cab) {
      body.innerHTML = `
        <div class="space-y-3">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div class="text-[11px] font-bold uppercase text-[var(--primary)]">Inspected Wire</div>
              <div class="text-sm font-mono font-bold">${escapeHtml(formatEndpointLabel(rack, cab.from))} ↔ ${escapeHtml(formatEndpointLabel(rack, cab.to))}</div>
            </div>
            <span class="px-2 py-0.5 rounded text-xs font-bold ${cab.fault ? 'bg-[var(--error)] text-white' : 'bg-[var(--success)]/15 text-[var(--success)]'}">${cab.fault ? 'FAULT' : 'OK'}</span>
          </div>
          <div class="grid grid-cols-2 gap-2 text-xs">
            <div class="p-2.5 rounded-lg bg-[var(--background)] border border-[var(--border)]">
              <div class="text-[10.5px] text-[var(--muted-foreground)]">Velcro Dressed</div>
              <div class="font-bold mt-0.5 ${cab.dressed ? 'text-[var(--success)]' : 'text-[var(--warning)]'}">${cab.dressed ? 'Yes (Panduit)' : 'No (Messy)'}</div>
            </div>
            <div class="p-2.5 rounded-lg bg-[var(--background)] border border-[var(--border)]">
              <div class="text-[10.5px] text-[var(--muted-foreground)]">TIA-606 Tag</div>
              <div class="font-bold mt-0.5 font-mono">${cab.labeled ? escapeHtml(cab.labelText) : 'Unlabeled'}</div>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <button onclick="runInspectorCableAction('scope', '${cab.id}')" class="py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-bold">Signal Scope</button>
            <button onclick="runInspectorCableAction('velcro', '${cab.id}')" class="py-2 rounded-lg bg-[var(--secondary)] border border-[var(--border)] text-xs font-bold">Velcro Dress</button>
            <button onclick="runInspectorCableAction('labeler', '${cab.id}')" class="py-2 rounded-lg bg-[var(--secondary)] border border-[var(--border)] text-xs font-bold">TIA-606 Label</button>
            <button onclick="runInspectorCableAction('unplug', '${cab.id}')" class="py-2 rounded-lg bg-[#991b1b] text-white text-xs font-bold">Disconnect</button>
          </div>
        </div>
      `;
      return;
    }
  }

  const dev = findDevAny(state.racks, state.selectedDeviceId);
  if (!dev) {
    body.innerHTML = `
      <div class="p-4 rounded-xl bg-[var(--background)] border border-[var(--border)] text-center space-y-2.5">
        <div class="text-sm font-bold">AVS Component Inspector</div>
        <p class="text-xs text-[var(--muted-foreground)]">Tap any device, port, or wire in Rack 1, Rack 2, or Rack 3 to inspect live telemetry, open the 2U Card Frames or Ross DashBoard, or check its SOP rules.</p>
      </div>
    `;
    return;
  }

  const man = FIELD_MANUAL.find(m => m.id === dev.manualId);
  const badgeText = dev.trainingExcluded
    ? 'REF ONLY'
    : (dev.passive ? 'PASSIVE' : (dev.poweredOn ? 'POWER ON' : 'OFF'));
  const badgeCls = dev.trainingExcluded || dev.passive
    ? 'bg-[var(--secondary)] text-[var(--muted-foreground)] border border-[var(--border)]'
    : (dev.poweredOn ? 'bg-[var(--success)]/15 text-[var(--success)]' : 'bg-[var(--error)] text-white');

  body.innerHTML = `
    <div class="space-y-3">
      <div class="flex items-start justify-between gap-2">
        <div>
          <div class="font-mono text-xs font-bold text-[var(--primary)]">${dev.uLabel} • ${escapeHtml(dev.hostname)}</div>
          <div class="text-sm font-bold mt-0.5">${escapeHtml(dev.model)}</div>
        </div>
        <span class="px-2 py-0.5 rounded text-xs font-bold shrink-0 ${badgeCls}">${badgeText}</span>
      </div>
      ${dev.trainingExcluded ? `
        <div class="p-2.5 rounded-xl bg-[var(--secondary)]/60 border border-[var(--border)] text-xs text-[var(--muted-foreground)]">
          ${dev.type === 'aimedia_slot'
            ? '<strong>Visible Reference Only:</strong> AI Media Caption Slots (Rack 2 U37–U34) are shown for accurate physical rack layout and are excluded from AVS training tickets.'
            : '<strong>Passive Structured Patch Field:</strong> This ~100-patch bay (Rack 1 U36–U26) displays the alternating purple &amp; black facility wiring and is non-interactive during training.'}
        </div>
      ` : ''}
      <div class="flex flex-wrap gap-2">
        ${dev.type === 'lvl_frame' ? `<button onclick="openCardFrameModal('lvl_frame')" class="flex-1 py-2 px-3 rounded-lg bg-[#7e22ce] text-white text-xs font-bold">Open 2U Level Procs Frame</button>` : ''}
        ${dev.type === 'enc_frame' ? `<button onclick="openCardFrameModal('enc_frame')" class="flex-1 py-2 px-3 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-bold">Open 2U Encoder Frame</button>` : ''}
        ${dev.type === 'ultrix' ? `<button onclick="openRossDashboard()" class="flex-1 py-2 px-3 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-bold">Open Ross DashBoard UI</button>` : ''}
        ${dev.type === 'blackmagic' ? `
          <button onclick="toggleBlackmagicLoop(); renderToolboxPopup();" class="flex-1 py-2 px-3 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-bold">Cycle Loop "1"</button>
          <button onclick="toggleCasterSdCard(); renderToolboxPopup();" class="flex-1 py-2 px-3 rounded-lg bg-[var(--secondary)] border border-[var(--border)] text-xs font-bold">${dev.sdCardInserted ? 'Eject SD Card' : 'Insert SD Card'}</button>
        ` : ''}
        <button onclick="openYoutubeModal()" class="flex-1 py-2 px-3 rounded-lg bg-[#dc2626] text-white text-xs font-bold">Open YT Live Monitor</button>
      </div>
      ${man ? `
        <div class="p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-2 text-xs">
          <div class="font-bold text-[var(--foreground)]">${escapeHtml(man.name)}</div>
          <p class="text-[var(--muted-foreground)] leading-snug">${escapeHtml(man.summary)}</p>
          <ul class="space-y-1">
            ${man.rules.map(r => `<li class="flex items-start gap-1.5"><span class="text-[var(--primary)]">•</span><span>${escapeHtml(r)}</span></li>`).join('')}
          </ul>
          <div class="p-2 rounded-lg bg-[var(--card)] border border-[var(--border)]"><strong class="text-[var(--warning)]">SOP Tip:</strong> ${escapeHtml(man.tip)}</div>
        </div>
      ` : ''}
    </div>
  `;
}

function renderManual() {
  const grid = document.getElementById('manual-grid');
  if (!grid) return;
  const q = (document.getElementById('manual-search')?.value || '').toLowerCase();
  const cat = document.getElementById('manual-category')?.value || 'all';

  const items = FIELD_MANUAL.filter(m => {
    const matchCat = cat === 'all' || m.category === cat;
    const matchQ = !q || `${m.name} ${m.summary} ${m.rules.join(' ')} ${m.tip}`.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  grid.innerHTML = items.map(m => `
    <article class="bg-[var(--card)] border border-[var(--border)] rounded-xl p-3.5 space-y-2">
      <div class="text-[11px] font-bold text-[var(--primary)]">${escapeHtml(m.category)}</div>
      <h3 class="text-sm font-bold leading-snug">${escapeHtml(m.name)}</h3>
      <p class="text-xs text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(m.summary)}</p>
      <ul class="space-y-1 text-xs">
        ${m.rules.map(r => `<li class="flex items-start gap-1.5"><span class="text-[var(--primary)]">•</span><span>${escapeHtml(r)}</span></li>`).join('')}
      </ul>
      <div class="p-2.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs">
        <strong class="text-[var(--warning)]">Rack Room Tip:</strong> ${escapeHtml(m.tip)}
      </div>
    </article>
  `).join('') || `<div class="text-center text-xs text-[var(--muted-foreground)] py-8">No SOP sections match that search.</div>`;
}

function renderAll() {
  renderHeader();
  if (state.appMode !== 'manual') {
    renderMobileSopBar();
    renderLeftPane();
    renderRackChromeAndTelemetry();
    renderRackView();
    renderCompactDock();
    if (state.toolboxOpen) renderToolboxPopup();
  }
}

/* ============================================================================
   7. BOOTSTRAP, THEME SWITCHER & KEYBOARD SHORTCUTS
   ============================================================================ */
window.addEventListener('resize', drawMobileCableOverlay);

document.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const modals = ['modal-debrief', 'modal-scope', 'modal-ross', 'modal-cardframe', 'modal-youtube'];
  const openOther = modals.find(id => {
    const el = document.getElementById(id);
    return el && !el.classList.contains('hidden');
  });

  if (e.key === 'Escape') {
    if (openOther) { closeModal(openOther); return; }
    if (state.ticketSheetOpen) { closeTicketSheet(); return; }
    if (state.toolboxOpen) { closeToolPopup(); return; }
    if (state.pendingCableStart) { cancelPendingCable(); return; }
    if (state.activePart || state.activeTool !== 'inspect') { clearActiveTool(); }
    return;
  }

  const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || openOther || state.appMode === 'manual') return;
  if (e.key === '1') { e.preventDefault(); toggleToolPopup('tools'); }
  else if (e.key === '2') { e.preventDefault(); toggleToolPopup('parts'); }
  else if (e.key === '3') { e.preventDefault(); toggleToolPopup('inspect'); }
  else if (e.key === 't' || e.key === 'T') { e.preventDefault(); toggleTicketSheet(); }
  else if (e.key === 'y' || e.key === 'Y') { e.preventDefault(); openYoutubeModal(); }
  else if (e.key === 'e' || e.key === 'E') { e.preventDefault(); selectTool('esd'); }
});

function applyTheme(mode) {
  const isLight = mode === 'light';
  document.documentElement.classList.toggle('light-theme', isLight);
  const btn = document.getElementById('btn-theme');
  if (btn) btn.textContent = isLight ? 'Light' : 'Dark';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', isLight ? '#f1f5f9' : '#0b0f17');
  try { localStorage.setItem('streambank_breakfix_theme', isLight ? 'light' : 'dark'); } catch (e) {}
}

function toggleTheme() {
  const isLight = document.documentElement.classList.contains('light-theme');
  applyTheme(isLight ? 'dark' : 'light');
  playSfx('click');
}

(function initTheme() {
  let saved = 'dark';
  try { saved = localStorage.getItem('streambank_breakfix_theme') || 'dark'; } catch (e) {}
  applyTheme(saved);
})();

document.addEventListener('DOMContentLoaded', () => {
  loadSavedProgress();
  loadTicket('AVS-101');
});
