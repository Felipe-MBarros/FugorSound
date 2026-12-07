# FugorSound

**Site educacional interativo sobre áudio digital.**

O FugorSound responde a uma pergunta simples: *como o som vira dados dentro do computador?* Você explora o conteúdo na ordem que quiser, ouve exemplos, mexe em simuladores e testa o que aprendeu em um quiz.

Roda direto no navegador, sem instalação e sem bibliotecas externas.

---

## Sumário

- [Funcionalidades](#funcionalidades)
- [Seções](#seções)
- [Quiz](#quiz)
- [Mídias](#mídias)
- [Como executar](#como-executar)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Tecnologias](#tecnologias)
- [Como o código está organizado](#como-o-código-está-organizado)
- [Personalização](#personalização)

---

## Funcionalidades

- **Navegação livre:** menu lateral sempre visível, sem ordem obrigatória. As seções já visitadas ficam marcadas e uma barra mostra o progresso.
- **Gerador de ondas:** muda frequência e amplitude, mostra a forma da onda e toca o tom.
- **Simulador de amostragem e quantização:** exibe o sinal analógico, as amostras, os níveis de quantização e o **aliasing** quando a taxa de amostragem é insuficiente (teorema de Nyquist).
- **Calculadora de tamanho de arquivo** de áudio sem compressão, comparada a um MP3 de 128 kbps.
- **Leitor de MIDI próprio:** lê um arquivo `.mid`, desenha o *piano roll* e toca as notas pelo navegador.
- **Áudio antes e depois** de um tratamento de edição.
- **Vídeo** do processo de gravação e edição.
- **Quiz interativo** com perguntas sorteadas e percentual de acertos.
- **Aviso de mídia ausente:** se um arquivo de mídia não for encontrado, o site mostra o caminho esperado em vez de quebrar.
- **Layout responsivo**, com tema escuro.

## Seções

| Seção | O que ensina | Recurso interativo ou mídia |
|:---|:---|:---|
| **Início** | Apresentação e atalhos para as seções | Cartões de navegação |
| **Fundamentos do som** | Frequência, amplitude, timbre, duração e decibéis | Gerador de ondas com som; diagrama vetorial da onda |
| **Digitalização** | Amostragem, quantização, profundidade de bits, Nyquist e aliasing | Simulador de amostragem; animação |
| **Formatos e compressão** | WAV, FLAC, MP3, AAC e OGG; compressão com e sem perda; bitrate | Calculadora de tamanho de arquivo |
| **Áudio vs MIDI** | Diferença entre guardar o som e guardar instruções musicais | Leitor de MIDI com *piano roll* |
| **Edição de áudio** | Gravar, reduzir ruído, normalizar, cortar e exportar | Áudio antes e depois; vídeo do processo |
| **Quiz** | Revisão de todo o conteúdo | Perguntas sorteadas com percentual de acertos |
| **Equipe** | Quem fez o site | Foto do grupo |

## Quiz

- Banco de **20 perguntas** de múltipla escolha.
- A cada execução o site **sorteia 5, 8 ou 10** perguntas.
- As alternativas são embaralhadas e, depois de cada resposta, aparece uma explicação.
- Uma das perguntas usa som: você ouve dois tons e indica o mais agudo.
- No final, o site mostra o **percentual de acertos** e a revisão de cada pergunta.

## Mídias

O site combina seis tipos de mídia:

| Mídia | Onde aparece | Arquivo |
|:---|:---|:---|
| Imagem matricial | Seção Equipe (foto do grupo) | `assets/img/grupo.jpg` |
| Imagem vetorial | Fundamentos do som (diagrama da onda) | `assets/img/onda-sonora.svg` |
| Áudio digitalizado | Edição de áudio (antes e depois) | `assets/audio/gravacao-antes.wav` e `gravacao-depois.wav` |
| Música MIDI | Áudio vs MIDI | `assets/midi/melodia.mid` |
| Vídeo | Edição de áudio (processo) | `assets/video/processo-edicao.mp4` |
| Animação | Digitalização (amostragem de uma onda) | `assets/animacao/amostragem.mp4` |

## Como executar

### Opção 1: abrir o arquivo direto

Dê dois cliques no `index.html`. Todo o site funciona, **exceto o carregamento automático do MIDI**: os navegadores bloqueiam a leitura de arquivos quando a página é aberta direto do disco. Nesse caso, o site mostra o botão **"Carregar .mid manualmente"** (escolha `assets/midi/melodia.mid`).

### Opção 2: servidor local (recomendado, o MIDI carrega sozinho)

**Com o VS Code:** instale a extensão *Live Server*, clique com o botão direito no `index.html` e escolha **Open with Live Server**.

**Com o Python** (na pasta do projeto):

```bash
python -m http.server 8000
```

Depois abra `http://localhost:8000` no navegador.

### Requisitos

- Navegador moderno (testado no Google Chrome; deve funcionar em Edge e Firefox).
- Caixas de som ou fones para ouvir os exemplos. Por regra dos navegadores, o som só toca depois de um clique.

## Estrutura de pastas

```
fugorsound/
├── index.html                  páginas e textos de todas as seções
├── README.md                   este arquivo
├── css/
│   └── style.css               visual do site (tema escuro e layout responsivo)
├── js/
│   ├── app.js                  navegação, progresso e aviso de mídia ausente
│   ├── demos.js                gerador de ondas, amostragem e calculadora
│   ├── midi.js                 leitor e sintetizador MIDI com piano roll
│   └── quiz.js                 banco de perguntas, sorteio e resultado
└── assets/
    ├── img/                    foto do grupo, diagrama SVG e capa do vídeo
    ├── audio/                  gravação antes e depois do tratamento
    ├── midi/                   melodia em MIDI
    ├── video/                  vídeo do processo
    └── animacao/               animação da amostragem (MP4)
```

## Tecnologias

- **HTML5, CSS3 e JavaScript** puros, sem frameworks e sem bibliotecas externas.
- **Web Audio API:** gera os tons dos simuladores e do quiz e sintetiza as notas do MIDI.
- **Canvas:** desenha as ondas, a amostragem e o *piano roll*.

## Como o código está organizado

| Arquivo | Responsabilidade |
|:---|:---|
| `js/app.js` | Troca de seções pelo endereço (`#fundamentos`, `#quiz` etc.), progresso das seções visitadas e tratamento de mídias que não carregam |
| `js/demos.js` | Gerador de ondas (com `OscillatorNode`), simulador de amostragem, quantização e aliasing, e calculadora de tamanho de arquivo |
| `js/midi.js` | Leitura do formato Standard MIDI File, desenho do piano roll e reprodução das notas |
| `js/quiz.js` | Banco de 20 perguntas, sorteio com embaralhamento, correção, explicações e cálculo do percentual |

## Personalização

### Trocar uma mídia

Salve o novo arquivo **com o mesmo nome e na mesma pasta** (veja a tabela de mídias). Não é preciso mexer no código.

### Editar o banco de perguntas

As perguntas ficam no início de `js/quiz.js`, na lista `BANK`. Cada item tem o enunciado (`q`), as alternativas (`o`), o índice da correta (`a`) e a explicação (`e`):

```javascript
{ q: 'Em qual unidade se mede a frequência de uma onda sonora?',
  o: ['Hertz (Hz)', 'Decibel (dB)', 'Bit (b)', 'Watt (W)'], a: 0,
  e: 'Frequência é o número de ciclos por segundo e é medida em hertz.' }
```
