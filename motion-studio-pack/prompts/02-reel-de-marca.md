# 02 · Reel de marca / produto (nível L2)

Três linhas extras fizeram a diferença no caso do Tony Dinh (reel que custaria ~US$ 1.000 numa agência, feito em < 30 min): **a URL do produto**, **"use screenshots/logo/assets reais"** e **"precisa ter música"**. O agente vai ao site e junta os assets sozinho.

## Template
```text
Use o Motion Studio. Faz um vídeo dinâmico de [20] segundos para [PRODUTO] ([URL]), com a energia de um showreel de motion designer. Vá com tudo.

ASSETS
- Visite o site com o Playwright. Use screenshots reais, o logo real, as cores reais e a fonte real (ou a mais próxima). Salve tudo em ./assets e LISTE o que achou antes de animar.
- Nunca redesenhe a UI do produto de memória. Recorte e anime a coisa real (Film.image + g.drawImage).

HISTÓRIA (um beat de 2 a 4 s cada)
1. Gancho: o problema em 5 palavras de tipografia cinética gigante.
2. O produto aparece: a UI se monta pedaço por pedaço.
3. Três funcionalidades, cada uma um momento de UI com um cursor fazendo uma ação real.
4. Um número que prova que funciona: [MÉTRICA].
5. Logo + [CTA].

SOM
- Música original, 120 BPM, sintetizada no motor. Cliques de UI e whooshes nas transições, tudo na grade de beats.

FORMATO: 1080x1920 (9:16) primeiro; depois 1:1 e 16:9 a partir da MESMA linha do tempo (layout por função, reenquadrando tipo e UI — nunca cortar um 16:9 para vertical).
Antes do render completo, me mostre a folha de contato com um frame por beat.
```

## Regras que o agente deve seguir aqui
- **Uma sessão por marca.** Na 2ª peça (ex.: anúncio depois do reel) o motor, o sintetizador e o export já existem — sai mais rápido.
- **Chaves de API (ElevenLabs etc.) só em `.env`**: escreva "a chave do ElevenLabs está em ELEVENLABS_API_KEY no .env". Nunca cole chave no prompt.
- **Mascote falante** (modelo do @achxvi: música + mascote em qualquer estilo + features + oferta no final + qualquer idioma + até 3 edições): use `D.character` ou desenhe um mascote próprio em código; voz por `tools/voice.py`.
- Nada de logo/marca que o usuário não forneceu ou não autorizou.

## Como virar renda (ideia do estudo)
Skill + loop de crítica = entregar em uma tarde o que antes custava ~US$ 1.000. Ofereça: música, mascote, features, oferta final, qualquer idioma, até 3 edições.
