# opencode · Ollama · LM Studio (IA local, modo A)

Dá para usar o pack com **IA local** (tema do seu canal!) via um agente de terminal que fale com o seu servidor local:

- **opencode** (lê `AGENTS.md`): configure o provedor para `http://localhost:11434/v1` (Ollama) ou `http://localhost:1234/v1` (LM Studio) no `opencode.json`, escolha o modelo e rode `opencode` dentro da pasta.
- **Ollama:** `ollama pull <modelo de código com bom contexto>` (ex.: família Qwen-Coder, DeepSeek-Coder, GPT-OSS); contexto ≥ 32k.
- **LM Studio:** ligue o servidor local e aponte o agente para ele.

## Expectativas realistas
| tamanho do modelo | o que esperar |
|---|---|
| ≤ 8B | cenas simples copiadas de `examples/`; erra coordenadas; use rascunhos e `check` a cada passo |
| 14–32B | showreels e shorts cinéticos razoáveis, com loop de crítica |
| ≥ 70B / nuvem | explainers com personagens, quase no nível dos modelos pagos |

## Como ajudar o modelo local
- **Dê o exemplo mais próximo** (`examples/…`) e peça "adapte", em vez de "crie do zero".
- **Cenas curtas** (2–4 s) uma por vez; rode `snap` entre elas.
- Resuma regras: cole só `AGENTS.md` §1 + `docs/api.md` (as seções Film/M/D) para economizar contexto.
- **Visão:** se o modelo não lê imagens, use `check.mjs --json` e descreva o frame você mesmo; ou use um modelo com visão só para a crítica.
- Para o canal: ótimo conteúdo "mesmo vídeo com IA paga vs. IA local" usando este pack.
