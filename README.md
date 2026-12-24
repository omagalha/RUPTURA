# RUPTURA — O primeiro portal
Vertical slice de ação RPG 2D para celular, no universo de Thales Magalhães. Phaser 3, TypeScript, Vite e PWA. Sem conta, backend nem API paga.
## Jogar
Crie um caçador. Interaja com Maya na guilda, escolha um contrato F, atravesse o portal, colete/combata, escolha como reagir a Noah, fuja do Guerreiro, venda o saque e pague o aluguel no quarto. O aluguel vence de novo a cada 7 dias. O progresso é gravado automaticamente neste navegador.

## v0.4.1 — o combate cobra atenção
`python tests/e2e_combat.py` mede o combate na build com um robô (`?qa` expõe a cena só para esse teste).
- Cada golpe é um toque; segurar não repete. Goblin que já armou o ataque não é interrompido.
- Esquiva perfeita (no último instante): câmera lenta curta, devolve stamina e abre contra-ataque de 2,5x que fura o escudo.
- Três goblins: bruto, cauteloso (capuz azul, recua) e arremessador (faixa vermelha; a pedra pode ser quebrada com a espada).
- Guerreiro baixa a guarda depois de errar (seta amarela).
- Narração da série em quatro momentos (`public/voz`), com legenda sincronizada em `src/game/voice.ts`.
- Incursões sorteadas por seed a partir da segunda, com mochila perdida ocasional.
- Economia: aluguel R$ 360, recompensas menores, cada incursão consome um dia, atraso retém metade das recompensas.

## v0.3.0 — direção visual da série
- Personagens redesenhados na gramática da série animada: contorno escuro grosso, cores chapadas, rosto redondo, olhos pequenos pretos, sobrancelhas expressivas, mochila com rolo, calça cargo e tênis. Noah de camiseta marrom, como na referência oficial nível 1; espada velha enferrujada apontada para baixo em repouso.
- Cenários quentes e chapados: parede bege, piso de madeira, placas pretas com texto amarelo; selva verde profunda com trilha de terra e cristal roxo do portal.
- Interface preto/branco/amarelo das legendas da série, com o roxo do portal como acento. O criador de caçador virou folha de modelo bege.
- Alcance do golpe e mira assistida ampliados para o terceiro golpe do combo conectar mesmo após o empurrão do segundo.

## v0.2.0 — peso de combate
- Combo de 3 golpes: o terceiro é o finalizador (1,5x de dano, mais empurrão, hitstop e partículas). Atacar dá um passo à frente, então o golpe conecta.
- Som 100% sintetizado via WebAudio (golpe, dano, coleta, moeda, portal, level up) — nenhum arquivo de áudio. Botão de som no HUD e na mochila.
- Seta roxa com distância até o objetivo do contrato (ou até a saída, quando concluído), vaga-lumes do portal na selva e câmera com lookahead.
- HUD e controles mais baixos: mais tela para o mundo. Identidade roxa do portal.
- Aluguel semanal, opção de apagar o save e recomeçar (mochila) e vibração em golpes/dano onde o aparelho suporta.
- Celular: joystick, ataque, esquiva, interação, mochila e poção.
- Teclado: WASD/setas, J/Espaço (ataque), K/Shift (esquiva), E (interagir).
- A tela não é um MMORPG; os dados ficam no dispositivo. Limpar armazenamento do navegador remove o save.
## Desenvolvimento
```sh
npm ci
npm test
npm run build
npm run dev
```
`npm run build` valida TS, compila o Vite, gera ícones e service worker com cache versionado. Vercel usa framework Vite, build npm run build e output dist. Sem variáveis de ambiente.
## Organização
- `src/core`: regras puras, tipos, geometria do combate, inventário, economia, dias e save.
- `data`: definições em JSON, IDs estáveis.
- `src/game`: câmera, input, visual procedural, interface e integração.
- `docs`: plano, decisões, relatórios de revisão e migração futura Godot.
## Teste navegador
O script opcional `tests/e2e_mobile.py` usa Python + Playwright e Chromium para jogar a versão compilada em 390×844 via eventos touch CDP. Ex.: `python tests/e2e_mobile.py r1 help`. Instale Playwright/Chromium no ambiente de QA (não é dependência do jogo). Opcional `CHROMIUM_PATH` para binário alternativo. Capturas em test-results/; não altera save por injeção nem usa cheats.

O script `python tests/e2e_rescue.py rescue` testa teclado, save intermediário, derrota/resgate, poção, descanso e recarga offline. Capturas em test-results/.
