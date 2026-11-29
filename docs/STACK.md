# Stack fixado — referência técnica em 29/11/2026

## Princípios

- Fixar versões diretas sem `^` nem `~`.
- Gerar `package-lock.json` pelo npm no ambiente-alvo e versioná-lo.
- Instalações reproduzíveis posteriores devem usar `npm ci`.
- Não misturar versões de pacotes `@remotion/*`.
- Não usar versões alpha, beta, canary ou nightly em produção.
- Atualização exige motivação, revisão das notas de versão, análise de peers, ADR e execução de todo o conjunto de testes.

## Runtime e pacotes

| Componente | Versão fixada | Papel / observação |
|---|---:|---|
| Node.js | `26.13.x` | Active LTS na data desta revisão. `.nvmrc`, `.node-version` e `.tool-versions` (asdf, D-017) fixam `26.13.0`; patch security (ex.: `26.13.1`) pode ser adotado por decisão documentada. |
| npm | `12.2.3` | Package manager esperado; verificar versão entregue pela instalação Node. |
| React | `19.3.1` | Base UI/Remotion. |
| React DOM | `19.3.1` | Deve acompanhar React. |
| Remotion | `4.0.547` | Composição e render. |
| `@remotion/cli` | `4.0.547` | CLI Studio/render. |
| `@remotion/renderer` | `4.0.547` | API de render, se usada diretamente. |
| `@remotion/three` | `4.0.547` | Integração Three/R3F; versão alinhada aos demais pacotes Remotion. |
| Three.js | `0.187.0` | Cena 3D. |
| `@react-three/fiber` | `9.8.2` | Integração declarativa React/Three. |
| TypeScript | `7.0.2` | Compilação e checagem estática. |
| Zod | `4.6.7` | Validação de manifestos/dados. |
| Vite | `8.4.0` | Dependência de infraestrutura do Vitest; não é renderer nem dev server audiovisual. |
| Vitest | `5.1.2` | Testes automatizados. |
| `@types/node` | `26.6.11` | Tipos Node. |
| `@types/react` | `19.3.3` | Tipos React. |
| `@types/react-dom` | `19.3.0` | Tipos React DOM. |
| `@types/three` | `0.187.0` | Tipos TypeScript compatíveis com Three.js `0.187.0`. |

### Ferramentas locais externas ao npm

| Ferramenta | Versão de referência | Obrigatoriedade |
|---|---:|---|
| FFmpeg | `9.1.0` | Necessário para inspeção e pós-processamento local. |
| FFprobe | distribuído com FFmpeg `9.1.0` | Necessário para validar streams e metadados do MP4. |
| Audacity | `4.0.2` | Ferramenta de edição vocal; pode ser instalado na fase vocal, mas deve estar pronto antes de gravar/editar o master. |
| Blender | `5.2.5 LTS` | Não é requisito da Sprint 0. O README atual pede para não usar Blender; uso futuro depende da decisão pendente (ambiguidade 4 em `docs/DECISIONS.md`). |

### Ferramentas opcionais posteriores

- Playwright `1.65.1`: apenas automação auxiliar de inspeção/screenshot se houver necessidade. Não é renderer e não é requisito para a Sprint 0.

## Comandos de instalação npm

Os pacotes essenciais estão declarados em `package.json`. Para instalar explicitamente os pacotes base (somente em caso de reconstrução manual da configuração):

```bash
npm install --save-exact remotion@4.0.547 react@19.3.1 react-dom@19.3.1 zod@4.6.7 three@0.187.0 @react-three/fiber@9.8.2 @remotion/three@4.0.547
npm install --save-dev --save-exact @remotion/cli@4.0.547 @remotion/renderer@4.0.547 typescript@7.0.2 vite@8.4.0 vitest@5.1.2 @types/node@26.6.11 @types/react@19.3.3 @types/react-dom@19.3.0 @types/three@0.187.0
```

Não execute estes comandos se `package.json` já tiver as dependências. Normalmente basta `npm install` na instalação inicial ou `npm ci` quando já existir lockfile.

## Browser usado pelo Remotion

Depois de instalar dependências, execute:

```bash
npx remotion browser ensure
```

O comando instala o Chrome Headless Shell com correções usadas pelo Remotion. Não fixe um Chrome externo sem motivo.

## Compatibilidade e licenças

- A documentação Remotion informa que `remotion` e todos os pacotes `@remotion/*` devem estar alinhados na mesma versão. A versão React 19 é suportada a partir de Remotion 4; a documentação de atualização também indica R3F 9 como a linha de integração.
- O Free License do Remotion se aplica a indivíduos e organizações/equipes de até três pessoas (sujeito aos termos). Confirmar elegibilidade antes de produção; não presumir que Remotion seja open source.
- Remotion não licencia automaticamente patentes de codecs H.264/AAC. O usuário deve verificar as obrigações legais aplicáveis ao seu caso e jurisdição.
- Registre as licenças de fontes, modelos, texturas, músicas e SFX no asset registry.

## Política para atualizar

1. Identificar necessidade, vulnerabilidade ou incompatibilidade real.
2. Consultar documentação oficial/changelog e peer dependencies.
3. Propor a versão e impactos ao usuário quando a alteração tocar arquitetura/custo.
4. Alterar pins exatos e reinstalar sem flags que ignorem peer conflicts.
5. Executar `npm ci`, `npm run typecheck`, `npm test`, `npm run render:smoke` e `npm run verify:smoke`.
6. Atualizar este documento e registrar decisão em `docs/DECISIONS.md`.

## Fontes oficiais consultadas

- Node.js release schedule: https://github.com/nodejs/Release
- Node.js releases: https://nodejs.org/about/previous-releases
- Remotion package alignment: https://www.npmjs.com/package/@remotion/cli
- Remotion + React 19: https://convert.remotion.dev/docs/react-19
- React versions: https://react.dev/versions
- Three.js: https://www.npmjs.com/package/three
- Tipos Three.js: https://www.npmjs.com/package/@types/three
- React Three Fiber: https://www.npmjs.com/package/@react-three/fiber
- Zod: https://www.npmjs.com/package/zod
- Vitest: https://www.npmjs.com/package/vitest
- Vite supported versions: https://vite.dev/releases
- FFmpeg releases: https://www.ffmpeg.org/download.html
- Audacity changelog: https://www.audacityteam.org/changelog/
- Blender releases: https://www.blender.org/releases/
- Remotion license/pricing: https://www.remotion.dev/docs/license/pricing
- Remotion terms: https://www.remotion.dev/docs/terms

As versões acima foram consultadas em 29/11/2026. Registre no relatório de Sprint a versão efetivamente instalada; os pins do arquivo não substituem a verificação do lockfile/árvore npm.
