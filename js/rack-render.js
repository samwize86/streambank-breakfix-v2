/* ============================================================================
   STREAMBANK BREAKFIX — ZERO-SCROLL PORTRAIT RACK 1 / 2 / 3 RENDERER
   + PANDUIT VERTICAL DUCT + DOM-ANCHORED INTERACTIVE VISUAL WIRING
   + RACK 1 100-PATCH PURPLE/BLACK LOOM + RACK 2 DOWNFLOW PATCH BAY
   ============================================================================ */

function escapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function getActiveRackObj() {
  if (!state.racks) return null;
  return state.racks[state.activeRack] || state.racks.rack2;
}

function getRackShortLabel(rackId) {
  if (rackId === 'rack1') return 'Rack 1';
  if (rackId === 'rack3') return 'Rack 3';
  return 'Rack 2';
}

function findCableForPort(rack, key) {
  if (!rack) return null;
  return rack.cables.find(c => c.from === key || c.to === key) || null;
}

function formatEndpointLabel(rack, key) {
  const [devId, portId] = key.split(':');
  const dev = rack.devices.find(d => d.id === devId);
  if (!dev) return key.toUpperCase();
  const p = (dev.ports || []).find(x => x.id === portId);
  const shortHost = dev.hostname
    .replace('OPENGEAR-', '')
    .replace('ROSS-', '')
    .replace('PATCH-NET-R2/R3', 'NET-PATCH')
    .replace('DOWNFLOW-PATCH-BAY', 'DOWNFLOW')
    .replace('-01 / 02', '')
    .replace('-01', '');
  return `${shortHost} ${p ? (p.fullLabel || p.label) : portId.toUpperCase()}`;
}

function getPortLedColor(status) {
  if (status === 'ok') return '#22c55e';
  if (status === 'warn') return '#f59e0b';
  if (status === 'error') return '#ef4444';
  return '#334155';
}

function renderMobileWiresTray(rack) {
  const cables = rack.cables || [];
  const rackLbl = getRackShortLabel(rack.id);
  if (!cables.length) {
    return `
      <div id="mobile-cables-tray" class="bg-[var(--card)] border border-[var(--border)] rounded-xl px-3 py-2 flex items-center justify-between text-xs text-[var(--muted-foreground)]">
        <span>Active Wires (0) on ${rackLbl}</span>
        <span class="text-[10.5px]">Pick a cable in Parts to patch</span>
      </div>
    `;
  }

  const faultCount = cables.filter(c => c.fault).length;
  const messyCount = cables.filter(c => !c.dressed).length;
  const unlabeledCount = cables.filter(c => !c.labeled).length;
  const sorted = [...cables].sort((a, b) => {
    const score = c => (c.fault ? 0 : (!c.dressed ? 1 : (!c.labeled ? 2 : 3)));
    return score(a) - score(b);
  });

  const badges = [];
  if (faultCount > 0) badges.push(`<span class="px-1.5 py-0.5 rounded bg-[var(--error)] text-white text-[10px] font-bold">${faultCount} Fault</span>`);
  if (messyCount > 0) badges.push(`<span class="px-1.5 py-0.5 rounded bg-[var(--warning)]/20 text-[var(--warning)] border border-[var(--warning)]/40 text-[10px] font-bold">${messyCount} Messy</span>`);
  if (unlabeledCount > 0 && faultCount === 0 && messyCount === 0) badges.push(`<span class="px-1.5 py-0.5 rounded bg-[var(--primary)]/15 text-[var(--primary)] border border-[var(--primary)]/35 text-[10px] font-bold">${unlabeledCount} No Tag</span>`);
  if (!badges.length) badges.push(`<span class="px-1.5 py-0.5 rounded bg-[var(--success)]/15 text-[var(--success)] border border-[var(--success)]/30 text-[10px] font-bold">Dressed &amp; Labeled</span>`);

  const toolHint = state.activeTool === 'velcro'
    ? 'Tap any messy wire below to dress into Panduit duct'
    : (state.activeTool === 'labeler'
      ? 'Tap any wire below to stamp TIA-606 wrap tag'
      : (state.activeTool === 'scope'
        ? 'Tap any wire below to run SDI / Ethernet Scope'
        : (state.activeTool === 'unplug'
          ? 'Tap any wire below to disconnect / pull override'
          : (state.activeTool === 'power'
            ? 'Power Key active: tap unit ⏻ buttons in SOP order'
            : 'Tap wires directly on rack, or open List'))));

  const collapsed = !!state.cablesTrayCollapsed;
  return `
    <div id="mobile-cables-tray" class="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
      <button onclick="toggleCablesTray()" class="w-full px-3 py-2 flex items-center justify-between gap-2 bg-[var(--background)]/75 text-left">
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-xs font-bold text-[var(--foreground)]">${rackLbl} Wires (${cables.length})</span>
            ${badges.join('')}
          </div>
          <div class="text-[10.5px] text-[var(--muted-foreground)] mt-0.5 truncate">${toolHint}</div>
        </div>
        <span class="px-2 py-1 rounded-md bg-[var(--secondary)] border border-[var(--border)] text-[10.5px] font-semibold text-[var(--foreground)] shrink-0">${collapsed ? 'List ▾' : 'Hide ▴'}</span>
      </button>
      ${!collapsed ? `
        <div class="p-2 space-y-1.5 border-t border-[var(--border)]">
          ${sorted.map(cab => {
            const isSel = state.selectedCableId === cab.id;
            const fromLbl = formatEndpointLabel(rack, cab.from);
            const toLbl = formatEndpointLabel(rack, cab.to);
            const chips = [];
            if (cab.fault) chips.push(`<span class="px-1.5 py-0.5 rounded bg-[var(--error)] text-white text-[10px] font-bold led-fault">${cab.fault === 'override' ? 'OVERRIDE' : (cab.fault === 'script_block' ? 'MIMO!' : 'FAULT')}</span>`);
            if (!cab.dressed) chips.push(`<span class="px-1.5 py-0.5 rounded bg-[var(--warning)]/20 text-[var(--warning)] border border-[var(--warning)]/40 text-[10px] font-semibold">Messy</span>`);
            if (!cab.labeled) chips.push(`<span class="px-1.5 py-0.5 rounded bg-[var(--secondary)] text-[var(--muted-foreground)] border border-[var(--border)] text-[10px] font-semibold">No Tag</span>`);
            if (!chips.length) chips.push(`<span class="px-1.5 py-0.5 rounded bg-[var(--success)]/15 text-[var(--success)] text-[10px] font-semibold">${escapeHtml(cab.labelText || 'OK')}</span>`);
            return `
              <button onclick="handleCableClick('${cab.id}', event)" class="w-full text-left rounded-lg border p-2 flex items-center gap-2.5 transition-colors ${isSel ? 'border-[var(--primary)] bg-[var(--secondary)]' : (cab.fault ? 'border-[var(--error)]/70 bg-[var(--background)]' : 'border-[var(--border)] bg-[var(--background)]')}">
                <span class="w-1.5 self-stretch rounded-full shrink-0" style="background:${cab.color}"></span>
                <div class="flex-1 min-w-0">
                  <div class="text-[11px] font-mono font-bold text-[var(--foreground)] truncate">${escapeHtml(fromLbl)} ↔ ${escapeHtml(toLbl)}</div>
                  <div class="flex flex-wrap items-center gap-1 mt-1">${chips.join('')}</div>
                </div>
                <span class="text-[10px] font-semibold text-[var(--muted-foreground)] shrink-0">Tap</span>
              </button>
            `;
          }).join('')}
        </div>
      ` : ''}
    </div>
  `;
}

function renderPortBtn(rack, dev, p, compact = false) {
  const key = `${dev.id}:${p.id}`;
  const isPending = state.pendingCableStart === key;
  const cab = findCableForPort(rack, key);
  const partnerKey = cab ? (cab.from === key ? cab.to : cab.from) : null;
  const partnerShort = partnerKey ? formatEndpointLabel(rack, partnerKey) : '';

  let bgCls = 'bg-[#0b0f16]';
  let borderCls = 'border-[#334155]';
  if (isPending) {
    bgCls = 'bg-[#0c2742]';
    borderCls = 'border-[#38bdf8] ring-2 ring-[#38bdf8]/40';
  } else if (!dev.poweredOn) {
    bgCls = 'bg-[#07090e]';
    borderCls = 'border-[#1e293b]';
  } else if (p.kind === 'sdi') {
    borderCls = 'border-[#06b6d4]/70';
  } else if (p.kind === 'mimo') {
    borderCls = dev.mimoAttached ? 'border-[#a855f7] bg-[#2e1065]/60' : 'border-[#475569] border-dashed';
  } else if (p.kind === 'audio') {
    borderCls = 'border-[#10b981]/65';
  } else if (p.kind === 'eth') {
    borderCls = 'border-[#3b82f6]/60';
  }

  const ledCol = !dev.poweredOn ? '#1e293b' : getPortLedColor(p.status);
  const ledCls = !dev.poweredOn ? '' : (p.status === 'warn' || p.status === 'error' ? 'led-fault' : (p.status === 'ok' ? 'led-act' : ''));

  return `
    <button data-port-key="${key}" onclick="handlePortClick('${dev.id}','${p.id}', event)" class="${compact ? 'min-h-[34px] px-1.5 py-1' : 'm-port-btn px-1.5 py-1.5'} w-full rounded-lg border text-left flex flex-col justify-center ${bgCls} ${borderCls}">
      <div class="flex items-center justify-between gap-1 w-full min-w-0">
        <div class="flex items-center gap-1 min-w-0">
          <span class="w-1.5 h-1.5 rounded-full shrink-0 ${ledCls}" style="background:${ledCol}"></span>
          <span class="${compact ? 'text-[9.5px]' : 'text-[10.5px]'} font-mono font-bold truncate ${!dev.poweredOn ? 'text-[#475569]' : 'text-[#f1f5f9]'}">${escapeHtml(p.label)}</span>
        </div>
        <span data-port-jack class="w-2.5 h-2.5 rounded-sm border shrink-0 ${cab ? 'border-white/75' : 'border-[#334155]'}" style="background:${cab ? cab.color : '#06080c'}"></span>
      </div>
      ${cab && !compact ? `
        <div class="flex items-center gap-1 mt-0.5 min-w-0">
          <span class="text-[9.5px] font-mono text-[#94a3b8] truncate">→ ${escapeHtml(partnerShort)}</span>
          ${cab.fault ? `<span class="ml-auto px-1 rounded bg-[#ef4444] text-white text-[8.5px] font-extrabold led-fault shrink-0">!</span>` : ''}
        </div>
      ` : (p.kind === 'mimo' ? `<div class="text-[8.5px] font-mono text-[#94a3b8] mt-0.5 truncate">${dev.mimoAttached ? 'MIMO ON!' : 'Keep Open'}</div>` : '')}
    </button>
  `;
}

function renderPowerButtonIfTool(dev) {
  if (dev.passive || dev.trainingExcluded) return '';
  const showBtn = state.activeTool === 'power' || !dev.poweredOn || dev.type === 'pdu';
  if (!showBtn) return '';
  const on = dev.poweredOn;
  return `
    <button onclick="event.stopPropagation(); handleUnitPowerToggle('${dev.id}')" class="px-2 py-0.5 rounded-md font-mono text-[10px] font-extrabold border shrink-0 ${on ? 'bg-[#14532d]/80 text-[#86efac] border-[#22c55e]/60' : 'bg-[#7f1d1d] text-[#fecaca] border-[#ef4444] led-fault'}">
      ⏻ ${on ? 'ON' : 'OFF'}
    </button>
  `;
}

/* ----------------------------------------------------------------------------
   RACK 1: 100-PATCH NON-INTERACTIVE STRUCTURED BAY (ALTERNATING PURPLE & BLACK)
   ---------------------------------------------------------------------------- */
function renderRack1BulkPatches(dev, selRing) {
  // 5 panels x 20 patches = 100 patches spanning U36 to U26
  const panels = [
    { u: '36–35', range: 'P01–P20' },
    { u: '34–33', range: 'P21–P40' },
    { u: '32–31', range: 'P41–P60' },
    { u: '30–29', range: 'P61–P80' },
    { u: '28–26', range: 'P81–P100' }
  ];

  const panelsHtml = panels.map((panel, pIdx) => {
    const startNum = pIdx * 20 + 1;
    // Build crisp inline SVG for 20 RJ45 jacks + 20 alternating Purple & Black patch wires
    // ViewBox 400 x 56: jacks along top strip (y=6..18), alternating purple/black wires sweeping cleanly to left/right lacing channels!
    let jacksSvg = '';
    let wiresBackSvg = '';
    let wiresFrontSvg = '';

    for (let i = 0; i < 20; i++) {
      const portNum = startNum + i;
      const isPurple = (portNum % 2 === 1); // Alternating Purple (odd), Black (even)
      const x = 18 + i * 19.15;
      const yJack = 12;

      // RJ45 port housing + boot
      jacksSvg += `
        <rect x="${(x - 6.2).toFixed(1)}" y="4" width="12.4" height="11" rx="1.6" fill="#0b1018" stroke="#475569" stroke-width="0.9"/>
        <rect x="${(x - 3.6).toFixed(1)}" y="6.2" width="7.2" height="6.2" rx="0.9" fill="${isPurple ? '#7e22ce' : '#111827'}" stroke="${isPurple ? '#c084fc' : '#64748b'}" stroke-width="0.8"/>
      `;

      // Wire path: left 10 ports sweep gently to left harness (x=4), right 10 ports sweep gently to right harness (x=396)
      const goLeft = i < 10;
      const sideRank = goLeft ? i : (19 - i); // 0 at outer edge, 9 near center
      const dropY = 23 + sideRank * 3.1;
      const exitX = goLeft ? 2 : 398;
      const ctrl1Y = yJack + 11 + sideRank * 1.3;
      const ctrl2X = goLeft ? Math.max(8, x - 34) : Math.min(392, x + 34);
      const d = `M ${x.toFixed(1)} ${(yJack + 3).toFixed(1)} C ${x.toFixed(1)} ${ctrl1Y.toFixed(1)}, ${ctrl2X.toFixed(1)} ${dropY.toFixed(1)}, ${exitX} ${(dropY + 4).toFixed(1)}`;

      if (isPurple) {
        // Rich visible purple wire with glossy lavender highlight
        const wireStr = `
          <path d="${d}" fill="none" stroke="#1e0836" stroke-width="4.2" stroke-linecap="round"/>
          <path d="${d}" fill="none" stroke="#9333ea" stroke-width="2.9" stroke-linecap="round"/>
          <path d="${d}" fill="none" stroke="#d8b4fe" stroke-opacity="0.58" stroke-width="0.9" stroke-linecap="round"/>
        `;
        if (sideRank < 5) wiresBackSvg += wireStr; else wiresFrontSvg += wireStr;
      } else {
        // Rich visible matte black wire with slate rim contrast & specular highlight so black pops unmistakably
        const wireStr = `
          <path d="${d}" fill="none" stroke="#64748b" stroke-opacity="0.65" stroke-width="4.0" stroke-linecap="round"/>
          <path d="${d}" fill="none" stroke="#090d14" stroke-width="2.8" stroke-linecap="round"/>
          <path d="${d}" fill="none" stroke="#94a3b8" stroke-opacity="0.45" stroke-width="0.75" stroke-linecap="round"/>
        `;
        if (sideRank < 5) wiresBackSvg += wireStr; else wiresFrontSvg += wireStr;
      }
    }

    return `
      <div class="rounded-lg border border-[#334155] bg-[#1e293b] overflow-hidden">
        <div class="px-2 py-0.5 bg-[#0f172a] border-b border-[#334155] flex items-center justify-between text-[9px] font-mono text-[#94a3b8]">
          <span class="font-bold text-[#cbd5e1]">U${panel.u} • ${panel.range}</span>
          <span>20 PATCHES • PURPLE / BLACK</span>
        </div>
        <div class="relative bg-gradient-to-b from-[#2c384b] to-[#1a2230]">
          <svg viewBox="0 0 400 58" class="w-full h-auto block" aria-label="20 alternating purple and black facility patches ${panel.range}">
            <!-- Side vertical cable lacing bars -->
            <rect x="0" y="0" width="7" height="58" fill="#0f172a" opacity="0.75"/>
            <rect x="393" y="0" width="7" height="58" fill="#0f172a" opacity="0.75"/>
            <!-- Subtle horizontal wire guide bar -->
            <line x1="8" y1="19" x2="392" y2="19" stroke="#475569" stroke-width="1" stroke-dasharray="3 3" opacity="0.6"/>
            ${jacksSvg}
            ${wiresBackSvg}
            ${wiresFrontSvg}
          </svg>
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="flex items-stretch border-b border-[#1e293b] last:border-b-0 ${selRing}">
      <div class="m-rack-rail justify-between py-2">
        <span class="m-rail-hole"></span>
        <span class="leading-tight text-center">36</span>
        <span class="m-rail-hole"></span>
        <span class="leading-tight text-center text-[#64748b]">31</span>
        <span class="m-rail-hole"></span>
        <span class="leading-tight text-center">26</span>
        <span class="m-rail-hole"></span>
      </div>
      <div class="flex-1 min-w-0 bg-[#121926] p-2 space-y-1.5" style="border-left: 3px solid #9333ea;">
        <div onclick="handleDeviceClick('${dev.id}', event)" class="flex flex-wrap items-center justify-between gap-1.5 cursor-pointer">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="w-2 h-2 rounded-full bg-[#a855f7] shrink-0"></span>
            <span class="text-[11px] font-mono font-bold text-[#f8fafc] truncate">${escapeHtml(dev.hostname)}</span>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/40 border border-white/10 text-[9px] font-mono text-[#cbd5e1]">
              <span class="w-2 h-2 rounded-full bg-[#9333ea] border border-[#d8b4fe]"></span>
              <span class="w-2 h-2 rounded-full bg-[#090d14] border border-[#94a3b8]"></span>
              <span>100 • PASSIVE</span>
            </span>
          </div>
        </div>
        <div class="space-y-1.5">
          ${panelsHtml}
        </div>
      </div>
    </div>
  `;
}

/* ----------------------------------------------------------------------------
   RACK 2: 2U DOWNFLOW / WATERFALL PATCH PANEL (U41 VIDEO OUT ↓ U40 VIDEO IN)
   First 4 = Always-On / Live Feed (AO1-4) | Next 8 = StreamBank 1-8 (SB1-8)
   ---------------------------------------------------------------------------- */
function renderDownflowJackBtn(rack, dev, p) {
  const key = `${dev.id}:${p.id}`;
  const isPending = state.pendingCableStart === key;
  const cab = findCableForPort(rack, key);
  const isAo = p.group === 'always_on';

  let borderCls = isAo ? 'border-[#38bdf8]/75 bg-[#0a1929]' : 'border-[#14b8a6]/65 bg-[#081a1c]';
  if (isPending) borderCls = 'border-[#fde047] bg-[#1e293b] ring-2 ring-[#fde047]/60';
  else if (cab) borderCls = 'border-[#f59e0b] bg-[#451a03]/85 ring-1 ring-[#f59e0b]/70';

  return `
    <button data-port-key="${key}" onclick="handlePortClick('${dev.id}','${p.id}', event)" title="${escapeHtml(p.fullLabel)} (${isAo ? 'Always-On / Live Feed' : 'StreamBank 1–8'})" class="rounded-md border px-0.5 py-1 flex flex-col items-center justify-center gap-0.5 transition-transform active:scale-95 ${borderCls}">
      <span class="text-[8.5px] font-mono font-extrabold leading-none ${isAo ? 'text-[#7dd3fc]' : 'text-[#5eead4]'}">${escapeHtml(p.label)}</span>
      <span data-port-jack class="w-4 h-4 rounded-full border-2 flex items-center justify-center ${cab ? 'border-[#facc15] bg-[#06b6d4]' : 'border-[#94a3b8] bg-[#06090f]'}">
        <span class="w-1.5 h-1.5 rounded-full ${cab ? 'bg-white' : (isAo ? 'bg-[#38bdf8]/70' : 'bg-[#14b8a6]/70')}"></span>
      </span>
    </button>
  `;
}

function renderDownflowPatchBay(rack, dev, selRing) {
  const hasOverride = hasPhysicalOverride(state.racks);
  const outPorts = dev.ports.filter(p => p.row === 'out');
  const inPorts = dev.ports.filter(p => p.row === 'in');

  return `
    <div class="border-b border-[#1e293b] last:border-b-0 ${selRing}">
      <!-- Header Strip -->
      <div class="flex items-stretch">
        <div class="m-rack-rail !py-1 border-b border-[#263248]">
          <span class="text-[8.5px] text-[#38bdf8]">41</span>
        </div>
        <div class="flex-1 min-w-0 m-chassis-silver px-2 py-1.5 space-y-1.5" style="border-left: 3px solid ${hasOverride ? '#f59e0b' : '#06b6d4'};">
          <div onclick="handleDeviceClick('${dev.id}', event)" class="flex items-center justify-between gap-1.5 cursor-pointer">
            <div class="flex items-center gap-1.5 min-w-0">
              <span class="w-2 h-2 rounded-full shrink-0 ${hasOverride ? 'led-fault' : ''}" style="background:${hasOverride ? '#f59e0b' : '#06b6d4'}"></span>
              <span class="text-[11px] font-mono font-bold text-[#f8fafc] truncate">U41 VIDEO OUT (1U) • DOWNFLOW</span>
            </div>
            <span class="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded shrink-0 ${hasOverride ? 'bg-[#78350f] text-[#fde68a] border border-[#f59e0b]' : 'bg-black/40 text-[#7dd3fc]'}">
              ${hasOverride ? 'PHYS OVERRIDE!' : 'AO 1–4 | SB 1–8'}
            </span>
          </div>

          <!-- Top 1U: VIDEO OUT (First 4 Always-On/Live + Next 8 StreamBank 1-8) -->
          <div class="space-y-1">
            <div class="flex items-center justify-between text-[8.5px] font-mono px-0.5">
              <span class="text-[#7dd3fc] font-bold">1–4 ALWAYS-ON / LIVE</span>
              <span class="text-[#5eead4] font-bold">5–12 STREAMBANK 1–8</span>
            </div>
            <div class="grid grid-cols-4 min-[500px]:grid-cols-12 gap-1">
              ${outPorts.map(p => renderDownflowJackBtn(rack, dev, p)).join('')}
            </div>
          </div>
        </div>
      </div>

      <!-- Waterfall Normalled Downflow Indicator Divider -->
      <div class="flex items-stretch bg-[#07111a] border-y border-[#1e3a5f]/70">
        <div class="w-[24px] shrink-0 border-r border-[#334155] bg-[#141b26] flex items-center justify-center text-[9px] font-mono text-[#38bdf8]">↓</div>
        <div class="flex-1 min-w-0 px-2 py-0.5 flex items-center justify-between gap-1.5 text-[8.5px] font-mono text-[#38bdf8]/90">
          <span class="font-bold tracking-wider truncate">WATERFALL DOWNFLOW</span>
          <span class="whitespace-nowrap shrink-0 tracking-normal min-[500px]:tracking-widest">↓↓↓↓ | ↓↓↓↓↓↓↓↓</span>
        </div>
      </div>

      <!-- Bottom 1U: VIDEO IN (First 4 Always-On/Live + Next 8 StreamBank 1-8) -->
      <div class="flex items-stretch">
        <div class="m-rack-rail !py-1">
          <span class="text-[8.5px] text-[#5eead4]">40</span>
        </div>
        <div class="flex-1 min-w-0 m-chassis-silver px-2 py-1.5 space-y-1" style="border-left: 3px solid ${hasOverride ? '#f59e0b' : '#14b8a6'};">
          <div onclick="handleDeviceClick('${dev.id}', event)" class="flex items-center justify-between gap-1.5 cursor-pointer">
            <span class="text-[11px] font-mono font-bold text-[#f8fafc] truncate">U40 VIDEO IN (1U) • WATERFALL</span>
            <span class="text-[9px] font-mono text-[#cbd5e1] shrink-0">BNC Patch Overrides Ultrix</span>
          </div>
          <div class="grid grid-cols-4 min-[500px]:grid-cols-12 gap-1">
            ${inPorts.map(p => renderDownflowJackBtn(rack, dev, p)).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

/* ----------------------------------------------------------------------------
   RACK 2: OPENGEAR 2U CARD FRAME CARD (USED FOR BOTH LEVEL PROCS & ENCODERS)
   ---------------------------------------------------------------------------- */
function renderOpenGearFrameCard(rack, dev, railHtml, selRing, offOpacity) {
  const isLvl = dev.type === 'lvl_frame';
  const activeCards = dev.cards.filter(c => c.populated);
  const anyCardFault = activeCards.some(c => c.status !== 'ok' || c.extracted || !c.iapReady || !c.twinYellow);
  const allIap = dev.poweredOn && activeCards.every(c => c.iapReady && !c.extracted);
  const allCc = dev.poweredOn && activeCards.every(c => c.ccUpstream && !c.extracted);
  const allYellow = dev.poweredOn && activeCards.every(c => c.twinYellow && !c.extracted);
  const blockedGap = dev.cards.some(c => !c.populated && c.blocked);

  const rtmpNet = !isLvl ? getR1RtmpUplinkStatus(state.racks) : null;
  const accentColor = (dev.doorOpen || anyCardFault || blockedGap)
    ? '#ef4444'
    : (isLvl ? '#a855f7' : '#facc15');

  return `
    <div class="flex items-stretch border-b border-[#1e293b] last:border-b-0 ${selRing}">
      ${railHtml}
      <div class="flex-1 min-w-0 m-chassis-dark p-2 space-y-1.5 ${offOpacity}" style="border-left: 3px solid ${accentColor};">
        <div onclick="handleDeviceClick('${dev.id}', event)" class="flex items-center justify-between gap-1.5 cursor-pointer">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="w-2 h-2 rounded-full shrink-0 ${dev.poweredOn && (anyCardFault || dev.doorOpen) ? 'led-fault' : ''}" style="background:${!dev.poweredOn ? '#334155' : (anyCardFault || dev.doorOpen ? '#ef4444' : '#22c55e')}"></span>
            <span class="text-[11px] font-mono font-bold text-[#f8fafc] truncate">${escapeHtml(dev.hostname)}</span>
            <span class="hidden min-[400px]:inline-block px-1 py-0.5 rounded bg-black/40 text-[8.5px] font-mono ${isLvl ? 'text-[#d8b4fe]' : 'text-[#fde047]'} shrink-0">${isLvl ? '2U LVL SB1–8' : '2U ENC SB1–8'}</span>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            ${renderPowerButtonIfTool(dev)}
            <button onclick="event.stopPropagation(); openCardFrameModal('${dev.id}')" class="px-1.5 py-0.5 rounded ${isLvl ? 'bg-[#6b21a8]/45 border border-[#a855f7]/70 text-[#e9d5ff]' : 'bg-[var(--primary)]/25 border border-[var(--primary)]/70 text-[#93c5fd]'} text-[10px] font-bold">
              ${isLvl ? 'Level Procs' : 'ENC Frame'}
            </button>
          </div>
        </div>

        <!-- Nominal Telemetry Strip (IAP ready | CC upstream | Twin Yellow LEDs | Door) -->
        <div onclick="openCardFrameModal('${dev.id}')" class="rounded-lg bg-[#080c13] border ${dev.doorOpen ? 'border-[#ef4444]' : 'border-[#253249]'} px-2 py-1 flex flex-wrap items-center justify-between gap-1 cursor-pointer text-[9.5px] font-mono">
          <span class="${allIap ? 'text-[#4ade80]' : 'text-[#f87171]'} font-bold">${dev.poweredOn ? (allIap ? 'IAP ready' : 'IAP FAULT') : 'IAP OFF'}</span>
          <span class="${allCc ? 'text-[#38bdf8]' : 'text-[#fbbf24]'} font-bold">${dev.poweredOn ? (allCc ? 'CC upstream' : 'CC LOST') : 'CC OFF'}</span>
          <span class="inline-flex items-center gap-1 text-[#cbd5e1]">
            <span class="w-2 h-2 rounded-full ${allYellow ? 'bg-[#facc15]' : (dev.poweredOn ? 'bg-[#ef4444] led-fault' : 'bg-[#334155]')}"></span>
            <span class="w-2 h-2 rounded-full ${allYellow ? 'bg-[#facc15]' : 'bg-[#334155]'}"></span>
          </span>
          <span class="px-1.5 py-0.5 rounded font-bold ${dev.doorOpen ? 'bg-[#dc2626] text-white led-fault' : 'bg-[#14532d]/50 text-[#86efac]'}">${dev.doorOpen ? 'DOOR OPEN!' : 'DOOR SHUT'}</span>
        </div>

        <!-- Mini StreamBank 1-8 Odd-Slot Status Chips -->
        <div onclick="openCardFrameModal('${dev.id}')" class="grid grid-cols-4 gap-1 cursor-pointer">
          ${activeCards.map(c => {
            const ok = dev.poweredOn && !c.extracted && c.status === 'ok' && c.iapReady && c.twinYellow;
            return `
              <div class="rounded border px-1 py-0.5 text-center font-mono text-[8.5px] ${ok ? 'bg-[#0b1320] border-[#1e3a5f] text-[#cbd5e1]' : 'bg-[#450a0a]/60 border-[#ef4444] text-[#fecaca] font-bold'}">
                S${c.slot}:${(c.channels || []).join('-').replace(/SB/g, '')}
              </div>
            `;
          }).join('')}
        </div>

        <!-- Ports + Rack 1 RTMP Network Link Badge (on Encoder Frame) -->
        <div class="grid grid-cols-2 gap-1.5">
          ${dev.ports.map(p => renderPortBtn(rack, dev, p, true)).join('')}
          ${!isLvl ? `
            <button onclick="event.stopPropagation(); setActiveRack('rack1')" class="min-h-[34px] rounded-lg border px-1.5 py-1 text-left flex flex-col justify-center ${rtmpNet.up && !rtmpNet.fault ? 'bg-[#0b1726] border-[#3b82f6]/60' : 'bg-[#450a0a]/70 border-[#ef4444]'}">
              <div class="flex items-center justify-between gap-1">
                <span class="text-[9.5px] font-mono font-bold truncate ${rtmpNet.up && !rtmpNet.fault ? 'text-[#93c5fd]' : 'text-[#fecaca]'}">R1 RTMP NET</span>
                <span class="w-1.5 h-1.5 rounded-full shrink-0 ${rtmpNet.up && !rtmpNet.fault ? 'bg-[#22c55e]' : 'bg-[#ef4444] led-fault'}"></span>
              </div>
              <div class="text-[8.5px] font-mono truncate ${rtmpNet.up && !rtmpNet.fault ? 'text-[#64748b]' : 'text-[#fca5a5] font-bold'}">
                ${rtmpNet.up && !rtmpNet.fault ? '→ Rack 1 SW-CORE' : 'FAULT! Go Rack 1 →'}
              </div>
            </button>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

/* ----------------------------------------------------------------------------
   RACK 3: 1U SIDE-BY-SIDE DUAL HALF-RACK CFMS (ECHO TEST CFM | AUDIO CAL CFM)
   ---------------------------------------------------------------------------- */
function renderHalfRackCfmTile(rack, dev) {
  const isSel = state.selectedDeviceId === dev.id;
  const offOpacity = dev.poweredOn ? '' : 'opacity-65';
  const mimoBad = dev.mimoAttached;
  return `
    <div class="min-w-0 m-chassis-dark p-1.5 space-y-1 ${offOpacity} ${isSel ? 'ring-2 ring-inset ring-[#38bdf8]' : ''}" style="border-top: 2px solid ${mimoBad ? '#a855f7' : '#10b981'};">
      <div onclick="handleDeviceClick('${dev.id}', event)" class="flex items-center justify-between gap-1 cursor-pointer">
        <div class="flex items-center gap-1 min-w-0">
          <span class="w-1.5 h-1.5 rounded-full shrink-0 ${mimoBad ? 'led-fault' : ''}" style="background:${!dev.poweredOn ? '#334155' : (mimoBad ? '#a855f7' : '#22c55e')}"></span>
          <span class="text-[10px] font-mono font-bold text-[#f8fafc] truncate">${escapeHtml(dev.hostname)}</span>
        </div>
        ${renderPowerButtonIfTool(dev)}
      </div>
      ${mimoBad ? `
        <button onclick="event.stopPropagation(); detachMimoFromUnit('${dev.id}')" class="w-full py-0.5 rounded bg-[#a855f7] text-white text-[9px] font-extrabold">Detach Mimo</button>
      ` : ''}
      <div class="grid grid-cols-1 gap-1">
        ${dev.ports.map(p => renderPortBtn(rack, dev, p, true)).join('')}
      </div>
    </div>
  `;
}

function renderDual1UCfmRow(rack, leftDev, rightDev) {
  return `
    <div class="flex items-stretch border-b border-[#1e293b] last:border-b-0">
      <div class="m-rack-rail">
        <span class="m-rail-hole"></span>
        <span class="leading-tight text-center">41</span>
        <span class="m-rail-hole"></span>
      </div>
      <div class="flex-1 min-w-0 grid grid-cols-2 divide-x divide-[#334155] bg-[#0b1018]">
        ${renderHalfRackCfmTile(rack, leftDev)}
        ${renderHalfRackCfmTile(rack, rightDev)}
      </div>
    </div>
  `;
}

/* ----------------------------------------------------------------------------
   MAIN DEVICE CARD SWITCHBOARD
   ---------------------------------------------------------------------------- */
function renderDeviceCard(rack, dev) {
  const isSel = state.selectedDeviceId === dev.id;
  const selRing = isSel ? 'ring-2 ring-inset ring-[#38bdf8]' : '';
  const offOpacity = dev.poweredOn ? '' : 'opacity-65';

  const railHtml = `
    <div class="m-rack-rail">
      <span class="m-rail-hole"></span>
      <span class="leading-tight text-center">${escapeHtml(dev.uLabel.replace('U', ''))}</span>
      <span class="m-rail-hole"></span>
    </div>
  `;

  // RACK 1: 100-PATCH NON-INTERACTIVE FACILITY BAY (U36–26)
  if (dev.type === 'r1_bulk_patches') {
    return renderRack1BulkPatches(dev, selRing);
  }

  // RACK 1: CORE ROUTERS (U42)
  if (dev.type === 'r1_routers') {
    return `
      <div class="flex items-stretch border-b border-[#1e293b] last:border-b-0 ${selRing}">
        ${railHtml}
        <div class="flex-1 min-w-0 m-chassis-ross p-2 space-y-1.5 ${offOpacity}" style="border-left: 3px solid #2563eb;">
          <div onclick="handleDeviceClick('${dev.id}', event)" class="flex items-center justify-between gap-1.5 cursor-pointer">
            <div class="flex items-center gap-1.5 min-w-0">
              <span class="w-2 h-2 rounded-full shrink-0" style="background:${dev.poweredOn ? '#22c55e' : '#334155'}"></span>
              <span class="text-[11px] font-mono font-bold text-[#f8fafc] truncate">${escapeHtml(dev.hostname)}</span>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              ${renderPowerButtonIfTool(dev)}
              <span class="text-[9px] font-mono text-[#93c5fd] px-1.5 py-0.5 rounded bg-black/35 border border-[#3b82f6]/40">WAN / CORE</span>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-1.5">
            ${dev.ports.map(p => renderPortBtn(rack, dev, p, true)).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // RACK 1: CORE NETWORK SWITCH (U41–40)
  if (dev.type === 'r1_net_switch') {
    return `
      <div class="flex items-stretch border-b border-[#1e293b] last:border-b-0 ${selRing}">
        ${railHtml}
        <div class="flex-1 min-w-0 m-chassis-silver p-2 space-y-1.5 ${offOpacity}" style="border-left: 3px solid #38bdf8;">
          <div onclick="handleDeviceClick('${dev.id}', event)" class="flex items-center justify-between gap-1.5 cursor-pointer">
            <div class="flex items-center gap-1.5 min-w-0">
              <span class="w-2 h-2 rounded-full shrink-0" style="background:${dev.poweredOn ? '#22c55e' : '#334155'}"></span>
              <span class="text-[11px] font-mono font-bold text-[#f8fafc] truncate">${escapeHtml(dev.hostname)}</span>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              ${renderPowerButtonIfTool(dev)}
              <span class="text-[9px] font-mono text-[#e2e8f0] px-1.5 py-0.5 rounded bg-black/35">ALL DEV → RTR</span>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-1.5">
            ${dev.ports.map(p => renderPortBtn(rack, dev, p, true)).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // RACK 1: INTER-RACK NETWORKING PATCHES FOR RACK 2 & RACK 3 (U39–38)
  if (dev.type === 'r1_net_patch') {
    return `
      <div class="flex items-stretch border-b border-[#1e293b] last:border-b-0 ${selRing}">
        ${railHtml}
        <div class="flex-1 min-w-0 m-chassis-dark p-2 space-y-1.5" style="border-left: 3px solid #06b6d4;">
          <div onclick="handleDeviceClick('${dev.id}', event)" class="flex items-center justify-between gap-1.5 cursor-pointer">
            <div class="flex items-center gap-1.5 min-w-0">
              <span class="w-2 h-2 rounded-full bg-[#06b6d4] shrink-0"></span>
              <span class="text-[11px] font-mono font-bold text-[#f8fafc] truncate">${escapeHtml(dev.hostname)}</span>
            </div>
            <span class="text-[9px] font-mono text-[#67e8f9] px-1.5 py-0.5 rounded bg-black/40 shrink-0">RACK 2 &amp; 3 TRUNKS</span>
          </div>
          <div class="grid grid-cols-2 gap-1.5">
            ${dev.ports.map(p => renderPortBtn(rack, dev, p, true)).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // RACK 2: 1U ROSS ULTRIX CORE ROUTER AT TOP (U42)
  if (dev.type === 'ultrix') {
    const hardwired = isHardwiredToRoss(state.racks);
    const hasOv = hasPhysicalOverride(state.racks);
    const lcdCls = !dev.poweredOn ? 'm-lcd-off' : (dev.crosspointError || hasOv ? 'm-lcd-warn' : 'm-lcd-ok');
    const lcdTxt = !dev.poweredOn
      ? 'POWERED OFF'
      : (hasOv ? 'OVERRIDE: DOWNFLOW PATCH BAY!' : (dev.crosspointError ? 'XPT ERR: PGM UNROUTED' : (hardwired ? 'SW ROUTE OK | R1 HARDWIRED ETH UP' : 'SW ROUTE OK | R1 ETH LINK MISSING!')));
    return `
      <div class="flex items-stretch border-b border-[#1e293b] last:border-b-0 ${selRing}">
        ${railHtml}
        <div class="flex-1 min-w-0 m-chassis-ross p-2 space-y-1.5 ${offOpacity}" style="border-left: 3px solid #38bdf8;">
          <div onclick="handleDeviceClick('${dev.id}', event)" class="flex items-center justify-between gap-1.5 cursor-pointer">
            <div class="flex items-center gap-1.5 min-w-0">
              <span class="w-2 h-2 rounded-full shrink-0 ${dev.poweredOn && (dev.crosspointError || hasOv || !hardwired) ? 'led-fault' : ''}" style="background:${!dev.poweredOn ? '#334155' : (dev.crosspointError || hasOv || !hardwired ? '#f59e0b' : '#22c55e')}"></span>
              <span class="text-[11px] font-mono font-bold text-[#f8fafc] truncate">${escapeHtml(dev.hostname)}</span>
              <span class="text-[8.5px] font-mono text-[#7dd3fc] px-1 py-0.5 rounded bg-black/35 shrink-0">1U</span>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              ${renderPowerButtonIfTool(dev)}
              <button onclick="event.stopPropagation(); openRossDashboard()" class="px-1.5 py-0.5 rounded bg-[#2563eb] text-white text-[10px] font-bold">Ross UI</button>
            </div>
          </div>
          <div onclick="handleDeviceClick('${dev.id}', event)" class="rounded-md px-2 py-1 font-mono text-[10px] font-bold truncate cursor-pointer ${lcdCls}">${lcdTxt}</div>
          <div class="grid grid-cols-2 gap-1.5">
            ${dev.ports.map(p => renderPortBtn(rack, dev, p, true)).join('')}
            <button onclick="event.stopPropagation(); setActiveRack('rack1')" class="min-h-[34px] rounded-lg border px-1.5 py-1 text-left flex flex-col justify-center ${hardwired ? 'bg-[#0b1726] border-[#3b82f6]/60' : 'bg-[#78350f]/50 border-[#f59e0b]'}">
              <div class="flex items-center justify-between gap-1">
                <span class="text-[9.5px] font-mono font-bold truncate ${hardwired ? 'text-[#93c5fd]' : 'text-[#fde68a]'}">R1 MGMT ETH</span>
                <span class="w-1.5 h-1.5 rounded-full shrink-0 ${hardwired ? 'bg-[#22c55e]' : 'bg-[#f59e0b] led-fault'}"></span>
              </div>
              <div class="text-[8.5px] font-mono truncate ${hardwired ? 'text-[#64748b]' : 'text-[#fcd34d] font-bold'}">
                ${hardwired ? '→ Rack 1 SW-CORE' : 'UNLINKED! Go R1 →'}
              </div>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // RACK 2: 2U DOWNFLOW / WATERFALL PATCH BAY (U41 VIDEO OUT ↓ U40 VIDEO IN)
  if (dev.type === 'patch_sdi') {
    return renderDownflowPatchBay(rack, dev, selRing);
  }

  // RACK 2: STREAMBANK 1-8 CFMS (U39–38)
  if (dev.type === 'sb_cfms') {
    const anyDown = !dev.poweredOn || dev.nodes.some(n => n.status !== 'ok');
    return `
      <div class="flex items-stretch border-b border-[#1e293b] last:border-b-0 ${selRing}">
        ${railHtml}
        <div class="flex-1 min-w-0 m-chassis-dark p-2 space-y-1.5 ${offOpacity}" style="border-left: 3px solid #10b981;">
          <div onclick="handleDeviceClick('${dev.id}', event)" class="flex items-center justify-between gap-1.5 cursor-pointer">
            <div class="flex items-center gap-1.5 min-w-0">
              <span class="w-2 h-2 rounded-full shrink-0 ${anyDown && dev.poweredOn ? 'led-fault' : ''}" style="background:${!dev.poweredOn ? '#334155' : (anyDown ? '#f59e0b' : '#22c55e')}"></span>
              <span class="text-[11px] font-mono font-bold text-[#f8fafc] truncate">${escapeHtml(dev.hostname)}</span>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              ${renderPowerButtonIfTool(dev)}
              <span class="text-[8.5px] font-mono text-[#6ee7b7] px-1.5 py-0.5 rounded bg-black/35 border border-white/10">SB 1–8</span>
            </div>
          </div>
          <div class="grid grid-cols-4 gap-1">
            ${dev.nodes.map(n => {
              const ok = dev.poweredOn && n.status === 'ok';
              return `
                <div class="rounded-md border px-1 py-1 text-center ${ok ? 'bg-[#0b131e] border-[#1e3a5f]' : 'bg-[#2a0f14] border-[#ef4444]'}">
                  <div class="flex items-center justify-center gap-1">
                    <span class="w-1.5 h-1.5 rounded-full ${ok ? 'bg-[#22c55e]' : (dev.poweredOn ? 'bg-[#ef4444] led-fault' : 'bg-[#334155]')}"></span>
                    <span class="font-mono text-[9.5px] font-bold text-[#f8fafc]">${n.name}</span>
                  </div>
                  ${!ok && dev.poweredOn
                    ? `<button onclick="event.stopPropagation(); rebootRackNode('sb_cfms', '${n.id}')" class="mt-0.5 w-full py-0.5 rounded bg-[#dc2626] text-white text-[8.5px] font-extrabold">Reboot</button>`
                    : `<div class="text-[8px] font-mono mt-0.5 ${ok ? 'text-[#38bdf8]' : 'text-[#64748b]'}">${ok ? 'OK' : 'OFF'}</div>`}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // RACK 2: 4 x 1U AI MEDIA CAPTIONS SLOTS (U37, U36, U35, U34 — VISIBLE, NOT IN TRAINING)
  if (dev.type === 'aimedia_slot') {
    return `
      <div class="flex items-stretch border-b border-[#1e293b] last:border-b-0 ${selRing}">
        <div class="m-rack-rail !py-0.5">
          <span class="text-[9px] text-[#94a3b8]">${escapeHtml(dev.uLabel.replace('U', ''))}</span>
        </div>
        <div onclick="handleDeviceClick('${dev.id}', event)" class="flex-1 min-w-0 px-2 py-1.5 bg-[#121721] flex items-center justify-between gap-2 cursor-pointer opacity-80 hover:opacity-100 transition-opacity" style="border-left: 3px solid #ca8a04;">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="w-1.5 h-1.5 rounded-full bg-[#22c55e] shrink-0"></span>
            <span class="text-[10.5px] font-mono font-bold text-[#e2e8f0] truncate">${escapeHtml(dev.hostname)}</span>
            <span class="text-[8.5px] font-mono text-[#facc15]/80 shrink-0">1U</span>
          </div>
          <span class="px-1.5 py-0.5 rounded bg-[#1e293b] border border-[#334155] text-[8.5px] font-mono font-semibold text-[#94a3b8] shrink-0">NOT IN TRAINING</span>
        </div>
      </div>
    `;
  }

  // RACK 2: 2U LEVEL PROCESSORS (U33–32) & 2U ENCODER CARDS (U31–30)
  if (dev.type === 'lvl_frame' || dev.type === 'enc_frame') {
    return renderOpenGearFrameCard(rack, dev, railHtml, selRing, offOpacity);
  }

  // RACK 2: 2U CFM DASHBOARD 1, 2, 3 • ALWAYS-ON STREAM FEED (U29–28)
  if (dev.type === 'cfm_dashboards') {
    const anyDown = !dev.poweredOn || dev.nodes.some(n => n.status !== 'ok');
    const bm = findDevAny(state.racks, 'bm_box');
    const aoStatusText = !bm || !bm.poweredOn
      ? 'FEED OFF'
      : (!bm.sdCardInserted ? 'NO SD MEDIA!' : (bm.loopMode ? 'LIVE LOOP "1" OK' : 'FROZEN (SINGLE)'));
    const aoStatusCls = !bm || !bm.poweredOn || !bm.sdCardInserted
      ? 'text-[#f87171]'
      : (bm.loopMode ? 'text-[#4ade80]' : 'text-[#fbbf24]');

    return `
      <div class="flex items-stretch border-b border-[#1e293b] last:border-b-0 ${selRing}">
        ${railHtml}
        <div class="flex-1 min-w-0 m-chassis-dark p-2 space-y-1.5 ${offOpacity}" style="border-left: 3px solid #38bdf8;">
          <div onclick="handleDeviceClick('${dev.id}', event)" class="flex items-center justify-between gap-1.5 cursor-pointer">
            <div class="flex items-center gap-1.5 min-w-0">
              <span class="w-2 h-2 rounded-full shrink-0 ${anyDown && dev.poweredOn ? 'led-fault' : ''}" style="background:${!dev.poweredOn ? '#334155' : (anyDown ? '#f59e0b' : '#22c55e')}"></span>
              <span class="text-[11px] font-mono font-bold text-[#f8fafc] truncate">${escapeHtml(dev.hostname)}</span>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              ${renderPowerButtonIfTool(dev)}
              <span class="text-[8.5px] font-mono text-[#7dd3fc] px-1.5 py-0.5 rounded bg-black/35 border border-white/10">2U • CRD</span>
            </div>
          </div>
          <div class="grid grid-cols-3 gap-1.5">
            ${dev.nodes.map(n => {
              const ok = dev.poweredOn && n.status === 'ok';
              return `
                <div class="rounded-lg border p-1.5 text-center ${ok ? 'bg-[#0c1420] border-[#1e3a5f]' : 'bg-[#1c1015] border-[#ef4444]/80'}">
                  <div class="flex items-center justify-center gap-1">
                    <span class="w-2 h-2 rounded-full ${ok ? 'bg-[#22c55e]' : (dev.poweredOn ? 'bg-[#ef4444] led-fault' : 'bg-[#334155]')}"></span>
                    <span class="font-mono text-[10px] font-bold text-[#f8fafc]">${n.name}</span>
                  </div>
                  <div class="text-[8.5px] font-mono mt-0.5 truncate ${ok ? 'text-[#38bdf8]' : 'text-[#fca5a5]'}">${dev.poweredOn ? n.crd : 'OFF'}</div>
                  ${!ok && dev.poweredOn ? `<button onclick="event.stopPropagation(); rebootRackNode('cfm_dashboards', '${n.id}')" class="mt-1 w-full py-0.5 rounded bg-[#dc2626] text-white text-[9px] font-extrabold">Reboot</button>` : ''}
                </div>
              `;
            }).join('')}
          </div>
          <div onclick="openYoutubeModal(); selectYoutubeChannel('always_on');" class="rounded-md bg-[#070d16] border border-[#1e293b] px-2 py-1 flex items-center justify-between gap-2 cursor-pointer text-[9.5px] font-mono">
            <span class="text-[#94a3b8] truncate">ALWAYS-ON STREAM FEED</span>
            <span class="font-bold shrink-0 ${aoStatusCls}">${aoStatusText}</span>
          </div>
        </div>
      </div>
    `;
  }

  // RACK 3: 1U ALWAYS-ON SD CARD STREAM CASTER (TOP OF RACK 3, U42)
  if (dev.type === 'blackmagic') {
    const hasSd = !!dev.sdCardInserted;
    const loopOk = dev.poweredOn && hasSd && dev.loopMode;
    const lcdCls = !dev.poweredOn ? 'm-lcd-off' : (!hasSd ? 'm-lcd-err' : (loopOk ? 'm-lcd-ok' : 'm-lcd-warn'));
    return `
      <div class="flex items-stretch border-b border-[#1e293b] last:border-b-0 ${selRing}">
        ${railHtml}
        <div class="flex-1 min-w-0 m-chassis-bm p-2 space-y-1.5 ${offOpacity}" style="border-left: 3px solid ${!hasSd ? '#ef4444' : (loopOk ? '#06b6d4' : '#f59e0b')};">
          <div onclick="handleDeviceClick('${dev.id}', event)" class="flex items-center justify-between gap-1.5 cursor-pointer">
            <div class="flex items-center gap-1.5 min-w-0">
              <span class="w-2 h-2 rounded-full shrink-0 ${dev.poweredOn && (!hasSd || !loopOk) ? 'led-fault' : ''}" style="background:${!dev.poweredOn ? '#334155' : (!hasSd ? '#ef4444' : (loopOk ? '#22c55e' : '#f59e0b'))}"></span>
              <span class="text-[11px] font-mono font-bold text-[#f8fafc] truncate">${escapeHtml(dev.hostname)}</span>
              <span class="text-[8.5px] font-mono text-[#67e8f9] px-1 py-0.5 rounded bg-black/35 shrink-0">1U CASTER</span>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              ${renderPowerButtonIfTool(dev)}
              <button onclick="event.stopPropagation(); toggleBlackmagicLoop()" class="px-2 py-0.5 rounded font-mono text-[9.5px] font-extrabold ${loopOk ? 'bg-[#083344] text-[#67e8f9] border border-[#06b6d4]' : 'bg-[#f59e0b] text-[#0f172a]'}">
                ${loopOk ? '↻1 LOOP' : '▶ SINGLE → Fix'}
              </button>
            </div>
          </div>

          <!-- Front 1U Faceplate: Interactive SD Card Slot + Loop "1" LCD -->
          <div class="grid grid-cols-2 gap-1.5">
            <button onclick="event.stopPropagation(); handleCasterSdSlotClick()" class="rounded-lg border px-2 py-1.5 text-left font-mono transition-colors ${hasSd ? 'bg-[#0c1a14] border-[#f59e0b]/80' : 'bg-[#450a0a]/75 border-[#ef4444] led-fault'}">
              <div class="flex items-center justify-between gap-1">
                <span class="text-[8.5px] font-bold ${hasSd ? 'text-[#fbbf24]' : 'text-[#fecaca]'}">SD CARD SLOT</span>
                <span class="w-4 h-2.5 rounded-xs border ${hasSd ? 'bg-[#f59e0b] border-[#fef08a]' : 'bg-[#090d14] border-[#ef4444] border-dashed'}"></span>
              </div>
              <div class="text-[9.5px] font-bold truncate mt-0.5 ${hasSd ? 'text-[#f8fafc]' : 'text-[#fca5a5]'}">
                ${hasSd ? 'SDXC SEATED ✓' : 'EMPTY — INSERT SD'}
              </div>
            </button>

            <div onclick="toggleBlackmagicLoop()" class="rounded-lg px-2 py-1.5 font-mono text-[9.5px] cursor-pointer flex items-center justify-between gap-1.5 ${lcdCls}">
              <div class="min-w-0">
                <div class="text-[8px] opacity-80 truncate">${hasSd ? 'ALWAYS-ON' : 'NO MEDIA'}</div>
                <div class="font-bold truncate">${!dev.poweredOn ? 'OFF' : (hasSd ? escapeHtml(dev.contentName) : 'LOAD SD')}</div>
              </div>
              <div class="px-1.5 py-0.5 rounded bg-black/45 border border-white/20 text-[11px] font-black shrink-0 ${loopOk ? 'text-[#4ade80]' : 'text-[#fde047] led-fault'}">
                ${!dev.poweredOn || !hasSd ? '—' : (loopOk ? '▶ 1' : '▶')}
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1">
            ${dev.ports.map(p => renderPortBtn(rack, dev, p, true)).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // RACK 3: DUAL Q-SYS CORES (U34–31)
  if (dev.type === 'qsys_cores') {
    const cfmCal = findDevAny(state.racks, 'cfm_audiocal');
    const cfmEcho = findDevAny(state.racks, 'cfm_echotest');
    const mimoActive = cfmCal.mimoAttached || cfmEcho.mimoAttached;
    const lcdCls = !dev.poweredOn ? 'm-lcd-off' : (mimoActive || dev.aliasingFault ? 'm-lcd-warn' : 'm-lcd-qsys');
    const statusText = !dev.poweredOn
      ? 'POWERED OFF'
      : (mimoActive
        ? 'SCRIPT INTERRUPTED — MIMO ATTACHED!'
        : (dev.aliasingFault ? 'CORE B: ALIASING +460ms (NEED MIMO)' : 'CORE A/B: AUTO SCRIPTS RUNNING OK'));

    return `
      <div class="flex items-stretch border-b border-[#1e293b] last:border-b-0 ${selRing}">
        ${railHtml}
        <div class="flex-1 min-w-0 m-chassis-qsys p-2 space-y-1.5 ${offOpacity}" style="border-left: 3px solid #10b981;">
          <div onclick="handleDeviceClick('${dev.id}', event)" class="flex items-center justify-between gap-1.5 cursor-pointer">
            <div class="flex items-center gap-1.5 min-w-0">
              <span class="w-2 h-2 rounded-full shrink-0 ${dev.poweredOn && (mimoActive || dev.aliasingFault) ? 'led-fault' : ''}" style="background:${!dev.poweredOn ? '#334155' : (mimoActive || dev.aliasingFault ? '#f59e0b' : '#10b981')}"></span>
              <span class="text-[11px] font-mono font-bold text-[#f8fafc] truncate">${escapeHtml(dev.hostname)}</span>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              ${dev.aliasingFault && dev.poweredOn ? `<button onclick="event.stopPropagation(); triggerQsysCoreBReset()" class="px-1.5 py-0.5 rounded bg-[#10b981] text-[#052e16] text-[9.5px] font-extrabold">Reset Core B</button>` : ''}
              ${renderPowerButtonIfTool(dev)}
            </div>
          </div>
          <div onclick="handleDeviceClick('${dev.id}', event)" class="rounded-md px-2 py-1 font-mono text-[10px] font-bold truncate cursor-pointer ${lcdCls}">${statusText}</div>
          <div class="grid grid-cols-2 gap-1.5">
            ${dev.ports.map(p => renderPortBtn(rack, dev, p, true)).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // SEQUENTIAL RACK PDU (U20 ON RACK 1, RACK 2 & RACK 3)
  if (dev.type === 'pdu') {
    return `
      <div class="flex items-stretch border-b border-[#1e293b] last:border-b-0 ${selRing}">
        ${railHtml}
        <div class="flex-1 min-w-0 p-2 flex items-center justify-between gap-2" style="background: ${dev.poweredOn ? 'linear-gradient(180deg, #172554 0%, #0f172a 100%)' : '#090c12'}; border-left: 3px solid ${dev.poweredOn ? '#3b82f6' : '#ef4444'};">
          <div onclick="handleDeviceClick('${dev.id}', event)" class="min-w-0 cursor-pointer">
            <div class="flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full ${dev.poweredOn ? 'bg-[#22c55e]' : 'bg-[#ef4444] led-fault'}"></span>
              <span class="text-[11px] font-mono font-bold text-[#f8fafc] truncate">${escapeHtml(dev.hostname)}</span>
            </div>
            <div class="text-[9.5px] font-mono text-[#94a3b8] mt-0.5">${dev.poweredOn ? `20A RAIL LIVE (${dev.amps}A) • Down Last / Up First` : 'PDU OFF • Switch ON First on Cold Start'}</div>
          </div>
          ${renderPowerButtonIfTool(dev)}
        </div>
      </div>
    `;
  }

  // FALLBACK GENERIC DEVICE
  return `
    <div class="flex items-stretch border-b border-[#1e293b] last:border-b-0 ${selRing}">
      ${railHtml}
      <div class="flex-1 min-w-0 m-chassis-silver p-2 space-y-1.5 ${offOpacity}">
        <div onclick="handleDeviceClick('${dev.id}', event)" class="flex items-center justify-between gap-1.5 cursor-pointer">
          <span class="text-[11px] font-mono font-bold text-[#f8fafc] truncate">${escapeHtml(dev.hostname)}</span>
          ${renderPowerButtonIfTool(dev)}
        </div>
        <div class="grid grid-cols-2 gap-1.5">
          ${(dev.ports || []).map(p => renderPortBtn(rack, dev, p, true)).join('')}
        </div>
      </div>
    </div>
  `;
}

/* ============================================================================
   DOM-ANCHORED INTERACTIVE SVG VISUAL WIRING OVERLAY (PANDUIT DUCT + VELCRO + TAGS)
   ============================================================================ */
function buildRoundedChannelPath(p1, p2, chX, radius = 9, ductLeft = 9999) {
  // If an anchor sits in the left column of a 2-col port grid, dip neatly into the
  // horizontal gutter just beneath the port box so the wire never crosses right-column labels.
  const isLeftCol = (pt) => (ductLeft - pt.x) > 115;
  const g1 = isLeftCol(p1) ? p1.y + 17 : p1.y;
  const g2 = isLeftCol(p2) ? p2.y + 17 : p2.y;

  const dy = g2 - g1;
  if (Math.abs(dy) < 4) {
    const midY = Math.max(g1, g2) + 14;
    let d = `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    if (g1 !== p1.y) d += ` L ${p1.x.toFixed(1)} ${g1.toFixed(1)}`;
    d += ` C ${chX.toFixed(1)} ${midY.toFixed(1)}, ${chX.toFixed(1)} ${midY.toFixed(1)}, ${p2.x.toFixed(1)} ${g2.toFixed(1)}`;
    if (g2 !== p2.y) d += ` L ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    return d;
  }

  const dirY = dy >= 0 ? 1 : -1;
  const dx1 = chX - p1.x;
  const dirX1 = dx1 >= 0 ? 1 : -1;
  const dx2 = p2.x - chX;
  const dirX2 = dx2 >= 0 ? 1 : -1;
  const r1 = Math.min(radius, Math.abs(dx1) * 0.45, Math.abs(dy) * 0.4);
  const r2 = Math.min(radius, Math.abs(dx2) * 0.45, Math.abs(dy) * 0.4);

  const hx1 = chX - dirX1 * r1;
  const vy1 = g1 + dirY * r1;
  const vy2 = g2 - dirY * r2;
  const hx2 = chX + dirX2 * r2;

  let path = `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  if (g1 !== p1.y) {
    const rg = 6;
    path += ` L ${p1.x.toFixed(1)} ${(g1 - rg).toFixed(1)} Q ${p1.x.toFixed(1)} ${g1.toFixed(1)} ${(p1.x + dirX1 * rg).toFixed(1)} ${g1.toFixed(1)}`;
  }
  path += ` L ${hx1.toFixed(1)} ${g1.toFixed(1)} Q ${chX.toFixed(1)} ${g1.toFixed(1)} ${chX.toFixed(1)} ${vy1.toFixed(1)}`;
  path += ` L ${chX.toFixed(1)} ${vy2.toFixed(1)} Q ${chX.toFixed(1)} ${g2.toFixed(1)} ${hx2.toFixed(1)} ${g2.toFixed(1)}`;
  if (g2 !== p2.y) {
    const rg = 6;
    path += ` L ${(p2.x - dirX2 * rg).toFixed(1)} ${g2.toFixed(1)} Q ${p2.x.toFixed(1)} ${g2.toFixed(1)} ${p2.x.toFixed(1)} ${(g2 - rg).toFixed(1)} L ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  } else {
    path += ` L ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return path;
}

let mobileWireResizeObserver = null;

function drawMobileCableOverlay() {
  const stage = document.getElementById('m-rack-wiring-stage');
  const svg = document.getElementById('mobile-cable-svg');
  const duct = document.getElementById('m-panduit-duct');
  const rack = getActiveRackObj();
  if (!stage || !svg || !rack) return;

  const stageRect = stage.getBoundingClientRect();
  if (stageRect.width < 20 || stageRect.height < 20) return;

  const W = stageRect.width;
  const H = stageRect.height;
  svg.setAttribute('width', Math.round(W));
  svg.setAttribute('height', Math.round(H));
  svg.setAttribute('viewBox', `0 0 ${W.toFixed(1)} ${H.toFixed(1)}`);

  const ductRect = duct ? duct.getBoundingClientRect() : null;
  const ductLeft = ductRect ? (ductRect.left - stageRect.left) : (W - 48);
  const ductW = ductRect ? ductRect.width : 48;
  const ductCenter = ductLeft + ductW / 2;

  const portAnchors = {};
  stage.querySelectorAll('[data-port-key]').forEach(el => {
    const key = el.getAttribute('data-port-key');
    const jack = el.querySelector('[data-port-jack]');
    const r = (jack || el).getBoundingClientRect();
    portAnchors[key] = {
      x: Math.max(6, Math.min(W - 6, r.left - stageRect.left + r.width / 2)),
      y: Math.max(6, Math.min(H - 6, r.top - stageRect.top + r.height / 2))
    };
  });

  const isPartMode = !!state.activePart;
  const isCableTool = ['scope', 'velcro', 'labeler', 'unplug'].includes(state.activeTool) && !isPartMode;
  svg.style.zIndex = isCableTool ? '30' : '20';
  svg.style.opacity = isPartMode ? '0.6' : '1';

  const orderedCables = [...rack.cables].sort((a, b) => (a.dressed === b.dressed ? 0 : (a.dressed ? -1 : 1)));

  const defsOut = `
    <defs>
      <filter id="mWireShadow" x="-25%" y="-25%" width="150%" height="150%">
        <feDropShadow dx="0" dy="2" stdDeviation="1.8" flood-color="#000000" flood-opacity="0.65"/>
      </filter>
    </defs>
  `;
  let pathsOut = '';
  let overlaysOut = '';
  const usedDuctTagYs = [];

  const deoverlapY = (targetY, list, minGap = 18) => {
    let y = Math.max(18, Math.min(H - 18, targetY));
    for (let tries = 0; tries < 14; tries++) {
      const clash = list.find(oy => Math.abs(oy - y) < minGap);
      if (clash === undefined) break;
      y = (y <= clash) ? (clash - minGap) : (clash + minGap);
      y = Math.max(18, Math.min(H - 18, y));
    }
    list.push(y);
    return y;
  };

  let dressedDuctLane = 0;

  orderedCables.forEach((cab, idx) => {
    const p1 = portAnchors[cab.from];
    const p2 = portAnchors[cab.to];
    if (!p1 || !p2) return;

    const isSelected = state.selectedCableId === cab.id;
    let pathD = '';
    let tagX = ductCenter;
    let tagY = (p1.y + p2.y) / 2;
    let strapXs = [];
    let strapYs = [];

    if (!cab.dressed) {
      // MESSY / UNDRESSED: Droops across rack faceplates!
      const isDownflowPatch = cab.from.startsWith('patch_sdi:') && cab.to.startsWith('patch_sdi:');
      const sameRow = Math.abs(p1.y - p2.y) < 16;
      if (isDownflowPatch) {
        const midX = (p1.x + p2.x) / 2;
        const dropY = Math.min(H - 18, Math.max(p1.y, p2.y) + 28);
        pathD = `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Q ${midX.toFixed(1)} ${dropY.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
        tagX = midX;
        tagY = (p1.y + p2.y) / 2 + 12;
      } else if (sameRow) {
        const midX = (p1.x + p2.x) / 2;
        const dropY = Math.min(H - 18, Math.max(p1.y, p2.y) + 34);
        pathD = `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Q ${midX.toFixed(1)} ${dropY.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
        tagX = midX;
        tagY = (p1.y + dropY) / 2 + 4;
      } else {
        const sagLeft = Math.max(38, Math.min(ductLeft - 46, Math.min(p1.x, p2.x) - 30 - (idx % 3) * 16));
        const c1x = sagLeft;
        const c1y = p1.y + 22 + (idx % 2) * 10;
        const c2x = Math.max(36, sagLeft - 10 + (idx % 2) * 16);
        const c2y = p2.y + 22 - (idx % 2) * 8;
        pathD = `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
        tagX = 0.125 * p1.x + 0.375 * c1x + 0.375 * c2x + 0.125 * p2.x;
        tagY = 0.125 * p1.y + 0.375 * c1y + 0.375 * c2y + 0.125 * p2.y;
      }
      tagX = Math.max(46, Math.min(ductLeft - 28, tagX));
      tagY = Math.max(22, Math.min(H - 22, tagY));
    } else {
      // DRESSED STRUCTURED CABLE IN PANDUIT DUCT + VELCRO STRAPS (6-lane capacity for Rack 1!)
      const laneOffset = 6.5 + (dressedDuctLane % 6) * 6.8;
      dressedDuctLane++;
      const chX = Math.min(W - 5.5, ductLeft + laneOffset);
      pathD = buildRoundedChannelPath(p1, p2, chX, 9, ductLeft);
      tagX = Math.min(W - 23, Math.max(ductLeft + 23, ductCenter));
      tagY = deoverlapY((p1.y + p2.y) / 2, usedDuctTagYs, 18);

      const yTop = Math.min(p1.y, p2.y) + 14;
      const yBot = Math.max(p1.y, p2.y) - 14;
      const span = yBot - yTop;
      if (span >= 22) {
        const candidates = span > 140
          ? [yTop + span * 0.2, yTop + span * 0.5, yTop + span * 0.8]
          : [yTop + span * 0.25, yTop + span * 0.75];
        candidates.forEach(cy => {
          if (!cab.labeled || Math.abs(cy - tagY) > 13) {
            strapXs.push(chX);
            strapYs.push(cy);
          }
        });
      }
    }

    const strokeW = cab.media === 'sdi' ? 4.0 : (cab.media === 'mimo' ? 3.8 : 3.5);
    const dash = cab.fault ? '7 4' : '';
    const shortTag = (cab.labelText || 'AVS').replace(/_/g, '').slice(0, 6);

    let targetHaloColor = '';
    if (isSelected) targetHaloColor = '#38bdf8';
    else if (state.activeTool === 'velcro' && !cab.dressed) targetHaloColor = '#f59e0b';
    else if (state.activeTool === 'labeler' && !cab.labeled) targetHaloColor = '#38bdf8';
    else if (state.activeTool === 'scope') targetHaloColor = cab.fault ? '#ef4444' : '#38bdf8';
    else if (state.activeTool === 'unplug') targetHaloColor = '#ef4444';

    const hitW = isCableTool ? 24 : 13;
    const hitCls = isPartMode ? '' : 'm-wire-hit';
    const badgeCls = isPartMode ? '' : 'm-wire-badge';

    let actionPill = '';
    if (!isPartMode) {
      if (state.activeTool === 'velcro' && !cab.dressed) {
        const px = Math.max(30, Math.min(W - 30, tagX));
        const py = Math.max(16, Math.min(H - 16, cab.fault ? tagY + 18 : tagY));
        actionPill = `
          <g class="${badgeCls}" onclick="handleCableClick('${cab.id}', event)">
            <rect x="${(px - 24).toFixed(1)}" y="${(py - 9).toFixed(1)}" width="48" height="18" rx="9" fill="#f59e0b" stroke="#0f172a" stroke-width="1.3"/>
            <text x="${px.toFixed(1)}" y="${(py + 3.2).toFixed(1)}" text-anchor="middle" fill="#0f172a" font-size="8.5" font-weight="800" font-family="ui-monospace, monospace">VELCRO</text>
          </g>
        `;
      } else if (state.activeTool === 'labeler' && !cab.labeled) {
        const px = Math.max(26, Math.min(W - 26, tagX));
        const py = Math.max(16, Math.min(H - 16, cab.fault ? tagY + 18 : tagY));
        actionPill = `
          <g class="${badgeCls}" onclick="handleCableClick('${cab.id}', event)">
            <rect x="${(px - 22).toFixed(1)}" y="${(py - 9).toFixed(1)}" width="44" height="18" rx="9" fill="#38bdf8" stroke="#0f172a" stroke-width="1.3"/>
            <text x="${px.toFixed(1)}" y="${(py + 3.2).toFixed(1)}" text-anchor="middle" fill="#0f172a" font-size="8.5" font-weight="800" font-family="ui-monospace, monospace">+TAG</text>
          </g>
        `;
      } else if (state.activeTool === 'unplug') {
        const px = Math.max(16, Math.min(W - 16, tagX));
        const py = Math.max(16, Math.min(H - 16, cab.labeled ? tagY - 16 : tagY));
        actionPill = `
          <g class="${badgeCls}" onclick="handleCableClick('${cab.id}', event)">
            <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="9" fill="#dc2626" stroke="#fef2f2" stroke-width="1.4"/>
            <text x="${px.toFixed(1)}" y="${(py + 3.4).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-size="10" font-weight="800">✕</text>
          </g>
        `;
      }
    }

    let labelSvg = '';
    if (cab.labeled) {
      const lx = Math.max(23, Math.min(W - 23, tagX));
      const ly = Math.max(12, Math.min(H - 12, tagY));
      labelSvg = `
        <g class="${badgeCls}" onclick="handleCableClick('${cab.id}', event)">
          <rect x="${(lx - 21).toFixed(1)}" y="${(ly - 7.5).toFixed(1)}" width="42" height="15" rx="3" fill="#f8fafc" stroke="#1e293b" stroke-width="1.1"/>
          <rect x="${(lx - 20).toFixed(1)}" y="${(ly - 6.5).toFixed(1)}" width="3.5" height="13" rx="1.2" fill="${cab.color}"/>
          <text x="${(lx + 1.5).toFixed(1)}" y="${(ly + 2.8).toFixed(1)}" text-anchor="middle" fill="#0f172a" font-size="8.0" font-weight="800" font-family="ui-monospace, monospace">${escapeHtml(shortTag)}</text>
        </g>
      `;
    }

    let faultSvg = '';
    if (cab.fault) {
      const fx = Math.max(16, Math.min(W - 16, cab.labeled ? tagX - 24 : tagX));
      const fy = Math.max(14, Math.min(H - 14, tagY));
      faultSvg = `
        <g class="${badgeCls}" onclick="handleCableClick('${cab.id}', event)">
          <circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="9" fill="#ef4444" stroke="#fef2f2" stroke-width="1.5" class="led-fault"/>
          <text x="${fx.toFixed(1)}" y="${(fy + 3.5).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="900">!</text>
        </g>
      `;
    }

    const velcroStrapsSvg = strapXs.map((sx, si) => {
      const sy = strapYs[si];
      return `
        <g pointer-events="none">
          <rect x="${(sx - 5.0).toFixed(1)}" y="${(sy - 2.4).toFixed(1)}" width="10" height="4.8" rx="1.6" fill="#0f172a" stroke="#38bdf8" stroke-width="0.9"/>
          <line x1="${(sx - 2.6).toFixed(1)}" y1="${sy.toFixed(1)}" x2="${(sx + 2.6).toFixed(1)}" y2="${sy.toFixed(1)}" stroke="#64748b" stroke-width="0.8"/>
        </g>
      `;
    }).join('');

    pathsOut += `
      <g class="m-wire-group">
        ${!isPartMode ? `<path class="${hitCls}" onclick="handleCableClick('${cab.id}', event)" d="${pathD}" fill="none" stroke="transparent" stroke-width="${hitW}" stroke-linecap="round"/>` : ''}
        ${targetHaloColor ? `<path class="m-wire-halo" d="${pathD}" fill="none" stroke="${targetHaloColor}" stroke-width="${strokeW + 6}" stroke-linecap="round"/>` : ''}
        <path pointer-events="none" d="${pathD}" fill="none" stroke="#000000" stroke-opacity="0.58" stroke-width="${strokeW + 2.4}" stroke-linecap="round"/>
        <path class="m-wire-core" pointer-events="none" d="${pathD}" fill="none" stroke="${cab.color}" stroke-width="${strokeW}" stroke-linecap="round" stroke-dasharray="${dash}" filter="url(#mWireShadow)"/>
        <circle pointer-events="none" cx="${p1.x.toFixed(1)}" cy="${p1.y.toFixed(1)}" r="4.0" fill="${cab.color}" stroke="#0f172a" stroke-width="1.3"/>
        <circle pointer-events="none" cx="${p2.x.toFixed(1)}" cy="${p2.y.toFixed(1)}" r="4.0" fill="${cab.color}" stroke="#0f172a" stroke-width="1.3"/>
        ${velcroStrapsSvg}
      </g>
    `;

    overlaysOut += `${labelSvg}${faultSvg}${actionPill}`;
  });

  svg.innerHTML = `${defsOut}<g id="m-wire-paths">${pathsOut}</g><g id="m-wire-overlays">${overlaysOut}</g>`;
}

function renderRackDevicesList(rack) {
  const htmlParts = [];
  const handledPairs = new Set();

  rack.devices.forEach(dev => {
    if (dev.halfRackPair) {
      if (handledPairs.has(dev.halfRackPair)) return;
      handledPairs.add(dev.halfRackPair);
      const pair = rack.devices.filter(d => d.halfRackPair === dev.halfRackPair);
      if (pair.length === 2) {
        const left = pair.find(d => d.halfSide === 'left') || pair[0];
        const right = pair.find(d => d.halfSide === 'right') || pair[1];
        htmlParts.push(renderDual1UCfmRow(rack, left, right));
        return;
      }
    }
    htmlParts.push(renderDeviceCard(rack, dev));
  });

  return htmlParts.join('');
}

function renderRackView() {
  const host = document.getElementById('rack-svg-host');
  const rack = getActiveRackObj();
  if (!host || !rack) return;

  const rackMeta = {
    rack1: {
      header: 'RACK 1 • CORE NETWORK &amp; 100-PATCH BAY',
      badge: 'R1',
      footer: 'STREAMS-RACK-01 • U42–38 Active Net | U36–26 Passive Loom | U20 PDU'
    },
    rack2: {
      header: 'RACK 2 • ULTRIX, DOWNFLOW, SB 1–8 &amp; ENC',
      badge: 'R2',
      footer: 'STREAMS-RACK-02 • Power Down: Top→Bottom (PDU Last, Skip AI Media)'
    },
    rack3: {
      header: 'RACK 3 • 1U CASTER, 1U CFMs &amp; Q-SYS',
      badge: 'R3',
      footer: 'STREAMS-RACK-03 • SD Card + Loop "1" | Keep Mimo Panels Disconnected'
    }
  }[rack.id] || { header: rack.name, badge: 'R?', footer: '' };

  host.innerHTML = `
    ${renderMobileWiresTray(rack)}
    <div id="m-rack-wiring-stage" class="relative">
      <div class="m-rack-frame">
        <div class="flex items-stretch bg-[#0f141d] border-b border-[#263248] text-[10px] font-mono font-bold text-[#cbd5e1]">
          <div class="w-[24px] shrink-0 border-r border-[#263248] flex items-center justify-center text-[#64748b]">U</div>
          <div class="flex-1 min-w-0 px-2 py-1.5 flex items-center justify-between gap-2">
            <span class="truncate">${rackMeta.header}</span>
            <span class="text-[#94a3b8] shrink-0">${rackMeta.badge}</span>
          </div>
          <div class="w-[48px] shrink-0 border-l border-[#263248] bg-[#070a10] flex items-center justify-center text-[9px] tracking-wider text-[#64748b]" title="Panduit Vertical Cable Duct">
            DUCT
          </div>
        </div>
        <div class="flex items-stretch">
          <div class="flex-1 min-w-0">
            ${renderRackDevicesList(rack)}
          </div>
          <div id="m-panduit-duct" class="m-panduit-duct"></div>
        </div>
        <div class="px-3 py-1.5 bg-[#0f141d] border-t border-[#1e293b] text-center text-[10px] font-mono text-[#64748b]">
          ${rackMeta.footer}
        </div>
      </div>
      <svg id="mobile-cable-svg" class="absolute inset-0 w-full h-full pointer-events-none z-20" style="margin: 0; overflow: hidden;"></svg>
    </div>
  `;

  requestAnimationFrame(() => {
    drawMobileCableOverlay();
    const stageEl = document.getElementById('m-rack-wiring-stage');
    if (stageEl && typeof ResizeObserver !== 'undefined') {
      if (mobileWireResizeObserver) mobileWireResizeObserver.disconnect();
      mobileWireResizeObserver = new ResizeObserver(() => drawMobileCableOverlay());
      mobileWireResizeObserver.observe(stageEl);
    }
  });
}
