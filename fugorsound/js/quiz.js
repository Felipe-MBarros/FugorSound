/* FugorSound — Quiz interativo: banco de 20 perguntas, sorteio a cada execução e percentual final */
(function () {
  'use strict';

  var BANK = [
    { q: 'Em qual unidade se mede a frequência de uma onda sonora?',
      o: ['Hertz (Hz)', 'Decibel (dB)', 'Bit (b)', 'Watt (W)'], a: 0,
      e: 'Frequência é o número de ciclos por segundo e é medida em hertz. Ela determina se o som é grave ou agudo.' },
    { q: 'Qual característica da onda sonora está ligada ao volume (intensidade) do som?',
      o: ['Amplitude', 'Frequência', 'Timbre', 'Fase'], a: 0,
      e: 'Quanto maior a amplitude da oscilação, mais intenso é o som.' },
    { q: 'Qual característica permite distinguir um violão de um piano tocando a mesma nota com a mesma intensidade?',
      o: ['Timbre', 'Amplitude', 'Duração', 'Taxa de amostragem'], a: 0,
      e: 'O timbre vem da combinação de harmônicos de cada instrumento.' },
    { q: 'Qual é, em média, a faixa de frequências audíveis por um ser humano jovem?',
      o: ['20 Hz a 20 kHz', '2 Hz a 200 Hz', '200 Hz a 2 kHz', '20 kHz a 200 kHz'], a: 0,
      e: 'A faixa audível vai de cerca de 20 Hz (graves) a 20 kHz (agudos).' },
    { q: 'O decibel (dB), usado para medir nível sonoro, é uma escala:',
      o: ['Logarítmica', 'Linear', 'Binária', 'Exponencial inversa de bits'], a: 0,
      e: 'O decibel é logarítmico, o que combina melhor com a forma como percebemos a intensidade dos sons.' },
    { q: 'Qual é a taxa de amostragem do áudio de CD?',
      o: ['44.100 Hz', '8.000 Hz', '22.050 Hz', '192.000 Hz'], a: 0,
      e: 'O CD usa 44,1 kHz com 16 bits, o suficiente para cobrir os 20 kHz audíveis.' },
    { q: 'Segundo o teorema de Nyquist, para registrar sem distorção um sinal de 20 kHz a taxa de amostragem deve ser:',
      o: ['Maior que 40 kHz', 'Igual a 10 kHz', 'Menor que 20 kHz', 'Exatamente 20 kHz'], a: 0,
      e: 'A taxa deve ser maior que o dobro da maior frequência do sinal.' },
    { q: 'O que acontece quando a taxa de amostragem é insuficiente para a frequência do sinal?',
      o: ['Aliasing (o sinal é interpretado como outra frequência)', 'O arquivo fica maior', 'O volume aumenta', 'O som vira MIDI'], a: 0,
      e: 'Esse efeito se chama aliasing e foi mostrado no simulador de amostragem.' },
    { q: 'O que é a quantização no áudio digital?',
      o: ['Arredondar cada amostra para um nível disponível', 'Medir a onda em intervalos regulares', 'Comprimir o arquivo com perda', 'Converter áudio em notas musicais'], a: 0,
      e: 'A amostragem divide o tempo; a quantização divide a amplitude em níveis discretos.' },
    { q: 'Quantos níveis de amplitude uma amostra de 16 bits consegue representar?',
      o: ['65.536', '256', '1.024', '16.777.216'], a: 0,
      e: '2^16 = 65.536 níveis. Já 8 bits dão 256 e 24 bits dão 16.777.216.' },
    { q: 'Qual formato de áudio é normalmente armazenado sem compressão (PCM)?',
      o: ['WAV', 'MP3', 'OGG', 'AAC'], a: 0,
      e: 'O WAV guarda as amostras PCM sem compressão, por isso é grande e ideal para edição.' },
    { q: 'Qual formato usa compressão com perda?',
      o: ['MP3', 'FLAC', 'WAV', 'PCM puro'], a: 0,
      e: 'O MP3 descarta informações que o ouvido percebe menos, reduzindo bastante o tamanho.' },
    { q: 'O que caracteriza o FLAC?',
      o: ['Compressão sem perda: o áudio é reconstruído idêntico', 'Compressão com perda muito alta', 'Armazena apenas notas musicais', 'Só funciona com vídeo'], a: 0,
      e: 'O FLAC reduz o tamanho do arquivo sem descartar nenhuma informação do áudio original.' },
    { q: 'Qual é o tamanho aproximado de 1 minuto de áudio estéreo, 44,1 kHz e 16 bits, sem compressão?',
      o: ['Cerca de 10 MB', 'Cerca de 1 MB', 'Cerca de 100 MB', 'Cerca de 100 KB'], a: 0,
      e: '44.100 × 2 bytes × 2 canais × 60 s ≈ 10,6 milhões de bytes (cerca de 10 MB).' },
    { q: 'O que um arquivo MIDI armazena?',
      o: ['Instruções musicais (notas, duração, instrumento)', 'Amostras da onda sonora', 'Apenas a voz do cantor', 'Imagens de partituras'], a: 0,
      e: 'O MIDI guarda eventos musicais, e não o som em si. Quem gera o som é o sintetizador.' },
    { q: 'Qual é uma vantagem do MIDI em relação ao áudio digitalizado?',
      o: ['Arquivos muito pequenos e fáceis de editar', 'Reproduz vozes reais com fidelidade', 'Sempre soa idêntico em qualquer aparelho', 'Não depende de nenhum sintetizador'], a: 0,
      e: 'Como são só instruções, os arquivos são minúsculos e dá para trocar notas ou instrumentos facilmente.' },
    { q: 'O que significa o bitrate de 128 kbps em um MP3?',
      o: ['128 mil bits de dados por segundo de áudio', '128 amostras por segundo', '128 canais de áudio', '128 níveis de quantização'], a: 0,
      e: 'Bitrate é a quantidade de dados por segundo. Quanto menor, menor o arquivo (e maior a perda).' },
    { q: 'Qual é o objetivo da normalização em edição de áudio?',
      o: ['Ajustar o volume para um nível-alvo sem distorcer', 'Remover o ruído de fundo', 'Converter para MIDI', 'Trocar a taxa de amostragem'], a: 0,
      e: 'A normalização ajusta a amplitude (por exemplo, até o pico máximo) para que os trechos tenham volume consistente.' },
    { q: 'Ouça os dois tons e responda: qual deles é mais agudo?',
      tones: [{ label: '🔊 Tom A (220 Hz)', f: 220 }, { label: '🔊 Tom B (880 Hz)', f: 880 }],
      o: ['Tom B', 'Tom A', 'Os dois são iguais', 'Nenhum dos dois'], a: 0,
      e: 'Maior frequência significa som mais agudo. O tom B tem 880 Hz, quatro vezes a frequência do tom A.' }
  ];

  var root = document.getElementById('quiz-root');
  var MIN_QUESTIONS = 5;
  var audioCtx = null;

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function beep(freq) {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = audioCtx || new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    var o = audioCtx.createOscillator(), g = audioCtx.createGain(), t = audioCtx.currentTime;
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.18, t + 0.03);
    g.gain.setValueAtTime(0.18, t + 0.9); g.gain.linearRampToValueAtTime(0, t + 1.0);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(t); o.stop(t + 1.05);
  }

  /* ---------- tela inicial ---------- */
  function renderStart() {
    root.innerHTML = '';
    var box = el('div', 'box setup');
    box.appendChild(el('p', 'lead', 'Teste o que você aprendeu. A cada execução, as perguntas são <b>sorteadas</b> de um banco de ' + BANK.length + ' questões, então o quiz muda a cada tentativa. No final você vê seu <b>percentual de acertos</b>.'));
    var label = el('label', null, 'Quantidade de perguntas:');
    var sel = el('select');
    [5, 8, 10].forEach(function (n) {
      var op = el('option', null, String(n)); op.value = n; sel.appendChild(op);
    });
    label.appendChild(sel);
    var actions = el('div', 'q-actions');
    var go = el('button', 'btn', 'Começar quiz');
    go.type = 'button';
    go.addEventListener('click', function () { start(Math.max(MIN_QUESTIONS, +sel.value)); });
    actions.appendChild(go);
    box.appendChild(label); box.appendChild(actions);
    root.appendChild(box);
  }

  /* ---------- execução ---------- */
  function start(n) {
    var picked = shuffle(BANK).slice(0, n).map(function (item) {
      // embaralha as alternativas guardando qual é a correta
      var opts = item.o.map(function (text, idx) { return { text: text, ok: idx === item.a }; });
      return { src: item, opts: shuffle(opts) };
    });
    var state = { list: picked, i: 0, hits: 0, answers: [] };
    renderQuestion(state);
  }

  function renderQuestion(st) {
    var item = st.list[st.i], total = st.list.length;
    root.innerHTML = '';

    var meta = el('div', 'q-meta', '<span>Pergunta ' + (st.i + 1) + ' de ' + total + '</span><span>Acertos: ' + st.hits + '</span>');
    var bar = el('div', 'q-bar', '<span style="width:' + (st.i / total * 100) + '%"></span>');
    root.appendChild(meta); root.appendChild(bar);
    root.appendChild(el('p', 'q-text', esc(item.src.q)));

    if (item.src.tones) {
      var tones = el('div', 'q-tones');
      item.src.tones.forEach(function (t) {
        var b = el('button', 'btn ghost', esc(t.label)); b.type = 'button';
        b.addEventListener('click', function () { beep(t.f); });
        tones.appendChild(b);
      });
      root.appendChild(tones);
    }

    var list = el('div', 'q-options');
    var explain = el('div', 'q-explain'); explain.hidden = true;
    var actions = el('div', 'q-actions');
    var next = el('button', 'btn', st.i + 1 < total ? 'Próxima pergunta' : 'Ver resultado');
    next.type = 'button'; next.hidden = true;
    actions.appendChild(next);

    var buttons = item.opts.map(function (opt, idx) {
      var b = el('button', 'q-opt', esc(opt.text)); b.type = 'button';
      b.addEventListener('click', function () {
        buttons.forEach(function (x, k) {
          x.disabled = true;
          if (item.opts[k].ok) x.classList.add('correct');
        });
        if (opt.ok) st.hits++; else b.classList.add('wrong');
        st.answers.push({ q: item.src.q, ok: opt.ok, chosen: opt.text, right: item.opts.filter(function (o) { return o.ok; })[0].text });
        explain.innerHTML = '<b>' + (opt.ok ? 'Correto!' : 'Não foi dessa vez.') + '</b> ' + esc(item.src.e);
        explain.hidden = false; next.hidden = false; next.focus();
      });
      list.appendChild(b);
      return b;
    });

    next.addEventListener('click', function () {
      st.i++;
      if (st.i < total) renderQuestion(st); else renderResult(st);
    });

    root.appendChild(list); root.appendChild(explain); root.appendChild(actions);
  }

  /* ---------- resultado ---------- */
  function renderResult(st) {
    var total = st.list.length;
    var pct = Math.round(st.hits / total * 100);
    var msg = pct === 100 ? 'Perfeito! Você domina o assunto.'
            : pct >= 70 ? 'Muito bom! Revise os pontos errados e tente de novo.'
            : pct >= 40 ? 'Está no caminho. Volte às seções do menu e tente outro sorteio.'
            : 'Vale revisar o conteúdo com calma. As seções estão no menu ao lado.';
    var color = pct >= 70 ? 'var(--ok)' : pct >= 40 ? 'var(--warn)' : 'var(--bad)';

    root.innerHTML = '';
    var s = el('div', 'score');
    s.appendChild(el('div', 'pct', '<span style="color:' + color + '">' + pct + '%</span>'));
    s.appendChild(el('p', 'msg', 'Você acertou <b>' + st.hits + '</b> de <b>' + total + '</b> perguntas. ' + msg));
    var actions = el('div', 'q-actions'); actions.style.justifyContent = 'center';
    var again = el('button', 'btn', 'Novo sorteio'); again.type = 'button';
    again.addEventListener('click', function () { start(total); });
    var menu = el('button', 'btn ghost', 'Mudar quantidade'); menu.type = 'button';
    menu.addEventListener('click', renderStart);
    actions.appendChild(again); actions.appendChild(menu);
    s.appendChild(actions);
    root.appendChild(s);

    var rev = el('div', 'review');
    st.answers.forEach(function (a, k) {
      var d = el('div', a.ok ? 'ok' : 'no',
        '<b>' + (k + 1) + '. ' + esc(a.q) + '</b><small>' +
        (a.ok ? 'Você acertou: ' + esc(a.right) : 'Sua resposta: ' + esc(a.chosen) + ' · Correta: ' + esc(a.right)) + '</small>');
      rev.appendChild(d);
    });
    root.appendChild(rev);
  }

  document.addEventListener('panelshown', function (e) {
    if (e.detail === 'quiz' && !root.children.length) renderStart();
  });
  if (!root.children.length && location.hash === '#quiz') renderStart();
  window.FugorQuiz = { bankSize: BANK.length };
})();
