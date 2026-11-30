/* FugorSound — leitor e sintetizador MIDI simples (Standard MIDI File) usando Web Audio */
(function () {
  'use strict';

  var MIDI_SRC = 'assets/midi/melodia.mid';
  var $ = function (id) { return document.getElementById(id); };
  var canvas = $('midi-canvas'), ctx = canvas.getContext('2d');
  var btnPlay = $('midi-play'), btnStop = $('midi-stop'), status = $('midi-status');
  var song = null, audio = null, master = null, startTime = 0, raf = 0, playing = false, endTimer = 0;

  /* ---------- parser ---------- */
  function parseMidi(buf) {
    var d = new DataView(buf), p = 0;
    function str(n) { var s = ''; for (var i = 0; i < n; i++) s += String.fromCharCode(d.getUint8(p++)); return s; }
    function vlq() { var v = 0, b; do { b = d.getUint8(p++); v = (v << 7) | (b & 0x7f); } while (b & 0x80); return v; }

    if (str(4) !== 'MThd') throw new Error('Arquivo MIDI inválido.');
    var hl = d.getUint32(p); p += 4;
    var nTracks = d.getUint16(p + 2), division = d.getUint16(p + 4);
    p += hl;
    if (division & 0x8000) throw new Error('Divisão de tempo SMPTE não suportada.');

    var raw = [], tempos = [];
    for (var t = 0; t < nTracks; t++) {
      if (str(4) !== 'MTrk') throw new Error('Trilha MIDI inválida.');
      var len = d.getUint32(p); p += 4;
      var end = p + len, tick = 0, run = 0, open = {};
      while (p < end) {
        tick += vlq();
        var st = d.getUint8(p);
        if (st < 0x80) st = run; else { p++; if (st < 0xf0) run = st; }
        if (st === 0xff) {
          var type = d.getUint8(p++), l = vlq();
          if (type === 0x51) tempos.push({ tick: tick, us: (d.getUint8(p) << 16) | (d.getUint8(p + 1) << 8) | d.getUint8(p + 2) });
          p += l;
        } else if (st === 0xf0 || st === 0xf7) {
          p += vlq();
        } else {
          var kind = st & 0xf0, ch = st & 0x0f, a = d.getUint8(p++);
          var b = (kind === 0xc0 || kind === 0xd0) ? 0 : d.getUint8(p++);
          var key = ch * 128 + a;
          if (kind === 0x90 && b > 0) {
            (open[key] = open[key] || []).push({ tick: tick, vel: b });
          } else if (kind === 0x80 || (kind === 0x90 && b === 0)) {
            var on = open[key] && open[key].shift();
            if (on) raw.push({ t0: on.tick, t1: tick, n: a, v: on.vel, ch: ch });
          }
        }
      }
      p = end;
    }

    tempos.sort(function (x, y) { return x.tick - y.tick; });
    if (!tempos.length || tempos[0].tick > 0) tempos.unshift({ tick: 0, us: 500000 });
    var segs = [], acc = 0;
    for (var i = 0; i < tempos.length; i++) {
      segs.push({ tick: tempos[i].tick, sec: acc, us: tempos[i].us });
      if (i + 1 < tempos.length) acc += (tempos[i + 1].tick - tempos[i].tick) * tempos[i].us / 1e6 / division;
    }
    function toSec(tk) {
      var s = segs[0];
      for (var j = 0; j < segs.length; j++) if (segs[j].tick <= tk) s = segs[j];
      return s.sec + (tk - s.tick) * s.us / 1e6 / division;
    }

    var notes = raw.map(function (r) {
      return { t0: toSec(r.t0), t1: toSec(r.t1), n: r.n, v: r.v / 127, ch: r.ch };
    }).sort(function (x, y) { return x.t0 - y.t0; });
    var dur = notes.reduce(function (m, n) { return Math.max(m, n.t1); }, 0);
    return { notes: notes, duration: dur, bpm: Math.round(6e7 / tempos[0].us), bytes: buf.byteLength };
  }

  /* ---------- desenho (piano roll) ---------- */
  function draw(pos) {
    var W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    if (!song || !song.notes.length) return;
    var lo = 127, hi = 0;
    song.notes.forEach(function (n) { lo = Math.min(lo, n.n); hi = Math.max(hi, n.n); });
    lo -= 2; hi += 2;
    var rowH = H / (hi - lo + 1);

    ctx.strokeStyle = '#2e275666'; ctx.lineWidth = 1; ctx.beginPath();
    for (var r = 0; r <= hi - lo + 1; r++) { ctx.moveTo(0, r * rowH); ctx.lineTo(W, r * rowH); }
    ctx.stroke();

    song.notes.forEach(function (n) {
      var x = n.t0 / song.duration * W, w = Math.max(3, (n.t1 - n.t0) / song.duration * W - 2);
      var y = H - (n.n - lo + 1) * rowH;
      var active = pos >= n.t0 && pos < n.t1;
      ctx.fillStyle = active ? '#22d3ee' : '#a78bfa';
      ctx.globalAlpha = 0.45 + 0.55 * n.v;
      ctx.fillRect(x, y + 1, w, Math.max(3, rowH - 2));
    });
    ctx.globalAlpha = 1;

    if (pos >= 0) {
      var px = Math.min(pos / song.duration, 1) * W;
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, H); ctx.stroke();
    }
  }

  function describe() {
    status.textContent = song.notes.length + ' notas · ' + song.duration.toFixed(1).replace('.', ',') +
      ' s · ' + song.bpm + ' BPM · arquivo de ' + song.bytes.toLocaleString('pt-BR') + ' bytes';
  }

  /* ---------- reprodução ---------- */
  function loop() {
    if (!playing) return;
    var pos = audio.currentTime - startTime;
    draw(pos);
    raf = requestAnimationFrame(loop);
  }

  function stop() {
    playing = false;
    cancelAnimationFrame(raf); clearTimeout(endTimer);
    if (master && audio) {
      try {
        master.gain.cancelScheduledValues(audio.currentTime);
        master.gain.setTargetAtTime(0, audio.currentTime, 0.02);
        var m = master; setTimeout(function () { try { m.disconnect(); } catch (e) {} }, 200);
      } catch (e) {}
    }
    master = null;
    btnPlay.disabled = !song; btnStop.disabled = true;
    if (song) { draw(-1); }
  }

  function play() {
    if (!song) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { status.textContent = 'Seu navegador não suporta Web Audio.'; return; }
    stop();
    audio = audio || new AC();
    if (audio.state === 'suspended') audio.resume();
    master = audio.createGain();
    master.gain.value = 0.35;
    master.connect(audio.destination);
    startTime = audio.currentTime + 0.1;

    song.notes.forEach(function (n) {
      if (n.ch === 9) return; // canal 10 = percussão (não sintetizada aqui)
      var o = audio.createOscillator(), g = audio.createGain();
      var t0 = startTime + n.t0, t1 = startTime + Math.max(n.t1, n.t0 + 0.05);
      o.type = 'triangle';
      o.frequency.value = 440 * Math.pow(2, (n.n - 69) / 12);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(0.5 * n.v, t0 + 0.02);
      g.gain.setTargetAtTime(0, t1, 0.06);
      o.connect(g); g.connect(master);
      o.start(t0); o.stop(t1 + 0.5);
    });

    playing = true;
    btnPlay.disabled = true; btnStop.disabled = false;
    loop();
    endTimer = setTimeout(stop, (song.duration + 0.6) * 1000);
  }

  function load(buf) {
    try {
      song = parseMidi(buf);
      if (!song.notes.length) throw new Error('O arquivo não tem notas.');
      describe(); draw(-1);
      btnPlay.disabled = false;
    } catch (e) {
      song = null; btnPlay.disabled = true;
      status.textContent = 'Não foi possível ler o MIDI: ' + e.message;
    }
  }

  btnPlay.addEventListener('click', play);
  btnStop.addEventListener('click', stop);
  document.addEventListener('panelshown', function (e) { if (e.detail !== 'midi') stop(); });

  $('midi-file').addEventListener('change', function (e) {
    var f = e.target.files[0];
    if (!f) return;
    var r = new FileReader();
    r.onload = function () { stop(); load(r.result); };
    r.readAsArrayBuffer(f);
  });

  // carrega o arquivo padrão (precisa de servidor local; sem ele, oferece seleção manual)
  fetch(MIDI_SRC)
    .then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); return res.arrayBuffer(); })
    .then(load)
    .catch(function () {
      status.textContent = 'Não consegui abrir assets/midi/melodia.mid automaticamente. Abra o site por um servidor local (ex.: extensão Live Server do VS Code) ou carregue o arquivo manualmente abaixo.';
      $('midi-file-wrap').hidden = false;
    });
})();
