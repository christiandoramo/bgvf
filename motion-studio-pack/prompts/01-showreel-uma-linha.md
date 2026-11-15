# 01 · Showreel em uma linha (testa o MOTOR, não a ideia)

**Nível L1** do estudo: ~150 caracteres, 15–50 min. Ótimo para validar que sua instalação funciona. Não contém ideia — só mostra técnica.

## O prompt (original do estudo, 4 dos 9 posts usaram esta frase)
```text
make a dynamic 15-second motion graphics video that shows what an incredible motion designer you are, like it's your showreel for a résumé. go all out.
```
Versão PT:
```text
Faz um vídeo dinâmico de motion graphics de 15 segundos que mostre o quão incrível designer de motion você é, como se fosse o seu showreel para um currículo. Vá com tudo.
```

## Por que uma linha só funciona
| trecho | o que faz |
|---|---|
| **"showreel para um currículo"** | define um gênero com regras conhecidas: cortes rápidos, uma técnica nova por plano, o melhor trabalho primeiro |
| **"o quão incrível designer você é"** | o modelo vira o *assunto*: mostra técnicas em vez de explicar um produto. Não há fato para errar |
| **"15 segundos"** | curto o bastante para fechar numa passada, longo o bastante para 6–8 planos |
| **"vá com tudo"** | multiplicador de esforço (empilha com effort `xhigh`/`max`) |

## Com o Motion Studio (use assim)
```text
Use o Motion Studio. Faz um showreel de 15 segundos de motion graphics, 9:16, "o quão incrível motion designer você é". Cada plano com uma técnica diferente (tipografia cinética, grade de formas, UI que morfa, contador, logo). Som sintetizado nos beats a 120 BPM. Vá com tudo.
```
O agente deve: criar o projeto (`new.mjs --preset reel`), escrever shotlist, olhar a folha de contato, corrigir, renderizar.

## Variantes que funcionaram (padrões do estudo)
**Mais longo, com barra de som (padrão do @kloss_xyz, reel de 90 s com piano):**
```text
make a dynamic 16:9, 60-second motion graphics showreel that shows your real capabilities. S-tier sound design, no generic synth pads. Compose an original piano score and cut to it. Export 1080p MP4.
```
**Guardrail anti-"cara de IA" (padrão do @1littlecoder):**
```text
make a dynamic 10-second motion graphics video that introduces who you are as a motion designer. Avoid frames and text in the corners, the usual giveaways of AI-made video.
```
**História em vez de técnicas (padrão do @sonnylazuardi):**
```text
use your showreel energy, but tell a story: the history of [TEMA] from [INÍCIO] to [HOJE]. surprise me with the storyboard. 45 seconds, vertical 9:16.
```
**Persona de agência:**
```text
make a 30-second showreel as if you were a niche branding studio for startups. Create every graphic from scratch. One accent color. Every shot is a different technique.
```

## ⚠ Contaminação de briefing
Centenas de pessoas usaram a **mesma frase** e os vídeos "rimam" entre si (dataset athemeroy). Use como teste de setup e **siga em frente**: o que diferencia é referência própria + spec + loop de crítica.
