# Preparação do ambiente local

## Baseline

- Node.js `26.13.0` (linha LTS 26.13.x).
- npm `12.2.3`.
- FFmpeg e FFprobe disponíveis no `PATH`.
- Git disponível.
- Audacity e Blender são ferramentas previstas para fases posteriores; não bloqueiam o smoke test 2D da Sprint 0.

Não instale Node globalmente por cima de uma instalação existente sem verificar antes o ambiente. Prefira um gerenciador de versões.

## 1. Inspecione antes de instalar

No terminal integrado do Antigravity:

```bash
node --version
npm --version
git --version
ffmpeg -version
ffprobe -version
```

Se Node já for `v26.13.x` e npm `12.2.3`, não reinstale.

## 2. Node.js — Windows

Se `nvm-windows` já estiver instalado:

```powershell
nvm install 26.13.0
nvm use 26.13.0
node --version
npm --version
```

Alternativa com `fnm` (se já estiver instalado e configurado no PowerShell):

```powershell
fnm install 26.13.0
fnm use 26.13.0
node --version
npm --version
```

Se nenhum gerenciador estiver disponível, não substitua o Node existente silenciosamente. Apresente ao usuário a opção de instalar `fnm` pelo WinGet (`winget install Schniz.fnm`) ou `nvm-windows` e aguarde aprovação caso a instalação exija mudanças no sistema. Depois de instalar um gerenciador, reinicie o terminal e selecione `26.13.0`.

## 3. Node.js — macOS

Com Homebrew e `fnm`:

```bash
brew install fnm
```

Configure o shell conforme a documentação oficial do `fnm`; em seguida, em um novo terminal:

```bash
fnm install 26.13.0
fnm use 26.13.0
node --version
npm --version
```

## 4. Node.js — Linux

Use um gerenciador de versões como `fnm` ou `nvm`, seguindo as instruções oficiais do projeto escolhido. Depois de configurá-lo no shell:

```bash
fnm install 26.13.0
fnm use 26.13.0
node --version
npm --version
```

Não use o pacote Node fornecido por uma distribuição sem conferir a versão: pode estar abaixo do baseline exigido.

### Linux com asdf (ambiente usado na Sprint 0)

Se o `asdf` já estiver instalado (`asdf --version`), não é preciso instalar outro gerenciador. A instalação fica no diretório do usuário (`~/.asdf/installs`) e a seleção vale só para este projeto, via `.tool-versions` versionado na raiz:

```bash
asdf install nodejs 26.13.0
# .tool-versions na raiz já contém: nodejs 26.13.0
node --version   # v26.13.0
npm --version    # 11.20.0 (npm que acompanha o Node 26.13.0)
```

Não altere o `~/.tool-versions` global do usuário para isso.

## 5. npm

O baseline do projeto fixa npm `12.2.3`. Primeiro confira a versão que acompanha o Node selecionado:

```bash
npm --version
```

Se a versão não for `12.2.3`, e Node `26.13.0` já estiver selecionado por um gerenciador, a versão do npm pode ser alinhada dentro desse runtime:

```bash
npm install --global npm@12.2.3
npm --version
```

Isso altera o npm associado ao runtime selecionado no gerenciador de versões. Com asdf, execute `asdf reshim nodejs 26.13.0` em seguida. Não use `npm update`.

## 6. FFmpeg e FFprobe

### Windows (WinGet)

```powershell
winget install -e --id Gyan.FFmpeg
```

Feche e reabra o terminal, se necessário, e confira:

```powershell
ffmpeg -version
ffprobe -version
```

### macOS (Homebrew)

```bash
brew install ffmpeg
ffmpeg -version
ffprobe -version
```

### Ubuntu/Debian

```bash
sudo apt-get update
sudo apt-get install -y ffmpeg
ffmpeg -version
ffprobe -version
```

A versão retornada pelo gerenciador pode variar conforme a data e a distribuição. Registre a versão realmente instalada no relatório de Sprint; não declare FFmpeg `9.1.0` instalado sem conferir. A referência de stack está em `docs/STACK.md`.

## 7. Audacity e Blender

Não instalar estes programas durante a Sprint 0, a menos que já estejam disponíveis ou sejam necessários para validar uma tarefa específica. O smoke test é 2D e não depende deles. Antes da fase de produção vocal, preparar Audacity; antes de criar modelos/rigs, preparar Blender conforme `docs/STACK.md`.

## 8. Instalação do projeto

Quando os pré-requisitos estiverem válidos, na raiz do repositório:

```bash
npm run setup
npm run typecheck
npm test
npm run render:smoke
npm run verify:smoke
```

O `npm install` inicial gera `package-lock.json`. Versione-o. Depois, a instalação reproduzível deve passar com:

```bash
npm ci
npm run verify
```

Se `npm install` informar peer-dependency conflict, não use `--force` nem `--legacy-peer-deps`. Registre o erro completo, investigue os peer ranges e proponha uma alteração documentada.

## Referências oficiais

- Node.js releases: https://nodejs.org/en/download
- Node.js release schedule: https://github.com/nodejs/Release
- fnm: https://github.com/Schniz/fnm
- FFmpeg downloads: https://ffmpeg.org/download.html
- Homebrew: https://brew.sh/
