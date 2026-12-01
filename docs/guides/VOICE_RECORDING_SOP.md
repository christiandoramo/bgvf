# Procedimento Operacional Padrão de Voz (`VOICE_RECORDING_SOP`)

Este documento padroniza a captação, nomenclatura, preservação de originais, edição conservadora e aprovação no gate vocal da **Branch Garden Video Factory**.

> [!IMPORTANT]
> **Regra de ouro (`D-009` e `D-010`):** A narração final é exclusivamente a voz humana real do criador em inglês. O sistema falha fechado: nenhum bloco avança para animatic final ou sincronização definitiva de legendas sem nota mínima `4/5` nos cinco eixos, zero clipping e zero palavras-chave incompreensíveis.

---

## 1. Preparação do ambiente e testes no Samsung Galaxy A14

### 1.1 Escolha e preparo do cômodo
1. Escolha o menor cômodo com maior quantidade de superfícies absorventes (colchão, cortinas, tapete, poltrona ou portas de guarda-roupa abertas às suas costas/laterais). Evite cozinhas, banheiros ou salas vazias com piso frio sem tecidos.
2. Antes de iniciar cada sessão curta (`15–25 minutos`):
   - desligue ventilador, ar-condicionado ou exaustor;
   - feche janelas e portas;
   - ative o **Modo Avião** no Samsung Galaxy A14 e silencie vibrações/alarmes;
   - sente-se em cadeira firme sem rangido, com postura confortável para respirar livremente.

### 1.2 Configuração do gravador no Galaxy A14
- Abra o aplicativo **Gravador de Voz** nativo (ou gravador local gratuito em WAV/PCM sem efeitos):
  - **Modo:** `Padrão` (*Standard*). **Não** use modo *Entrevista* nem filtros automáticos agressivos de supressão de ruído, pois eles cortam consoantes finais inglesas (`t`, `d`, `k`, `s`).
  - **Qualidade de gravação:** `Alta` (`48 kHz` / `256 kbps` em `.m4a`, ou `48 kHz 16-bit PCM` em `.wav`).
  - **Bloquear chamadas durante a gravação:** ativado (além do Modo Avião).

### 1.3 Posicionamento e calibração de distância (teste inicial obrigatório)
1. **Apoio fixo:** apoie o Galaxy A14 sobre livros ou suporte estável na altura do queixo/peito. **Nunca segure o celular na mão** durante os takes e não obstrua o microfone inferior.
2. **Ângulo fora de eixo (`30°–45°`):** posicione o telefone levemente deslocado para o lado da boca, apontando para o canto dos lábios (nunca colado de frente para o fluxo de ar). Isso evita estouros de ar (*plosivas* em `p`, `b`, `t`) sem exigir *pop filter*.
3. **Comparação de distâncias:** antes da primeira sessão de um projeto, grave a primeira frase em três distâncias:
   - `15 cm` (mais presença grave, maior risco de plosiva);
   - `20 cm` (ponto inicial recomendado);
   - `28 cm` (mais natural, porém capta mais reflexões do quarto).
   Ouça os três arquivos com fone de ouvido e fixe a distância mais limpa no `Voice Manifest`.

### 1.4 Captura obrigatória de *Room Tone*
- Em toda sessão de gravação, capture **20 a 30 segundos** de silêncio real do cômodo na mesma posição em que vai narrar, sem falar nem se mexer.
- Esse arquivo serve como referência de ruído de fundo para limpeza leve e para transições naturais entre takes.

---

## 2. Ensaio de baixa pressão e gravação em blocos

Para cada bloco de **1 ou 2 frases curtas**:
1. Abra o [pronunciation-guide-s01.md](file:///home/christiandoramo/projects/bgvf/projects/BG001/editorial/pronunciation-guide-s01.md) e o [practice-trainer.html](file:///home/christiandoramo/projects/bgvf/projects/BG001/study-only/practice-trainer.html).
2. Ouça a referência de estudo uma vez (`0.88×`).
3. Repita lentamente **3 vezes sem gravar**, respeitando as barras `/` de respiração e as sílabas tônicas.
4. Grave **2 a 4 takes úteis** seguidos daquele bloco (com `1 segundo` de silêncio antes de começar a falar e `1 segundo` de silêncio após a última palavra).
5. Se tropeçar na mesma estrutura após **3 ciclos de ensaio**, **pare de forçar** e simplifique/reescreva a frase mantendo o sentido e atualizando a tradução reversa.

---

## 3. Convenção de nomenclatura e preservação de originais

### 3.1 Estrutura de diretórios e nomes de arquivo

| Pasta | Papel | Padrão obrigatório de nome | Exemplo real (`BG001`) |
|---|---|---|---|
| `voice-recordings/raw/` | Takes originais intocados + *room tone* | `<PROJ>_s<NN>_b<NN>_take<NN>.<ext>` | `BG001_s01_b01_take01.m4a` |
| `voice-recordings/raw/` | *Room tone* da sessão (`20–30 s`) | `<PROJ>_s<NN>_roomtone_s<NN>.<ext>` | `BG001_s01_roomtone_s01.m4a` |
| `voice-recordings/selected/` | Melhor take bruto copiado/convertido sem filtro | `<PROJ>_s<NN>_b<NN>_selected.wav` | `BG001_s01_b01_selected.wav` |
| `voice-recordings/processed/` | Bloco tratado com o preset conservador (`48 kHz`) | `<PROJ>_s<NN>_b<NN>_processed.wav` | `BG001_s01_b01_processed.wav` |
| `voice-recordings/processed/` | Amostra/cena concatenada para revisão e gate | `<PROJ>_s<NN>_sample_master.wav` | `BG001_s01_sample_master.wav` |

Extensões aceitas na entrada (`raw/`): `.wav`, `.m4a`, `.flac`. Saídas padronizadas (`selected/` e `processed/`): `.wav` PCM `16-bit`, `48000 Hz`, `2 canais` (compatível diretamente com `BG-150`).

### 3.2 Política de preservação e backup
1. **Imutabilidade dos brutos:** arquivos dentro de `voice-recordings/raw/` jamais são sobrescritos, cortados ou filtrados no próprio arquivo.
2. **Backup externo obrigatório:** como `voice-recordings/*` é ignorado no Git (`.gitignore`), toda sessão concluída deve ser copiada imediatamente para um diretório de backup fora do repositório (ex.: `~/Backups/bgvf-voice/<PROJ>/` + cópia secundária em armazenamento externo/pessoal).
3. **Rastreabilidade por hash:** o `Voice Manifest` registra o hash `SHA-256` do take selecionado/processado para impedir troca silenciosa de áudio depois que os timestamps forem travados.

---

## 4. Preset conservador de edição vocal (Audacity e FFmpeg)

O objetivo do tratamento é **higiene acústica e consistência de volume**, nunca alterar o timbre natural nem fabricar sotaque.

### 4.1 Regras proibidas
- **Proibido** *Pitch Shift* / formantes na narração principal para tentar disfarçar sotaque.
- **Proibido** *Noise Reduction* agressivo (`> 9 dB`), que destrói consoantes (`s`, `f`, `t`, `th`) e cria artefato metálico.
- **Proibido** acelerar artificialmente a fala para caber em tempo arbitrário.
- **Proibido** reverb na voz narrada principal.

### 4.2 Fluxo manual no Audacity (`3.7.x+`)
1. **Projeto em `48000 Hz`:** importe o *room tone* e o take escolhido; exporte/salve a cópia crua em `voice-recordings/selected/<PROJ>_s<NN>_b<NN>_selected.wav`.
2. **Recorte de pontas:** mantenha `150–250 ms` de silêncio natural no início e no fim do bloco; aplique *Fade In* e *Fade Out* curtos (`15 ms`) apenas nas extremidades para evitar clique de corte. Preserve pausas expressivas internas.
3. **Redução leve de ruído (*Effect → Noise Removal and Repair → Noise Reduction*):**
   - selecione `5–10 s` limpos do *room tone* e clique em **Get Noise Profile**;
   - selecione o bloco vocal e aplique: `Noise reduction = 6 dB`, `Sensitivity = 4.00`, `Frequency smoothing = 3 bands`.
4. **EQ corretiva (*Filter Curve EQ*):**
   - filtro passa-altas suave em `80 Hz` (`12 dB/oitava`) para limpar vibração grave de mesa/trânsito;
   - corte discreto de `-1.5 dB` em `240 Hz` caso o quarto soe encaixotado;
   - ganho leve de `+1.5 dB` em `3.6 kHz` apenas se precisar abrir inteligibilidade de consoantes.
5. **Compressão moderada (*Compressor*):**
   - `Threshold = -18 dB`, `Noise Floor = -45 dB`, `Ratio = 2.5:1`, `Attack = 15 ms`, `Release = 150 ms`.
6. **Loudness alvo e teto de pico:**
   - *Loudness Normalization*: `Perceived Loudness = -14.0 LUFS`;
   - *Limiter* (*Hard Limit*, sem ganho extra): `Limit to = -1.5 dB` (*True Peak* seguro).
7. **Exportação:** `WAV (Microsoft) signed 16-bit PCM`, `48000 Hz`, em `voice-recordings/processed/`.

### 4.3 Fluxo automatizado reproduzível via FFmpeg (`npm run voice:process`)
O script [process.mjs](file:///home/christiandoramo/projects/bgvf/src/cli/voice/process.mjs) aplica exatamente o equivalente conservador em duas passadas EBU R128 sem tocar no arquivo bruto:
1. `highpass=f=80:poles=2` (remove subgraves `< 80 Hz`);
2. `afftdn=nr=6:nf=-45:tn=1` (redução FFT leve de `6 dB`);
3. `equalizer=f=240:t=q:w=1.2:g=-1.5,equalizer=f=3600:t=q:w=1.0:g=1.5` (EQ corretiva sutil);
4. `deesser=i=0.15:m=0.5:f=0.5:s=o` (controle leve de sibilância);
5. `acompressor=threshold=-18dB:ratio=2.5:attack=15:release=150:makeup=1` (compressão `2.5:1`);
6. `loudnorm=I=-14:TP=-1.5:LRA=11` em **duas passadas** (medição JSON exata na 1ª passada + aplicação linear/dinâmica precisa na 2ª passada) + `alimiter=limit=-1.5dB:level=false`, gerando WAV `48000 Hz`, `2 canais`, `pcm_s16le`.

---

## 5. Teste de compreensão e Gate Vocal Obrigatório (1–5)

### 5.1 Protocolo de verificação em 3 passos
1. **Inspeção técnica (`npm run voice:inspect`):**
   - confirmar `48000 Hz`, ausência de clipping (`max_volume <= -1.0 dBFS`, `truePeakDbtp <= -1.5 dBTP`) e loudness próximo de `-14 LUFS` integrado.
2. **Audição cega (sem olhar o roteiro):**
   - ouvir o bloco processado (ou a amostra concatenada de `20–30 s`) sem ler o texto na tela, anotando todas as palavras ouvidas.
3. **Conferência de palavras-chave:**
   - cruzar o que foi ouvido com a lista `keywords` declarada no `Voice Manifest`. Se qualquer palavra-chave soar ambígua ou engolida, o bloco **reprova automaticamente** e volta para regravação daquele bloco (ou simplificação da frase).

### 5.2 Rubrica objetiva 1–5

| Critério | Nota 1–2 (Reprova) | Nota 3 (Reprova — exige ajuste) | Nota 4 (Aprova) | Nota 5 (Aprova com folga) |
|---|---|---|---|---|
| **1. Inteligibilidade** | Frase confusa mesmo relendo | Exige esforço ou segunda audição para entender | Clara na primeira audição cega, mesmo com sotaque brasileiro | Cristalina em volume baixo e em alto-falante de celular |
| **2. Palavras-chave** | Palavra central trocada ou ininteligível | Uma palavra-chave com final engolido ou vogal ambígua | Todas as palavras-chave identificáveis sem hesitação | Articulação limpa e natural em todas as palavras-chave |
| **3. Ritmo e pausas** | Corrido por ansiedade ou picotado palavra por palavra | Pausas fora de lugar quebrando o sentido | Pausas nos grupos `/` corretos; velocidade confortável | Cadência envolvente que sustenta o suspense da cena |
| **4. Estabilidade de volume** | Quedas bruscas no fim da frase ou estouro | Oscilação perceptível entre frases do bloco | Volume firme do início ao fim da frase | Dinâmica controlada e consistente entre todos os blocos |
| **5. Naturalidade e conforto** | Voz tensa, robótica ou forçando imitação caricata | Leitura engessada ou desconforto audível | Tom calmo de quem conta algo intrigante a uma pessoa | Presença segura, orgânica e expressiva nas marcações |

**Regra de aprovação no `Voice Manifest`:** `status: "approved"` exige simultaneamente todas as 5 notas `>= 4`, `hasClipping: false`, `noiseCompetesWithSpeech: false` e `unintelligibleKeywords: []`.

