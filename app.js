// SPDX-License-Identifier: GPL-3.0-only

(function () {
  'use strict';

  const KNOWN_PROFILES = [
    { typeCode: 1206, width: 0, height: 0, kind: 'segment', color: 0, name: 'Continuum E2 HCS', page: 0 },
    { typeCode: 1207, width: 0, height: 0, kind: 'segment', color: 0, name: 'Continuum E2 HCN', page: 0 },
    { typeCode: 1217, width: 0, height: 0, kind: 'segment', color: 0, name: 'Continuum E5 HCS', page: 0 },
    { typeCode: 1219, width: 0, height: 0, kind: 'segment', color: 0, name: 'Continuum E5 HCN', page: 0 },
    { typeCode: 1240, width: 0, height: 0, kind: 'segment', color: 0, name: 'Continuum E4 HCS', page: 0 },
    { typeCode: 1241, width: 0, height: 0, kind: 'segment', color: 0, name: 'Continuum E4 HCN', page: 0 },
    { typeCode: 1242, width: 0, height: 0, kind: 'segment', color: 0, name: 'Continuum E4 HCN FZ', page: 0 },
    { typeCode: 1243, width: 0, height: 0, kind: 'segment', color: 0, name: 'Continuum E4 HCW', page: 0 },
    { typeCode: 1265, width: 0, height: 0, kind: 'segment', color: 0, name: 'Continuum E5 HCS', page: 0 },
    { typeCode: 1275, width: 320, height: 192, kind: 'graphic', color: 0, name: 'DM110', page: 0 },
    { typeCode: 1276, width: 320, height: 140, kind: 'graphic', color: 0, name: 'DM90', page: 0 },
    { typeCode: 1291, width: 0, height: 0, kind: 'segment', color: 0, name: 'FVL Promoline 3-16', page: 0 },
    { typeCode: 1300, width: 172, height: 72, kind: 'graphic', color: 0, name: 'DM3370', page: 0 },
    { typeCode: 1314, width: 400, height: 300, kind: 'graphic', color: 0, name: 'SmartTag HD110', page: 0 },
    { typeCode: 1315, width: 296, height: 128, kind: 'graphic', color: 0, name: 'SmartTag HD L', page: 0 },
    { typeCode: 1317, width: 152, height: 152, kind: 'graphic', color: 0, name: 'SmartTag HD S', page: 0 },
    { typeCode: 1318, width: 208, height: 112, kind: 'graphic', color: 0, name: 'SmartTag HD M', page: 0 },
    { typeCode: 1319, width: 800, height: 480, kind: 'graphic', color: 0, name: 'SmartTag HD200', page: 0 },
    { typeCode: 1322, width: 152, height: 152, kind: 'graphic', color: 0, name: 'SmartTag HD S', page: 0 },
    { typeCode: 1324, width: 208, height: 112, kind: 'graphic', color: 0, name: 'SmartTag HD M FZ', page: 0 },
    { typeCode: 1327, width: 208, height: 112, kind: 'graphic', color: 1, name: 'SmartTag HD M Red', page: 0 },
    { typeCode: 1328, width: 296, height: 128, kind: 'graphic', color: 1, name: 'SmartTag HD L Red', page: 0 },
    { typeCode: 1336, width: 400, height: 300, kind: 'graphic', color: 1, name: 'SmartTag HD110 Red', page: 0 },
    { typeCode: 1339, width: 152, height: 152, kind: 'graphic', color: 1, name: 'SmartTag HD S Red', page: 0 },
    { typeCode: 1340, width: 800, height: 480, kind: 'graphic', color: 1, name: 'SmartTag HD200 Red', page: 0 },
    { typeCode: 1344, width: 296, height: 128, kind: 'graphic', color: 2, name: 'SmartTag HD L Yellow', page: 0 },
    { typeCode: 1346, width: 800, height: 480, kind: 'graphic', color: 2, name: 'SmartTag HD200 Yellow', page: 0 },
    { typeCode: 1348, width: 264, height: 176, kind: 'graphic', color: 1, name: 'SmartTag HD T Red', page: 0 },
    { typeCode: 1349, width: 264, height: 176, kind: 'graphic', color: 2, name: 'SmartTag HD T Yellow', page: 0 },
    { typeCode: 1351, width: 648, height: 480, kind: 'graphic', color: 0, name: 'SmartTag HD150', page: 0 },
    { typeCode: 1353, width: 648, height: 480, kind: 'graphic', color: 1, name: 'SmartTag HD150 Red', page: 0 },
    { typeCode: 1354, width: 648, height: 480, kind: 'graphic', color: 1, name: 'SmartTag HD150 Red', page: 0 },
    { typeCode: 1370, width: 296, height: 128, kind: 'graphic', color: 1, name: 'SmartTag HD L Red', page: 0 },
    { typeCode: 1371, width: 648, height: 480, kind: 'graphic', color: 1, name: 'SmartTag HD150 Red', page: 0 },
    { typeCode: 1510, width: 0, height: 0, kind: 'segment', color: 0, name: 'SmartTag E5 M', page: 0 },
    { typeCode: 1626, width: 296, height: 152, kind: 'graphic', color: 3, name: 'SmartTag Color 2.6', page: 1 },
    { typeCode: 1627, width: 296, height: 128, kind: 'graphic', color: 1, name: 'SmartTag HD L Red', page: 0 },
    { typeCode: 1628, width: 296, height: 128, kind: 'graphic', color: 1, name: 'SmartTag HD L Red', page: 0 },
    { typeCode: 1639, width: 152, height: 152, kind: 'graphic', color: 1, name: 'SmartTag HD S Red', page: 0 },
  ];

  function getProfile(typeCode) {
    return KNOWN_PROFILES.find(p => p.typeCode === typeCode) || null;
  }

  function colorLabel(code) {
    switch (code) {
      case 1: return 'Red';
      case 2: return 'Yellow';
      case 3: return '4-Color';
      default: return 'Mono';
    }
  }

  const state = {
    token: '',
    status: 'idle',
    progress: 0,
    address: '',
    deviceName: 'TagTinker ADV',
    tags: [],
    activeTagId: null,
    activePluginId: 'github',
    zoom: 1,
    scannerActive: false,
    scannerReader: null,
    scannerFacing: 'environment',
    scannerTorch: false,
    scannerStream: null,
    scannedTag: null,
  };

  // Nordic UART Service UUIDs
  const NUS_SERVICE = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
  const NUS_RX      = '6e400002-b5a3-f393-e0a9-e50e24dcca9e';
  const NUS_TX      = '6e400003-b5a3-f393-e0a9-e50e24dcca9e';

  const Transport = {
    type: 'none',
    bleDevice: null,
    bleServer: null,
    bleRxChar: null,
    bleTxChar: null,
    serialPort: null,
    rxBuffer: '',
    serialReader: null,

    isConnected() {
      return this.type !== 'none';
    },

    async connectBle() {
      if (!navigator.bluetooth) {
        alert('Web Bluetooth requires Google Chrome, Edge, or Bluefy (iOS).');
        return false;
      }
      try {
        const device = await navigator.bluetooth.requestDevice({
          filters: [{ namePrefix: 'TagTinker' }],
          optionalServices: [NUS_SERVICE]
        });

        device.addEventListener('gattserverdisconnected', () => {
          this.type = 'none';
          updateConnectionStatus();
        });

        const server = await device.gatt.connect();
        const service = await server.getPrimaryService(NUS_SERVICE);
        this.bleRxChar = await service.getCharacteristic(NUS_RX);
        this.bleTxChar = await service.getCharacteristic(NUS_TX);

        await this.bleTxChar.startNotifications();
        this.bleTxChar.addEventListener('characteristicvaluechanged', (e) => {
          const chunk = new TextDecoder().decode(e.target.value);
          this.handleIncomingChunk(chunk);
        });

        this.bleDevice = device;
        this.bleServer = server;
        this.type = 'ble';
        state.deviceName = device.name || 'TagTinker ADV';
        updateConnectionStatus();

        await this.sendCommand({ cmd: 'getState' });
        return true;
      } catch (err) {
        if (err.name !== 'NotFoundError') {
          console.error(err);
          alert('BLE connect failed: ' + err.message);
        }
        return false;
      }
    },

    async connectSerial() {
      if (!navigator.serial) {
        alert('Web Serial requires Google Chrome or Edge on desktop.');
        return false;
      }
      try {
        const port = await navigator.serial.requestPort();
        await port.open({ baudRate: 115200 });

        this.serialPort = port;
        this.type = 'serial';
        updateConnectionStatus();

        this.startSerialReadLoop();
        await this.sendCommand({ cmd: 'getState' });
        return true;
      } catch (err) {
        if (err.name !== 'NotFoundError') {
          console.error(err);
          alert('Serial connect failed: ' + err.message);
        }
        return false;
      }
    },

    async startSerialReadLoop() {
      while (this.serialPort && this.serialPort.readable) {
        try {
          const reader = this.serialPort.readable.getReader();
          this.serialReader = reader;
          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            if (value) {
              const chunk = new TextDecoder().decode(value);
              this.handleIncomingChunk(chunk);
            }
          }
        } catch (err) {
          break;
        } finally {
          if (this.serialReader) {
            this.serialReader.releaseLock();
            this.serialReader = null;
          }
        }
      }
      this.type = 'none';
      updateConnectionStatus();
    },

    handleIncomingChunk(chunk) {
      this.rxBuffer += chunk;
      let newlinePos;
      while ((newlinePos = this.rxBuffer.indexOf('\n')) !== -1) {
        const line = this.rxBuffer.substring(0, newlinePos).trim();
        this.rxBuffer = this.rxBuffer.substring(newlinePos + 1);
        if (line) {
          this.handleIncomingLine(line);
        }
      }
    },

    handleIncomingLine(line) {
      try {
        const msg = JSON.parse(line);
        if (msg.event === 'state' && msg.data) {
          state.status = msg.data.status || 'idle';
          state.progress = msg.data.progress || 0;
          state.tags = msg.data.tags || [];
          if (msg.data.device) state.deviceName = msg.data.device;
          updateStatusIndicator();
          renderTagSelector();
          renderSavedTags();
          updateTxHud();
        } else if (msg.event === 'status' && msg.data) {
          state.status = msg.data.status || state.status;
          state.progress = msg.data.progress !== undefined ? msg.data.progress : state.progress;
          updateStatusIndicator();
          updateTxHud();
        } else if (msg.event === 'tagSaved' || msg.event === 'tagRenamed' || msg.event === 'tagRemoved') {
          this.sendCommand({ cmd: 'getState' });
        } else if (msg.event === 'error') {
          alert('Error: ' + (msg.message || 'Unknown'));
        }
      } catch (e) {
        // stream delimiter alignment or log line
      }
    },

    async sendCommand(cmdObj) {
      const line = JSON.stringify(cmdObj) + '\n';
      const bytes = new TextEncoder().encode(line);

      if (this.type === 'ble' && this.bleRxChar) {
        const maxChunk = 120;
        for (let i = 0; i < bytes.length; i += maxChunk) {
          const slice = bytes.subarray(i, Math.min(i + maxChunk, bytes.length));
          if (this.bleRxChar.writeValueWithoutResponse) {
            await this.bleRxChar.writeValueWithoutResponse(slice);
          } else {
            await this.bleRxChar.writeValue(slice);
          }
          if (bytes.length > maxChunk) {
            await new Promise(r => setTimeout(r, 10));
          }
        }
      } else if (this.type === 'serial' && this.serialPort && this.serialPort.writable) {
        const writer = this.serialPort.writable.getWriter();
        await writer.write(bytes);
        writer.releaseLock();
      }
    },

    async sendArtwork(tagId, page, rawBytes) {
      if (this.type === 'ble' || this.type === 'serial') {
        await this.sendCommand({
          cmd: 'startArt',
          id: tagId,
          page: parseInt(page, 10),
          len: rawBytes.length
        });
        await new Promise(r => setTimeout(r, 30));

        const chunkSize = 240;
        let chunkIdx = 0;
        for (let offset = 0; offset < rawBytes.length; offset += chunkSize) {
          const slice = rawBytes.subarray(offset, Math.min(offset + chunkSize, rawBytes.length));
          let binary = '';
          for (let i = 0; i < slice.length; i++) binary += String.fromCharCode(slice[i]);
          const b64 = btoa(binary);

          await this.sendCommand({
            cmd: 'artChunk',
            chunk: chunkIdx++,
            data: b64
          });
          await new Promise(r => setTimeout(r, 25));
        }

        await this.sendCommand({ cmd: 'finishArt' });
      } else {
        const url = `/api/artwork?id=${encodeURIComponent(tagId)}&page=${encodeURIComponent(page)}`;
        const res = await apiFetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/octet-stream' },
          body: rawBytes
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || 'Artwork transmission failed');
        }
      }
    }
  };

  function updateConnectionStatus() {
    const bleBtn = document.getElementById('btn-connect-ble');
    const usbBtn = document.getElementById('btn-connect-usb');
    const lbl = document.getElementById('status-label');
    const dot = document.getElementById('status-dot');
    const pill = document.getElementById('status-pill');

    if (Transport.type === 'ble') {
      bleBtn.style.background = '#ffffff';
      bleBtn.style.color = '#000000';
      bleBtn.textContent = 'BLE CONNECTED';
      usbBtn.style.background = '#000000';
      usbBtn.style.color = '#ffffff';
      lbl.textContent = 'BLE READY';
      dot.className = 'status-dot';
      pill.style.borderColor = 'var(--accent-green)';
    } else if (Transport.type === 'serial') {
      usbBtn.style.background = '#ffffff';
      usbBtn.style.color = '#000000';
      usbBtn.textContent = 'USB CONNECTED';
      bleBtn.style.background = '#000000';
      bleBtn.style.color = '#ffffff';
      lbl.textContent = 'USB READY';
      dot.className = 'status-dot';
      pill.style.borderColor = 'var(--accent-green)';
    } else if (Transport.type === 'http') {
      bleBtn.style.background = '#000000';
      bleBtn.style.color = '#ffffff';
      usbBtn.style.background = '#000000';
      usbBtn.style.color = '#ffffff';
      lbl.textContent = 'AP HTTP';
      dot.className = 'status-dot';
      pill.style.borderColor = 'var(--card-border)';
    } else {
      bleBtn.style.background = '#000000';
      bleBtn.style.color = '#ffffff';
      bleBtn.innerHTML = '<span style="color:#3b82f6;">●</span> BLE CONNECT';
      usbBtn.style.background = '#000000';
      usbBtn.style.color = '#ffffff';
      usbBtn.textContent = 'USB';
      lbl.textContent = 'OFFLINE';
      dot.className = 'status-dot error';
      pill.style.borderColor = 'var(--card-border)';
    }
  }

  async function apiFetch(endpoint, options = {}) {
    options.headers = options.headers || {};
    if (state.token) {
      options.headers['X-TagTinker'] = state.token;
    }
    const res = await fetch(endpoint, options);
    if (res.status === 403) {
      await refreshState();
      throw new Error('Session refreshed. Retry request.');
    }
    return res;
  }

  async function refreshState() {
    if (Transport.type === 'ble' || Transport.type === 'serial') {
      await Transport.sendCommand({ cmd: 'getState' });
      return;
    }
    try {
      const res = await fetch('/api/state');
      if (!res.ok) return;
      const data = await res.json();
      Transport.type = 'http';
      state.token = data.token || state.token;
      state.status = data.status || 'idle';
      state.progress = data.progress || 0;
      state.address = data.address || state.address;
      state.tags = data.tags || [];

      updateConnectionStatus();
      updateStatusIndicator();
      renderTagSelector();
      renderSavedTags();
      updateTxHud();
    } catch (e) {
      updateConnectionStatus();
    }
  }

  const Plugins = {
    _plugins: new Map(),
    register(plugin) {
      this._plugins.set(plugin.id, plugin);
    },
    get(id) {
      return this._plugins.get(id);
    },
    getAll() {
      return Array.from(this._plugins.values());
    }
  };

  Plugins.register({
    id: 'github',
    name: 'GitHub Stats',
    icon: '⚡',
    title: 'GITHUB DEVELOPER METRICS',
    subtitle: 'Public profile stats formatted for ESL',
    defaultData: {
      username: 'torvalds',
      name: 'Linus Torvalds',
      repos: 6,
      followers: 245000,
      stars: 189000,
      year: 2011,
      bio: '',
      avatarUrl: ''
    },
    renderForm(container, onChange) {
      container.innerHTML = `
        <div class="form-group">
          <label class="form-label" for="gh-input-user">GitHub Username</label>
          <div class="input-row">
            <input type="text" id="gh-input-user" class="input-text" placeholder="e.g. torvalds" value="${this._lastUser || 'torvalds'}">
            <button class="btn btn-secondary btn-sm" id="gh-btn-sample">SAMPLE</button>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Display Style</label>
          <select id="gh-select-style" class="input-select">
            <option value="card" selected>Vercel Metrics Card</option>
            <option value="badge">Minimal Dev Badge</option>
            <option value="compact">Compact Row</option>
          </select>
        </div>
        <div class="form-group">
          <label class="checkbox-label">
            <input type="checkbox" id="gh-opt-avatar" checked>
            <span>Dithered profile avatar</span>
          </label>
        </div>
      `;

      const inputUser = container.querySelector('#gh-input-user');
      const sampleBtn = container.querySelector('#gh-btn-sample');
      const selectStyle = container.querySelector('#gh-select-style');
      const optAvatar = container.querySelector('#gh-opt-avatar');

      inputUser.addEventListener('input', () => {
        this._lastUser = inputUser.value.trim();
      });
      inputUser.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') document.getElementById('btn-plugin-fetch').click();
      });
      sampleBtn.addEventListener('click', () => {
        const samples = ['torvalds', 'shadcn', 'antirez', 'leerob', 'octocat'];
        const random = samples[Math.floor(Math.random() * samples.length)];
        inputUser.value = random;
        this._lastUser = random;
        document.getElementById('btn-plugin-fetch').click();
      });
      selectStyle.addEventListener('change', onChange);
      optAvatar.addEventListener('change', onChange);
    },
    async fetch() {
      const input = document.getElementById('gh-input-user');
      const username = (input ? input.value.trim() : '') || 'torvalds';
      this._lastUser = username;

      const userRes = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`);
      if (!userRes.ok) {
        throw new Error(`GitHub user "${username}" not found (${userRes.status})`);
      }
      const user = await userRes.json();

      let stars = 0;
      try {
        const reposRes = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`);
        if (reposRes.ok) {
          const repos = await reposRes.json();
          if (Array.isArray(repos)) {
            stars = repos.reduce((acc, r) => acc + (r.stargazers_count || 0), 0);
          }
        }
      } catch (err) {
        console.warn('Stars query skipped:', err);
      }

      let avatarImg = null;
      if (user.avatar_url) {
        try {
          avatarImg = await loadImage(user.avatar_url);
        } catch (e) {
          console.warn('Avatar image skipped:', e);
        }
      }

      return {
        username: user.login || username,
        name: user.name || user.login || username,
        repos: user.public_repos || 0,
        followers: user.followers || 0,
        following: user.following || 0,
        stars: stars,
        year: user.created_at ? new Date(user.created_at).getFullYear() : 2024,
        bio: user.bio || '',
        avatarImg: avatarImg
      };
    },
    draw(ctx, width, height, data, opts) {
      data = data || this.defaultData;
      const invert = opts.invert;
      const palette = opts.palette;
      const styleSelect = document.getElementById('gh-select-style');
      const style = styleSelect ? styleSelect.value : 'card';
      const showAvatar = document.getElementById('gh-opt-avatar') ? document.getElementById('gh-opt-avatar').checked : true;

      const bg = invert ? '#000000' : '#ffffff';
      const fg = invert ? '#ffffff' : '#000000';
      let accent = fg;
      if (palette === 'red' || (palette === 'auto' && opts.tagColor === 1)) accent = '#ff0000';
      else if (palette === 'yellow' || (palette === 'auto' && opts.tagColor === 2)) accent = '#ffd700';
      else if (opts.tagColor === 3) accent = '#ff0000';

      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = fg;
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, width - 2, height - 2);

      if (style === 'badge') {
        ctx.fillStyle = fg;
        ctx.fillRect(4, 4, width - 8, 26);
        ctx.fillStyle = bg;
        ctx.font = 'bold 13px -apple-system, monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(`GITHUB: @${data.username.toUpperCase()}`, 10, 17);

        ctx.textAlign = 'right';
        ctx.font = 'bold 11px -apple-system, monospace';
        ctx.fillText(`EST. ${data.year}`, width - 12, 17);

        const statY = 40;
        const colW = (width - 16) / 3;

        drawStatBox(ctx, 8, statY, colW, height - statY - 8, 'REPOS', data.repos, fg, accent, bg);
        drawStatBox(ctx, 8 + colW, statY, colW, height - statY - 8, 'STARS', formatNumber(data.stars), fg, accent, bg);
        drawStatBox(ctx, 8 + colW * 2, statY, colW, height - statY - 8, 'FOLLOWERS', formatNumber(data.followers), fg, accent, bg);
      } else if (style === 'compact') {
        ctx.fillStyle = fg;
        ctx.font = 'bold 15px -apple-system, sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(data.name || data.username, 8, 8);

        ctx.font = '11px -apple-system, monospace';
        ctx.fillStyle = accent;
        ctx.fillText(`@${data.username} • Joined ${data.year}`, 8, 26);

        ctx.strokeStyle = fg;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(8, 42);
        ctx.lineTo(width - 8, 42);
        ctx.stroke();

        const statW = (width - 16) / 3;
        const stats = [
          { label: 'REPOS', val: data.repos },
          { label: 'STARS', val: formatNumber(data.stars) },
          { label: 'FOLLOWERS', val: formatNumber(data.followers) }
        ];

        stats.forEach((s, idx) => {
          const sx = 8 + idx * statW;
          ctx.fillStyle = fg;
          ctx.font = '10px -apple-system, monospace';
          ctx.textAlign = 'center';
          ctx.fillText(s.label, sx + statW / 2, 52);

          ctx.fillStyle = accent;
          ctx.font = 'bold 22px -apple-system, sans-serif';
          ctx.fillText(String(s.val), sx + statW / 2, 70);
        });

        ctx.fillStyle = fg;
        ctx.font = '9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('TAGTINKER ADV', width / 2, height - 12);
      } else {
        const pad = Math.max(6, Math.floor(height * 0.05));
        const avatarSize = Math.min(height - pad * 2 - 24, Math.floor(width * 0.28));
        const hasAvatar = showAvatar && data.avatarImg && avatarSize > 32;

        let leftOffset = pad + 4;
        if (hasAvatar) {
          drawDitheredImage(ctx, data.avatarImg, leftOffset, pad + 4, avatarSize, avatarSize, invert);
          ctx.strokeStyle = fg;
          ctx.lineWidth = 1;
          ctx.strokeRect(leftOffset - 1, pad + 3, avatarSize + 2, avatarSize + 2);
          leftOffset += avatarSize + 10;
        }

        const contentWidth = width - leftOffset - pad;
        ctx.fillStyle = fg;
        ctx.font = `bold ${Math.max(13, Math.floor(height * 0.11))}px -apple-system, sans-serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        const displayName = data.name.length > 18 ? data.name.substring(0, 16) + '…' : data.name;
        ctx.fillText(displayName, leftOffset, pad + 2);

        ctx.font = `${Math.max(10, Math.floor(height * 0.08))}px -apple-system, monospace`;
        ctx.fillStyle = accent;
        ctx.fillText(`@${data.username}`, leftOffset, pad + Math.floor(height * 0.13));

        const sepY = pad + Math.floor(height * 0.24);
        ctx.strokeStyle = fg;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(leftOffset, sepY);
        ctx.lineTo(width - pad - 4, sepY);
        ctx.stroke();

        const statBoxTop = sepY + 4;
        const statBoxHeight = height - statBoxTop - pad - 18;
        const colW = Math.floor(contentWidth / 3);

        drawCompactStat(ctx, leftOffset, statBoxTop, colW, statBoxHeight, 'REPOS', data.repos, fg, accent);
        drawCompactStat(ctx, leftOffset + colW, statBoxTop, colW, statBoxHeight, 'STARS', formatNumber(data.stars), fg, accent);
        drawCompactStat(ctx, leftOffset + colW * 2, statBoxTop, colW, statBoxHeight, 'FOLLOWERS', formatNumber(data.followers), fg, accent);

        ctx.fillStyle = fg;
        ctx.font = '9px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`JOINED ${data.year}`, pad + 4, height - pad);

        ctx.textAlign = 'right';
        ctx.fillText(`TAGTINKER ADV`, width - pad - 4, height - pad);
      }
    }
  });

  Plugins.register({
    id: 'crypto',
    name: 'Crypto Ticker',
    icon: '📈',
    title: 'CRYPTO MARKET TICKER',
    subtitle: 'Price & 24h change from CoinGecko',
    defaultData: {
      btc: 89450,
      btc_24h: 3.42,
      eth: 3280,
      eth_24h: -1.25,
      sol: 184,
      sol_24h: 5.10,
      updated: 'Live'
    },
    renderForm(container, onChange) {
      container.innerHTML = `
        <div class="form-group">
          <label class="form-label">Asset Pairs</label>
          <select id="crypto-select-coins" class="input-select">
            <option value="btc,eth,sol" selected>BTC / ETH / SOL</option>
            <option value="btc">Bitcoin Focus</option>
            <option value="eth">Ethereum Focus</option>
          </select>
        </div>
      `;
      container.querySelector('#crypto-select-coins').addEventListener('change', onChange);
    },
    async fetch() {
      const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana&vs_currencies=usd&include_24hr_change=true');
      if (!res.ok) throw new Error('CoinGecko API rate limit');
      const data = await res.json();
      return {
        btc: Math.round(data.bitcoin?.usd || 0),
        btc_24h: data.bitcoin?.usd_24h_change || 0,
        eth: Math.round(data.ethereum?.usd || 0),
        eth_24h: data.ethereum?.usd_24h_change || 0,
        sol: Math.round(data.solana?.usd || 0),
        sol_24h: data.solana?.usd_24h_change || 0,
        updated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
    },
    draw(ctx, width, height, data, opts) {
      data = data || this.defaultData;
      const invert = opts.invert;
      const bg = invert ? '#000000' : '#ffffff';
      const fg = invert ? '#ffffff' : '#000000';
      const red = '#ff0000';

      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = fg;
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, width - 2, height - 2);

      ctx.fillStyle = fg;
      ctx.fillRect(4, 4, width - 8, 24);
      ctx.fillStyle = bg;
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('MARKET WATCH', 10, 16);
      ctx.textAlign = 'right';
      ctx.fillText(`UPD: ${data.updated || 'LIVE'}`, width - 10, 16);

      const items = [
        { sym: 'BTC', price: `$${data.btc.toLocaleString()}`, chg: data.btc_24h },
        { sym: 'ETH', price: `$${data.eth.toLocaleString()}`, chg: data.eth_24h },
        { sym: 'SOL', price: `$${data.sol.toLocaleString()}`, chg: data.sol_24h },
      ];

      const rowH = (height - 36) / 3;
      items.forEach((item, idx) => {
        const y = 32 + idx * rowH;
        ctx.fillStyle = fg;
        ctx.font = 'bold 14px -apple-system, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(item.sym, 12, y + rowH * 0.6);

        ctx.font = 'bold 16px -apple-system, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(item.price, width * 0.48, y + rowH * 0.6);

        ctx.textAlign = 'right';
        ctx.font = 'bold 12px monospace';
        const sign = item.chg >= 0 ? '+' : '';
        const chgStr = `${sign}${item.chg.toFixed(1)}%`;
        ctx.fillStyle = item.chg < 0 ? red : fg;
        ctx.fillText(chgStr, width - 12, y + rowH * 0.6);

        if (idx < 2) {
          ctx.strokeStyle = fg;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(8, y + rowH);
          ctx.lineTo(width - 8, y + rowH);
          ctx.stroke();
        }
      });
    }
  });

  Plugins.register({
    id: 'clock',
    name: 'Clock & Notice',
    icon: '⏱️',
    title: 'MINIMAL CLOCK & NOTICE',
    subtitle: 'Desk clock with room status sign',
    defaultData: {},
    renderForm(container, onChange) {
      container.innerHTML = `
        <div class="form-group">
          <label class="form-label" for="clock-input-msg">Custom Notice</label>
          <input type="text" id="clock-input-msg" class="input-text" maxlength="32" placeholder="e.g. IN A MEETING" value="DO NOT DISTURB">
        </div>
      `;
      container.querySelector('#clock-input-msg').addEventListener('input', onChange);
    },
    async fetch() {
      return {};
    },
    draw(ctx, width, height, data, opts) {
      const invert = opts.invert;
      const bg = invert ? '#000000' : '#ffffff';
      const fg = invert ? '#ffffff' : '#000000';
      const msgInput = document.getElementById('clock-input-msg');
      const msg = (msgInput ? msgInput.value.trim() : '') || 'IN A MEETING';

      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = fg;
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, width - 2, height - 2);

      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
      const dateStr = now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase();

      ctx.fillStyle = fg;
      ctx.font = `bold ${Math.floor(height * 0.38)}px -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(timeStr, width / 2, height * 0.32);

      ctx.font = 'bold 12px monospace';
      ctx.fillText(dateStr, width / 2, height * 0.58);

      ctx.fillStyle = fg;
      ctx.fillRect(4, height - 34, width - 8, 28);
      ctx.fillStyle = bg;
      ctx.font = 'bold 12px -apple-system, sans-serif';
      ctx.fillText(msg.toUpperCase(), width / 2, height - 20);
    }
  });

  function drawStatBox(ctx, x, y, w, h, label, val, fg, accent, bg) {
    ctx.strokeStyle = fg;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);

    ctx.fillStyle = fg;
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, y + 16);

    ctx.fillStyle = accent;
    ctx.font = 'bold 20px -apple-system, sans-serif';
    ctx.fillText(String(val), x + w / 2, y + h * 0.65);
  }

  function drawCompactStat(ctx, x, y, w, h, label, val, fg, accent) {
    ctx.fillStyle = fg;
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, y + 10);

    ctx.fillStyle = accent;
    ctx.font = 'bold 22px -apple-system, sans-serif';
    ctx.fillText(String(val), x + w / 2, y + 32);
  }

  function formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
    return String(num);
  }

  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = (e) => reject(e);
      img.src = url;
    });
  }

  // 1-bit Floyd-Steinberg error diffusion
  function drawDitheredImage(ctx, img, dx, dy, dw, dh, invert) {
    const offCanvas = document.createElement('canvas');
    offCanvas.width = dw;
    offCanvas.height = dh;
    const offCtx = offCanvas.getContext('2d');
    offCtx.drawImage(img, 0, 0, dw, dh);
    const imgData = offCtx.getImageData(0, 0, dw, dh);
    const d = imgData.data;

    const gray = new Float32Array(dw * dh);
    for (let i = 0; i < dw * dh; i++) {
      gray[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
    }

    for (let y = 0; y < dh; y++) {
      for (let x = 0; x < dw; x++) {
        const idx = y * dw + x;
        const oldVal = gray[idx];
        const newVal = oldVal < 128 ? 0 : 255;
        gray[idx] = newVal;
        const err = oldVal - newVal;

        if (x + 1 < dw) gray[idx + 1] += err * (7 / 16);
        if (x - 1 >= 0 && y + 1 < dh) gray[idx + dw - 1] += err * (3 / 16);
        if (y + 1 < dh) gray[idx + dw] += err * (5 / 16);
        if (x + 1 < dw && y + 1 < dh) gray[idx + dw + 1] += err * (1 / 16);
      }
    }

    for (let i = 0; i < dw * dh; i++) {
      let v = gray[i] < 128 ? 0 : 255;
      if (invert) v = 255 - v;
      d[i * 4] = v;
      d[i * 4 + 1] = v;
      d[i * 4 + 2] = v;
      d[i * 4 + 3] = 255;
    }

    offCtx.putImageData(imgData, 0, 0);
    ctx.drawImage(offCanvas, dx, dy);
  }

  // Prepares bitstream for PRECIR wire transport
  function exportEslBitstream(canvas, profile) {
    const wireWidth = profile.width;
    const wireHeight = profile.height;
    const isMono = profile.color === 0;
    const isFourColor = profile.color === 3;
    const hasColorPlane = !isMono;

    const dispW = canvas.width;
    const dispH = canvas.height;
    const ctx = canvas.getContext('2d');
    const imgData = ctx.getImageData(0, 0, dispW, dispH);
    const data = imgData.data;

    const totalPixels = wireWidth * wireHeight;
    const totalBits = totalPixels * (hasColorPlane ? 2 : 1);
    const totalBytes = Math.ceil(totalBits / 8);
    const out = new Uint8Array(totalBytes);

    let bitPos = 0;
    function appendBit(val) {
      if (val) {
        out[bitPos >> 3] |= (0x80 >> (bitPos & 7));
      }
      bitPos++;
    }

    for (let y = 0; y < wireHeight; y++) {
      for (let x = 0; x < wireWidth; x++) {
        const sx = profile.rotate ? y : x;
        const sy = profile.rotate ? (wireWidth - 1 - x) : y;
        const pxIdx = (sy * dispW + sx) * 4;
        const r = data[pxIdx];
        const g = data[pxIdx + 1];
        const b = data[pxIdx + 2];

        const pixelColor = classifyPixel(r, g, b, profile.color);
        let firstPlane = (pixelColor !== 0);
        if (isFourColor) {
          firstPlane = (pixelColor === 1 || pixelColor === 2);
        }
        appendBit(firstPlane);
      }
    }

    if (hasColorPlane) {
      for (let y = 0; y < wireHeight; y++) {
        for (let x = 0; x < wireWidth; x++) {
          const sx = profile.rotate ? y : x;
          const sy = profile.rotate ? (wireWidth - 1 - x) : y;
          const pxIdx = (sy * dispW + sx) * 4;
          const r = data[pxIdx];
          const g = data[pxIdx + 1];
          const b = data[pxIdx + 2];

          const pixelColor = classifyPixel(r, g, b, profile.color);
          const secondPlane = isFourColor ? (pixelColor < 2) : (pixelColor !== 2);
          appendBit(secondPlane);
        }
      }
    }

    return out;
  }

  function classifyPixel(r, g, b, colorMode) {
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    if (colorMode === 0) {
      return lum > 128 ? 1 : 0;
    }
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const sat = max === 0 ? 0 : (max - min) / max;

    if (sat > 0.4) {
      if (r > 150 && g < 100 && b < 100) return 2;
      if (r > 150 && g > 130 && b < 80) return colorMode === 3 ? 3 : 2;
    }
    return lum > 128 ? 1 : 0;
  }

  // Pricer Code 128 validation and logical PLID derivation
  function parseBarcode(barcode) {
    if (!barcode || barcode.length !== 17) {
      return { ok: false, error: 'Barcode must be 17 characters.' };
    }
    if (barcode[1] !== '4') {
      return { ok: false, error: 'Invalid Pricer marker (index 1 must be 4).' };
    }
    for (let i = 1; i < 17; i++) {
      if (barcode[i] < '0' || barcode[i] > '9') {
        return { ok: false, error: 'Barcode characters 2-17 must be numeric.' };
      }
    }
    let sum = 0;
    for (let i = 0; i < 16; i++) sum += barcode.charCodeAt(i);
    if ((sum % 10) !== parseInt(barcode[16], 10)) {
      return { ok: false, error: 'Barcode checksum mismatch.' };
    }

    const mfg = parseInt(barcode.substring(2, 7), 10);
    const serial = parseInt(barcode.substring(7, 12), 10);
    const typeCode = parseInt(barcode.substring(12, 16), 10);

    const plidVal = ((mfg << 16) | serial) >>> 0;
    const wirePlid = [
      plidVal & 0xff,
      (plidVal >> 8) & 0xff,
      (plidVal >> 16) & 0xff,
      (plidVal >> 24) & 0xff
    ];
    const hexPlid = wirePlid.slice().reverse().map(b => b.toString(16).padStart(2, '0').toUpperCase()).join('');
    const profile = getProfile(typeCode);

    return {
      ok: true,
      barcode: barcode,
      plid: hexPlid,
      typeCode: typeCode,
      wirePlid: wirePlid,
      profile: profile
    };
  }

  function updateStatusIndicator() {
    const dot = document.getElementById('status-dot');
    const lbl = document.getElementById('status-label');
    const pill = document.getElementById('status-pill');

    if (state.status === 'sending') {
      dot.className = 'status-dot busy';
      lbl.textContent = `SENDING ${state.progress}%`;
      pill.style.borderColor = 'var(--accent-amber)';
    } else if (state.status === 'error') {
      dot.className = 'status-dot error';
      lbl.textContent = 'TX ERROR';
      pill.style.borderColor = 'var(--accent-red)';
    } else if (Transport.isConnected()) {
      dot.className = 'status-dot';
      lbl.textContent = Transport.type.toUpperCase() + ' READY';
      pill.style.borderColor = 'var(--card-border)';
    } else {
      dot.className = 'status-dot error';
      lbl.textContent = 'OFFLINE';
      pill.style.borderColor = 'var(--card-border)';
    }
  }

  function updateTxHud() {
    const hud = document.getElementById('transmit-hud');
    const statusText = document.getElementById('hud-status');
    const percentText = document.getElementById('hud-percent');
    const fill = document.getElementById('hud-progress-fill');
    const sendBtn = document.getElementById('btn-send-esl');

    if (state.status === 'sending') {
      hud.classList.add('active');
      statusText.textContent = 'TRANSMITTING OVER INFRARED...';
      percentText.textContent = `${state.progress}%`;
      fill.style.width = `${state.progress}%`;
      sendBtn.disabled = true;
      sendBtn.textContent = `SENDING (${state.progress}%)…`;
    } else {
      if (hud.classList.contains('active') && state.status === 'sent') {
        statusText.textContent = 'TRANSMISSION COMPLETE!';
        percentText.textContent = '100%';
        fill.style.width = '100%';
        setTimeout(() => {
          hud.classList.remove('active');
          sendBtn.disabled = false;
          sendBtn.textContent = 'TRANSMIT TO ESL OVER INFRARED →';
        }, 3000);
      } else {
        hud.classList.remove('active');
        sendBtn.disabled = false;
        sendBtn.textContent = 'TRANSMIT TO ESL OVER INFRARED →';
      }
    }
  }

  function getActiveTag() {
    if (!state.tags.length) return null;
    return state.tags.find(t => t.id === state.activeTagId) || state.tags[0];
  }

  function renderTagSelector() {
    const select = document.getElementById('header-target-select');
    const bannerName = document.getElementById('studio-tag-name');
    const bannerSpecs = document.getElementById('studio-tag-specs');
    const tabCount = document.getElementById('tab-tag-count');

    tabCount.textContent = String(state.tags.length);
    select.innerHTML = '';

    if (!state.tags.length) {
      select.innerHTML = '<option value="">(No tags saved)</option>';
      bannerName.textContent = 'No Tag Selected';
      bannerSpecs.textContent = 'Scan or select a tag';
      return;
    }

    state.tags.forEach(tag => {
      const opt = document.createElement('option');
      opt.value = tag.id;
      opt.textContent = `${tag.name || 'Unnamed'} [${tag.id}]`;
      if (tag.id === state.activeTagId) opt.selected = true;
      select.appendChild(opt);
    });

    const active = getActiveTag();
    if (active) {
      state.activeTagId = active.id;
      bannerName.textContent = active.name || `Tag ${active.id}`;
      bannerSpecs.textContent = `${active.model} • ${active.width}×${active.height} • ${colorLabel(active.color)} • Page ${active.page}`;

      document.getElementById('spec-dim').textContent = `${active.width} × ${active.height}`;
      document.getElementById('spec-pal').textContent = colorLabel(active.color);
      document.getElementById('spec-proto').textContent = (active.width >= 200) ? 'PP16' : 'PP4';

      updateCanvasDimensions(active);
    }
  }

  function renderSavedTags() {
    const grid = document.getElementById('saved-tags-grid');
    grid.innerHTML = '';

    if (!state.tags.length) {
      grid.innerHTML = `
        <div style="grid-column: 1/-1; padding: 40px; text-align: center; color: var(--text-muted); border: 1px dashed var(--card-border); border-radius: var(--border-radius);">
          No ESL tags saved on Cardputer.<br><br>
          <button class="btn btn-primary btn-sm" id="btn-goto-scanner">OPEN CAMERA SCANNER</button>
        </div>
      `;
      const btn = document.getElementById('btn-goto-scanner');
      if (btn) btn.addEventListener('click', () => switchTab('view-scanner'));
      return;
    }

    state.tags.forEach(tag => {
      const card = document.createElement('div');
      card.className = `tag-card ${tag.id === state.activeTagId ? 'active-target' : ''}`;
      card.innerHTML = `
        <div class="tag-card-head">
          <input type="text" class="tag-name-input" value="${escapeHtml(tag.name || 'Tag ' + tag.id)}" maxlength="24" data-tag-id="${tag.id}">
          <span class="status-pill">${colorLabel(tag.color)}</span>
        </div>
        <div class="tag-meta-list">
          <div>MODEL: <b>${escapeHtml(tag.model)}</b></div>
          <div>PLID: <b>${tag.id}</b></div>
          <div>BARCODE: <span>${escapeHtml(tag.barcode)}</span></div>
          <div>DIMENSIONS: <span>${tag.width} × ${tag.height}</span></div>
          <div>PAGE: <span>${tag.page}</span></div>
        </div>
        <div class="tag-actions">
          <button class="btn btn-primary btn-sm btn-select-tag" data-id="${tag.id}">SELECT</button>
          <button class="btn btn-secondary btn-sm btn-blink-tag" data-id="${tag.id}">BLINK</button>
          <button class="btn btn-danger btn-sm btn-remove-tag" data-id="${tag.id}">REMOVE</button>
        </div>
      `;

      const nameInput = card.querySelector('.tag-name-input');
      nameInput.addEventListener('change', async () => {
        const newName = nameInput.value.trim();
        try {
          if (Transport.isConnected() && Transport.type !== 'http') {
            await Transport.sendCommand({ cmd: 'renameTag', id: tag.id, name: newName });
          } else {
            const body = new URLSearchParams({ id: tag.id, name: newName });
            await apiFetch('/api/tags', { method: 'POST', body });
            tag.name = newName;
            renderTagSelector();
          }
        } catch (e) {
          alert('Rename failed: ' + e.message);
        }
      });

      card.querySelector('.btn-select-tag').addEventListener('click', () => {
        state.activeTagId = tag.id;
        renderTagSelector();
        renderSavedTags();
        switchTab('view-studio');
      });

      card.querySelector('.btn-blink-tag').addEventListener('click', async () => {
        try {
          if (Transport.isConnected() && Transport.type !== 'http') {
            await Transport.sendCommand({ cmd: 'blink', id: tag.id });
          } else {
            const body = new URLSearchParams({ id: tag.id });
            await apiFetch('/api/blink', { method: 'POST', body });
          }
        } catch (e) {
          alert('Blink command failed: ' + e.message);
        }
      });

      card.querySelector('.btn-remove-tag').addEventListener('click', async () => {
        if (!confirm(`Remove tag "${tag.name || tag.id}"?`)) return;
        try {
          if (Transport.isConnected() && Transport.type !== 'http') {
            await Transport.sendCommand({ cmd: 'removeTag', id: tag.id });
          } else {
            const body = new URLSearchParams({ id: tag.id });
            await apiFetch('/api/remove', { method: 'POST', body });
            await refreshState();
          }
        } catch (e) {
          alert('Remove failed: ' + e.message);
        }
      });

      grid.appendChild(card);
    });
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, m => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[m]);
  }

  function updateCanvasDimensions(tag) {
    const canvas = document.getElementById('esl-canvas');
    if (!tag) {
      canvas.width = 296;
      canvas.height = 152;
      triggerPluginDraw();
      return;
    }
    const w = tag.rotate ? tag.height : tag.width;
    const h = tag.rotate ? tag.width : tag.height;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    triggerPluginDraw();
  }

  function triggerPluginDraw() {
    const canvas = document.getElementById('esl-canvas');
    const ctx = canvas.getContext('2d');
    const plugin = Plugins.get(state.activePluginId) || Plugins.get('github');
    const active = getActiveTag();

    const invert = document.getElementById('opt-invert').checked;
    const palette = document.getElementById('select-color-accent').value;

    const opts = {
      invert: invert,
      palette: palette,
      tagColor: active ? active.color : 0,
      dither: document.getElementById('opt-dither').checked
    };

    plugin.draw(ctx, canvas.width, canvas.height, plugin._lastData, opts);

    if (active) {
      const isMono = active.color === 0;
      const bits = active.width * active.height * (isMono ? 1 : 2);
      const bytes = Math.ceil(bits / 8);
      document.getElementById('spec-size').textContent = `${bytes.toLocaleString()} B`;
    }
  }

  function switchTab(viewId) {
    document.querySelectorAll('.view-panel').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));

    const panel = document.getElementById(viewId);
    if (panel) panel.classList.add('active');

    const tabBtn = document.querySelector(`.tab-btn[data-view="${viewId}"]`);
    if (tabBtn) tabBtn.classList.add('active');

    if (viewId === 'view-scanner') {
      startCamera();
    } else {
      stopCamera();
    }
  }

  async function startCamera() {
    if (state.scannerActive) return;
    const video = document.getElementById('scanner-video');
    const btn = document.getElementById('btn-toggle-cam');
    const httpsWarn = document.getElementById('https-camera-warning');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (httpsWarn) httpsWarn.style.display = 'block';
      alert('Camera access requires HTTPS context.');
      return;
    }

    try {
      if (typeof ZXing === 'undefined') {
        throw new Error('ZXing scanner not loaded');
      }

      state.scannerReader = new ZXing.BrowserMultiFormatReader();
      const constraints = {
        video: {
          facingMode: state.scannerFacing,
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      state.scannerStream = stream;
      video.srcObject = stream;
      await video.play();

      state.scannerActive = true;
      btn.textContent = 'STOP CAMERA';

      state.scannerReader.decodeFromVideoElement(video, (result, err) => {
        if (result && result.text) {
          onBarcodeDetected(result.text);
        }
      });
    } catch (err) {
      btn.textContent = 'START CAMERA';
      state.scannerActive = false;
    }
  }

  function stopCamera() {
    if (!state.scannerActive) return;
    const video = document.getElementById('scanner-video');
    const btn = document.getElementById('btn-toggle-cam');

    if (state.scannerReader) {
      state.scannerReader.reset();
      state.scannerReader = null;
    }
    if (state.scannerStream) {
      state.scannerStream.getTracks().forEach(t => t.stop());
      state.scannerStream = null;
    }
    video.srcObject = null;
    state.scannerActive = false;
    btn.textContent = 'START CAMERA';
  }

  function onBarcodeDetected(code) {
    try {
      if (navigator.vibrate) navigator.vibrate(80);
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, audioCtx.currentTime);
      osc.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.08);
    } catch (e) {}

    handleScannedBarcode(code);
  }

  function handleScannedBarcode(code) {
    code = code.trim();
    const result = parseBarcode(code);
    const resultCard = document.getElementById('scan-result-card');
    const emptyPrompt = document.getElementById('scan-empty-prompt');
    const statusBadge = document.getElementById('scan-status-badge');
    const overrideBox = document.getElementById('unknown-override-box');

    if (!result.ok) {
      statusBadge.textContent = 'INVALID CODE';
      statusBadge.style.color = 'var(--accent-red)';
      alert(`Invalid Barcode: ${result.error}`);
      return;
    }

    state.scannedTag = result;
    statusBadge.textContent = 'TAG DETECTED';
    statusBadge.style.color = 'var(--accent-green)';
    emptyPrompt.style.display = 'none';
    resultCard.style.display = 'block';

    document.getElementById('res-barcode').textContent = result.barcode;
    document.getElementById('res-plid').textContent = result.plid;
    document.getElementById('res-type').textContent = String(result.typeCode);

    if (result.profile) {
      overrideBox.style.display = 'none';
      document.getElementById('res-model').textContent = result.profile.name;
      document.getElementById('res-dim').textContent = `${result.profile.width} × ${result.profile.height}`;
      document.getElementById('res-color').textContent = colorLabel(result.profile.color);
      document.getElementById('res-mode').textContent = result.profile.width >= 200 ? 'PP16' : 'PP4';
      document.getElementById('input-save-name').value = result.profile.name;
    } else {
      overrideBox.style.display = 'block';
      document.getElementById('res-model').textContent = 'Custom';
      document.getElementById('res-dim').textContent = 'Custom';
      document.getElementById('res-color').textContent = 'Custom';
      document.getElementById('res-mode').textContent = 'PP16 / PP4';
      document.getElementById('input-save-name').value = `Tag ${result.plid}`;
    }
  }

  async function saveScannedTagToCardputer() {
    if (!state.scannedTag) return;
    const nameInput = document.getElementById('input-save-name');
    const name = (nameInput ? nameInput.value.trim() : '') || 'ESL Tag';

    try {
      if (Transport.isConnected() && Transport.type !== 'http') {
        const cmd = {
          cmd: 'saveTag',
          barcode: state.scannedTag.barcode,
          name: name
        };
        if (!state.scannedTag.profile) {
          cmd.width = parseInt(document.getElementById('input-custom-w').value || '296', 10);
          cmd.height = parseInt(document.getElementById('input-custom-h').value || '152', 10);
          cmd.color = parseInt(document.getElementById('select-custom-c').value || '3', 10);
        }
        await Transport.sendCommand(cmd);
        switchTab('view-tags');
      } else {
        const params = new URLSearchParams();
        params.append('barcode', state.scannedTag.barcode);
        params.append('name', name);
        if (!state.scannedTag.profile) {
          params.append('width', document.getElementById('input-custom-w').value || '296');
          params.append('height', document.getElementById('input-custom-h').value || '152');
          params.append('color', document.getElementById('select-custom-c').value || '3');
        }
        const res = await apiFetch('/api/tags', { method: 'POST', body: params });
        if (!res.ok) throw new Error('Failed to save tag via HTTP');
        await refreshState();
        switchTab('view-tags');
      }
    } catch (e) {
      alert('Save failed: ' + e.message);
    }
  }

  async function transmitCurrentArtwork() {
    const active = getActiveTag();
    if (!active) {
      alert('Select an ESL tag first.');
      return;
    }
    const canvas = document.getElementById('esl-canvas');
    const pageSelect = document.getElementById('select-target-page');
    const page = pageSelect ? pageSelect.value : '1';

    const bitstream = exportEslBitstream(canvas, active);

    try {
      state.status = 'sending';
      state.progress = 0;
      updateStatusIndicator();
      updateTxHud();

      await Transport.sendArtwork(active.id, page, bitstream);
    } catch (err) {
      state.status = 'error';
      updateStatusIndicator();
      updateTxHud();
      alert('Transfer failed: ' + err.message);
    }
  }

  function initPlugins() {
    const bar = document.getElementById('plugin-selector-bar');
    bar.innerHTML = '';

    Plugins.getAll().forEach(plugin => {
      const pill = document.createElement('button');
      pill.className = `plugin-pill ${plugin.id === state.activePluginId ? 'active' : ''}`;
      pill.innerHTML = `<span>${plugin.icon}</span> <span>${plugin.name}</span>`;
      pill.addEventListener('click', () => {
        state.activePluginId = plugin.id;
        document.querySelectorAll('.plugin-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        loadPlugin(plugin);
      });
      bar.appendChild(pill);
    });

    const defaultPlugin = Plugins.get(state.activePluginId) || Plugins.get('github');
    loadPlugin(defaultPlugin);
  }

  function loadPlugin(plugin) {
    document.getElementById('plugin-title').textContent = plugin.title || plugin.name.toUpperCase();
    document.getElementById('plugin-subtitle').textContent = plugin.subtitle || '';

    const container = document.getElementById('plugin-form-container');
    plugin.renderForm(container, () => {
      triggerPluginDraw();
    });

    triggerPluginDraw();
  }

  function setupEvents() {
    document.getElementById('btn-connect-ble').addEventListener('click', () => Transport.connectBle());
    document.getElementById('btn-connect-usb').addEventListener('click', () => Transport.connectSerial());

    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.view));
    });

    document.getElementById('header-target-select').addEventListener('change', (e) => {
      state.activeTagId = e.target.value;
      renderTagSelector();
      renderSavedTags();
    });

    document.getElementById('btn-quick-switch-tags').addEventListener('click', () => {
      switchTab('view-tags');
    });

    document.getElementById('btn-refresh-tags').addEventListener('click', refreshState);

    document.getElementById('btn-plugin-fetch').addEventListener('click', async () => {
      const btn = document.getElementById('btn-plugin-fetch');
      const plugin = Plugins.get(state.activePluginId);
      if (!plugin) return;

      btn.disabled = true;
      btn.textContent = 'FETCHING…';
      try {
        const data = await plugin.fetch();
        plugin._lastData = data;
        triggerPluginDraw();
      } catch (e) {
        alert('Fetch failed: ' + e.message);
      } finally {
        btn.disabled = false;
        btn.textContent = 'FETCH & RENDER';
      }
    });

    document.getElementById('opt-invert').addEventListener('change', triggerPluginDraw);
    document.getElementById('opt-dither').addEventListener('change', triggerPluginDraw);
    document.getElementById('select-color-accent').addEventListener('change', triggerPluginDraw);

    const zoomBtn = document.getElementById('btn-zoom-toggle');
    zoomBtn.addEventListener('click', () => {
      state.zoom = state.zoom === 1 ? 2 : 1;
      zoomBtn.textContent = `ZOOM: ${state.zoom}X`;
      const canvas = document.getElementById('esl-canvas');
      canvas.style.transform = state.zoom === 2 ? 'scale(2)' : 'none';
      canvas.style.transformOrigin = 'center center';
    });

    document.getElementById('btn-download-preview').addEventListener('click', () => {
      const canvas = document.getElementById('esl-canvas');
      const a = document.createElement('a');
      a.download = `esl-artwork-${Date.now()}.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
    });

    document.getElementById('btn-send-esl').addEventListener('click', transmitCurrentArtwork);

    document.getElementById('btn-cancel-tx').addEventListener('click', async () => {
      try {
        if (Transport.isConnected() && Transport.type !== 'http') {
          await Transport.sendCommand({ cmd: 'cancel' });
        } else {
          await apiFetch('/api/cancel', { method: 'POST' });
        }
      } catch (e) {}
    });

    document.getElementById('btn-toggle-cam').addEventListener('click', () => {
      if (state.scannerActive) stopCamera();
      else startCamera();
    });

    document.getElementById('btn-switch-cam').addEventListener('click', async () => {
      state.scannerFacing = state.scannerFacing === 'environment' ? 'user' : 'environment';
      if (state.scannerActive) {
        stopCamera();
        await startCamera();
      }
    });

    document.getElementById('btn-toggle-torch').addEventListener('click', async () => {
      if (!state.scannerStream) return;
      const track = state.scannerStream.getVideoTracks()[0];
      if (!track) return;
      try {
        state.scannerTorch = !state.scannerTorch;
        await track.applyConstraints({ advanced: [{ torch: state.scannerTorch }] });
        document.getElementById('btn-toggle-torch').textContent = state.scannerTorch ? 'TORCH ON' : 'TORCH OFF';
      } catch (e) {
        alert('Torch unavailable on this sensor.');
      }
    });

    document.getElementById('file-cam-upload').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file || typeof ZXing === 'undefined') return;
      try {
        const reader = new ZXing.BrowserMultiFormatReader();
        const imgUrl = URL.createObjectURL(file);
        const result = await reader.decodeFromImageUrl(imgUrl);
        URL.revokeObjectURL(imgUrl);
        if (result && result.text) {
          onBarcodeDetected(result.text);
        }
      } catch (err) {
        alert('No barcode detected in image.');
      }
    });

    document.getElementById('btn-manual-parse').addEventListener('click', () => {
      const val = document.getElementById('input-manual-barcode').value.trim();
      handleScannedBarcode(val);
    });

    document.getElementById('btn-save-to-cardputer').addEventListener('click', saveScannedTagToCardputer);

    document.getElementById('btn-test-blink').addEventListener('click', async () => {
      if (!state.scannedTag) return;
      const id = state.scannedTag.plid;
      try {
        if (Transport.isConnected() && Transport.type !== 'http') {
          await Transport.sendCommand({ cmd: 'blink', id: id });
        } else {
          const body = new URLSearchParams({ id });
          await apiFetch('/api/blink', { method: 'POST', body });
        }
      } catch (e) {
        alert('Blink failed: ' + e.message);
      }
    });

    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
      const warn = document.getElementById('https-camera-warning');
      if (warn) warn.style.display = 'block';
    }
  }

  async function boot() {
    initPlugins();
    setupEvents();
    await refreshState();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
