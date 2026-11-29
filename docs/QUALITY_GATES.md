# Quality Gates

## Gate técnico

- versão Node/npm e dependências dentro do baseline;
- lockfile presente e `npm ci` aprovado;
- typecheck e testes aprovados;
- manifestos válidos;
- assets locais com licença/origem;
- render determinístico;
- MP4 final com resolução, FPS, codecs, sample rate e canais corretos;
- sem dependência de CDN.

## Gate vocal/linguístico

- bloco vocal com nota mínima 4/5 em todos os cinco critérios;
- nenhuma palavra-chave incompreensível;
- texto inglês conferido por tradução reversa;
- traduções aprovadas e timestamps alinhados à voz final;
- 16 idiomas presentes e sem overflow.

## Gate editorial

- hook compreensível no início;
- progressão narrativa clara;
- payoff coerente com a promessa;
- puzzle com tempo de observação justo;
- escolha interativa com consequência real, caso exista.

## Gate visual

- paleta/estética coerentes com PS1/32-bit + Tactical 2D;
- safe zones respeitadas;
- legendas legíveis em movimento e previews menores;
- score interno mínimo 8/10;
- três problemas mais graves identificados e corrigidos antes do render final.

## Regra de falha

Qualquer gate bloqueante falhou = não aprovar. Registrar causa, retornar à etapa responsável e repetir testes relacionados.
