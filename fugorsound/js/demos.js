/* FugorSound — simuladores interativos (onda, amostragem e calculadora de tamanho) */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var css = function (v) { return getComputedStyle(document.documentElement).getPropertyValue(v).trim(); };
  var fmtNum = function (n, d) { return n.toLocaleString('pt-BR', { maximumFractionDigits: d == null ? 0 : d }); };

  /* ================= 1. Gerador de ondas ================= */
  var wCanvas = $('wave-canvas'), wCtx = wCanvas.getContext('2d');
  var wFreq = $('wave-freq'), wAmp = $('wave-amp'), wBtn = $('wave-play');
  var audioCtx = null, osc = null, gain = null;

  function drawWave() {
    var f = +wFreq.value, A = +wAmp.value;
    var W = wCanvas.width, H = wCanvas.height, mid = H / 2, amp = (H / 2 - 18);
    wCtx.clearRect(0, 0, W, H);

    wCtx.strokeStyle = '#2e2756'; wCtx.lineWidth = 1;
    wCtx.beginPath();
    wCtx.moveTo(0, mid); wCtx.lineTo(W, mid);
    for (var i = 1; i < 10; i++) { var gx = W * i / 10; wCtx.moveTo(gx, 0); wCtx.lineTo(gx, H); }
    wCtx.stroke();

    wCtx.strokeStyle = css('--accent2'); wCtx.lineWidth = 3;
    wCtx.beginPath();
    for (var x = 0; x <= W; x++) {
      var t = x / W * 0.01; // janela de 10 ms
      var y = mid - A * amp * Math.sin(2 * Math.PI * f * t);
      if (x === 0) wCtx.moveTo(x, y); else wCtx.lineTo(x, y);
    }
    wCtx.stroke();

    wCtx.fillStyle = '#a49ec7'; wCtx.font = '13px system-ui';
    wCtx.fillText('janela de 10 ms', 10, H - 8);
    wCtx.fillText('+1', 10, 16); wCtx.fillText('−1', 10, H - 22);

    $('wave-freq-out').textContent = f + ' Hz';
    $('wave-amp-out').textContent = fmtNum(A, 2);
    var db = 20 * Math.log10(A);
    $('wave-readout').textContent =
      'Período T = ' + fmtNum(1000 / f, 2) + ' ms · ' +
      'Ciclos na janela: ' + fmtNum(f * 0.01, 1) + ' · ' +
      'Nível: ' + fmtNum(db, 1) + ' dB (relativo ao máximo)';

    if (osc) {
      osc.frequency.setTargetAtTime(f, audioCtx.currentTime, 0.02);
      gain.gain.setTargetAtTime(A * 0.2, audioCtx.currentTime, 0.02);
    }
  }

  function toggleTone() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { $('wave-readout').textContent = 'Seu navegador não suporta Web Audio.'; return; }
    if (osc) {
      osc.stop(); osc.disconnect(); osc = null;
      wBtn.textContent = '▶ Ouvir tom';
      return;
    }
    audioCtx = audioCtx || new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    osc = audioCtx.createOscillator();
    gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = +wFreq.value;
    gain.gain.value = +wAmp.value * 0.2;
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start();
    wBtn.textContent = '■ Parar tom';
  }

  wFreq.addEventListener('input', drawWave);
  wAmp.addEventListener('input', drawWave);
  wBtn.addEventListener('click', toggleTone);
  document.addEventListener('panelshown', function (e) {
    if (e.detail !== 'fundamentos' && osc) toggleTone(); // para o som ao sair da seção
  });

  /* ================= 2. Simulador de amostragem ================= */
  var sCanvas = $('samp-canvas'), sCtx = sCanvas.getContext('2d');
  var sF = $('samp-f'), sSR = $('samp-sr'), sB = $('samp-b');
  var PHASE = 0.6;

  function drawSampling() {
    var f = +sF.value, sr = +sSR.value, bits = +sB.value;
    var W = sCanvas.width, H = sCanvas.height, mid = H / 2, amp = H / 2 - 22;
    var levels = Math.pow(2, bits);
    var sig = function (t, fr) { return Math.sin(2 * Math.PI * fr * t + PHASE); };
    var quant = function (v) { return Math.round((v + 1) / 2 * (levels - 1)) / (levels - 1) * 2 - 1; };
    var X = function (t) { return t * W; };
    var Y = function (v) { return mid - v * amp; };

    sCtx.clearRect(0, 0, W, H);

    // grade dos níveis de quantização
    sCtx.strokeStyle = '#2e275688'; sCtx.lineWidth = 1;
    sCtx.beginPath();
    var maxLines = Math.min(levels, 64);
    for (var l = 0; l < maxLines; l++) {
      var lv = -1 + 2 * l / (maxLines - 1);
      sCtx.moveTo(0, Y(lv)); sCtx.lineTo(W, Y(lv));
    }
    sCtx.stroke();
    sCtx.strokeStyle = '#4b3f8a';
    sCtx.beginPath(); sCtx.moveTo(0, mid); sCtx.lineTo(W, mid); sCtx.stroke();

    var T = 1 / sr, n = Math.floor(sr) + 1, k, t;

    // alias (sinal reconstruído se f > sr/2)
    var aliasing = f > sr / 2;
    var m = Math.round(f / sr);
    var fAlias = f - m * sr;
    if (aliasing) {
      sCtx.setLineDash([6, 6]); sCtx.strokeStyle = css('--bad'); sCtx.lineWidth = 2.5;
      sCtx.beginPath();
      for (var x = 0; x <= W; x++) {
        var y = Y(sig(x / W, fAlias));
        if (x === 0) sCtx.moveTo(x, y); else sCtx.lineTo(x, y);
      }
      sCtx.stroke(); sCtx.setLineDash([]);
    }

    // sinal analógico
    sCtx.strokeStyle = '#d9d4ffaa'; sCtx.lineWidth = 2;
    sCtx.beginPath();
    for (var x2 = 0; x2 <= W; x2++) {
      var y2 = Y(sig(x2 / W, f));
      if (x2 === 0) sCtx.moveTo(x2, y2); else sCtx.lineTo(x2, y2);
    }
    sCtx.stroke();

    // escada (amostra quantizada mantida até a próxima)
    sCtx.strokeStyle = css('--accent'); sCtx.lineWidth = 3;
    sCtx.beginPath();
    for (k = 0; k < n; k++) {
      t = k * T;
      if (t > 1) break;
      var q = quant(sig(t, f));
      var x0 = X(t), x1 = X(Math.min(t + T, 1));
      if (k === 0) sCtx.moveTo(x0, Y(q)); else sCtx.lineTo(x0, Y(q));
      sCtx.lineTo(x1, Y(q));
    }
    sCtx.stroke();

    // pontos de amostragem
    for (k = 0; k < n; k++) {
      t = k * T;
      if (t > 1) break;
      var v = sig(t, f);
      sCtx.strokeStyle = '#a78bfa55'; sCtx.lineWidth = 1;
      sCtx.beginPath(); sCtx.moveTo(X(t), mid); sCtx.lineTo(X(t), Y(v)); sCtx.stroke();
      sCtx.fillStyle = css('--accent2');
      sCtx.beginPath(); sCtx.arc(X(t), Y(v), 4, 0, Math.PI * 2); sCtx.fill();
    }

    // legenda
    sCtx.font = '13px system-ui'; sCtx.fillStyle = '#a49ec7';
    sCtx.fillText('1 segundo', 10, H - 8);

    $('samp-f-out').textContent = f + ' Hz';
    $('samp-sr-out').textContent = sr + ' Hz';
    $('samp-b-out').textContent = bits + (bits === 1 ? ' bit' : ' bits');

    var ro = $('samp-readout');
    var txt = 'Nyquist (limite): ' + fmtNum(sr / 2, 1) + ' Hz · Níveis de quantização: ' + fmtNum(levels) +
              ' · Amostras no gráfico: ' + Math.floor(sr);
    if (aliasing) {
      txt += ' · ⚠ Aliasing: o sinal de ' + f + ' Hz passa a ser lido como ' + fmtNum(Math.abs(fAlias), 1) + ' Hz (linha pontilhada).';
      ro.classList.add('warn');
    } else {
      txt += ' · ✓ Taxa suficiente: o sinal pode ser reconstruído.';
      ro.classList.remove('warn');
    }
    ro.textContent = txt;
  }
  [sF, sSR, sB].forEach(function (el) { el.addEventListener('input', drawSampling); });

  /* ================= 3. Calculadora de tamanho ================= */
  function fmtBytes(b) {
    if (b >= 1048576) return fmtNum(b / 1048576, 2) + ' MB';
    if (b >= 1024) return fmtNum(b / 1024, 1) + ' KB';
    return fmtNum(b) + ' bytes';
  }
  function calc() {
    var rate = +$('calc-rate').value, bits = +$('calc-bits').value;
    var ch = +$('calc-ch').value, sec = Math.max(1, +$('calc-sec').value || 1);
    var bytes = rate * (bits / 8) * ch * sec;
    var kbps = rate * bits * ch / 1000;
    var mp3 = 128000 / 8 * sec;
    $('calc-out').innerHTML =
      '<b>WAV (sem compressão): ' + fmtBytes(bytes) + '</b> · bitrate de ' + fmtNum(kbps, 1) + ' kbps<br>' +
      'Para comparação, um MP3 de 128 kbps com a mesma duração ocuparia cerca de ' + fmtBytes(mp3) +
      ' (' + fmtNum(bytes / mp3, 1) + '× menor).';
  }
  ['calc-rate', 'calc-bits', 'calc-ch', 'calc-sec'].forEach(function (id) {
    $(id).addEventListener('input', calc);
  });

  drawWave(); drawSampling(); calc();
})();
