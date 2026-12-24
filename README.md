# RUPTURA — O primeiro portal
Vertical slice de ação RPG 2D para celular, no universo de Thales Magalhães. Phaser 3, TypeScript, Vite e PWA. Sem conta, backend nem API paga.
## Jogar
Crie um caçador. Interaja com Maya na guilda, escolha um contrato F, atravesse o portal, colete/combata, escolha como reagir a Noah, fuja do Guerreiro, venda o saque e pague o aluguel no quarto. O progresso é gravado automaticamente neste navegador.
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
