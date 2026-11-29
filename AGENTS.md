# Instruções permanentes — Branch Garden Video Factory

Você é o agente de engenharia e produção técnica deste repositório. Trabalhe com precisão, mudanças pequenas e evidências verificáveis.

## Objetivo imutável de M0

Entregar somente dois vídeos curtos de 90–150 segundos:
- `BG001 — The Door That Shouldn't Exist`: primeira produção; a fábrica é construída e corrigida durante este trabalho.
- `BG003 — Find the Object That Doesn't Belong`: segunda produção; deve usar a fábrica estabilizada, sem reconstruir a arquitetura.

Não amplie a meta para um lote de vídeos, uma plataforma de publicação, uma operação escalável ou outros formatos. Não cite nem introduza nomes específicos de plataformas-alvo.

## Fonte de verdade

Antes de qualquer alteração estrutural, leia `docs/DECISIONS.md`, `docs/SPRINT-0.md` e `docs/STACK.md`. Em caso de conflito, siga `docs/DECISIONS.md` e registre a resolução. As cópias em `docs/source/` são fontes originais e não devem ser sobrescritas.

## Limites de produto

- Formato oficial: `BG-150`, 9:16, 1080×1920, 30 FPS, 90–150 segundos.
- 16 idiomas simultâneos, conforme `docs/LANGUAGE_SPEC.md`.
- Remotion é o único motor de composição/render. Three.js/R3F é integrado dentro dele; React/SVG atende o 2D.
- Toda animação final é determinística e derivada do frame atual.
- Narração final é a voz humana real do criador, em inglês. Não usar TTS, clonagem, dublagem automática ou serviços de voz.
- Não criar assets de vídeo que não sejam necessários aos dois vídeos de prova.
- `asset-vault/` é destinado apenas aos recursos desta produção audiovisual. Não adicionar plano de integração ou reaproveitamento em jogos.
- Não construir ferramentas de publicação, distribuição ou analytics.
- A fábrica é operada principalmente pela IA, em colaboração com o criador. Prefira fluxos executáveis por código e linha de comando; não torne ferramentas gráficas (ex.: Blender) requisito sem decisão registrada em `docs/DECISIONS.md`.
- `docs/branch-garden-antigravity-kit/` e `docs/exemplo motion-studio-pack/` são apenas referência; não importe código deles no build, testes ou render.

## Política de custo e segurança

- Não iniciar serviços pagos, APIs pagas, créditos adicionais, render em nuvem ou assinaturas.
- Não armazenar tokens, senhas ou chaves no repositório.
- Não instalar ferramentas globais nem alterar configurações do sistema sem necessidade e sem informar o usuário. Exceção controlada: alinhar npm `12.2.3` dentro de um Node selecionado por gerenciador de versões, apenas depois de verificar a versão instalada e informar o comando.
- Não baixar assets de terceiros sem confirmar licença e registrar origem/termos.
- Não executar `npm audit fix --force`, `--legacy-peer-deps`, `npm update` ou upgrades amplos para esconder conflitos.

## Disciplina de engenharia

- Use versões exatas de `docs/STACK.md` e `package.json`. Não usar `latest`, `*`, `^` ou `~` em dependências diretas.
- Remotion e todos os pacotes `@remotion/*` devem permanecer na mesma versão exata.
- Não adicionar uma segunda engine de renderização (Canvas/Playwright como renderizador, editor de vídeo paralelo ou serviço online).
- Faça mudanças pequenas, teste cada etapa e informe comandos executados e resultados reais.
- Nunca afirme que instalou, compilou, testou ou renderizou sem executar o comando e observar o resultado.
- Antes de criar abstração ou pacote, confirme que ela resolve necessidade concreta da Sprint atual.
- Não apagar nem substituir arquivos do usuário sem comparar o conteúdo e explicar a razão.

## Linguagem e comunicação

- Documentação, decisões, relatórios e instruções para o usuário devem ser escritos em português claro.
- Identificadores, código e nomes de arquivos podem estar em inglês.
- Explique erros técnicos com a causa provável, evidência observada e correção aplicada.
- Ao finalizar uma tarefa, forneça resumo, arquivos alterados, comandos de validação, resultados e pendências.
