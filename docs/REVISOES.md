# Revisões jogáveis — Chromium, 390×844, eventos de toque CDP
## Rodada 1 — ciclo completo, escolha ajudar
Resultado: personagem B, tom 3, cabelo franja; contrato 2 ervas, coleta das duas, goblin derrotado, Noah ajudado, saída pelo portal, venda, +20 durabilidade, aluguel R$ 260 quitado. Recarregamento confirmou escolha e aluguel; R$ 60 e 74 HP, 47 durabilidade, 50 XP. Nenhum pageerror.
Capturas de criação, quarto, guilda, contratos, combate, guerreiro, escolha, fuga, saída, mercado, aluguel e reabertura inspecionadas.
Cinco problemas prioritários e correções:
1. HUD de localização/objetivo cobria rosto da Maya → informações fora do canvas.
2. Dica de interação encobria saída/etiquetas → faixa de contexto acima dos controles.
3. A proximidade fazia inimigo e jogador virarem um só sprite → separação dos corpos e mobs.
4. Noah só aparecia em texto na selva, e o Guerreiro ficava distante demais → animação breve de fuga e Guerreiro visível/próximo na clareira.
5. Atendente aparecia armada, e botões de mochila/poção pequenos → sprites de civis desarmados, alvos de toque maiores.

## Rodada 2 — ciclo completo, escolha seguir sozinho
Resultado: as duas ervas e goblin coletados/derrotado; escolha sozinho e diálogo de Noah pós-incursão distintos; venda, conserto, aluguel quitado, recarregamento. R$ 60, 48 HP, 47 durabilidade, 50 XP. Nenhum pageerror.
Cinco problemas e correções:
1. Maya estava parcialmente fora do enquadramento no ponto inicial da guilda → câmera fixa com fit dos hubs e etiquetas maiores.
2. A faixa de objetivo variava de altura quando o texto quebrava → faixa fixa em duas linhas e ResizeObserver para o canvas.
3. A aproximação ao primeiro goblin causou perda excessiva de HP durante o teste por toque → dano 13→11, antecipação 680→820 ms, velocidade 77→72, raio de aggro 154→138.
4. Chegada dentro do brilho do portal → ponto de chegada deslocado para o norte; portal mais legível, com espiral e partículas.
5. Retratos ainda pareciam sprites de corpo inteiro e o mapa estava muito plano → retratos de busto, trilha curva, folhagem miúda e manchas de luz no solo.

## Rodada 3 — ciclo completo, escolha ajudar, balanceamento revisto
Resultado: 2 ervas, 1 goblin, contrato pago, Noah ajudado, fuga bem-sucedida, venda, reparo, aluguel. Ao reabrir: R$ 60, 78 HP, durabilidade 47, 50 XP, escolha e aparência intactas. Nenhum pageerror. O HP final melhorou de 48 (rodada 2) para 78 nesta trajetória após os ajustes. Não é uma medição de habilidade humana.
Cinco pontos finais a corrigir:
1. Fit dos hubs preservou rostos, mas o mapa ficou deslocado à esquerda pelo clamp da câmera → remover limites apenas nos hubs antes de centralizar.
2. Banner de item por cima do mundo encobria inimigo → faixa de notificação dentro do status, ícones de saque desenhados por código.
3. Brilho do portal encostava nos pés do jogador ao chegar → spawn mais ao norte e afastamento entre corpos aumentado.
4. Retratos de busto ficaram suaves/escalados e mensagem de aluguel dizia “primeiro dia” mesmo em dias posteriores → canvas de retrato 2x, texto independente do dia.
5. Validação do save precisava rejeitar atributos incompletos e inimigos inválidos; PWA precisava de ícones raster para instalação → validação ampliada, testes extras, ícones 192/512 gerados no build.

## Rodada 4 — regressão das revisões, escolha sozinho
Ciclo completo, aluguel pago e escolha salva; cenário centralizado, UI e retratos sem corte. Porém o jogador errou o goblin devido à orientação após a aproximação, gastando stamina sem acertar; a rota ainda pagou aluguel só com ervas (R$ 25 restantes). Corrigido: mira assistida apenas parado, para alvo próximo; movimento preserva o arco direcional. Escudo frontal do Guerreiro reduz dano. Também corrigido cartaz de aluguel que permaneceu "vencido" após quitação.
## Teste adicional — derrota/resgate e persistência intermediária
Navegador 390×844. Teclado D moveu 57 unidades. Coleta h1 e posição (303,643) sobreviveram à recarga dentro do portal. Coleta seguinte, decisão sozinho, derrota intencional: resgate dia 2, uma das duas ervas recuperada, 55 HP, escolha e saldo preservados. Venda, compra de poção de R$ 120, recuperação para 100 HP, descanso avançou para dia 3. Service worker controlava a página; recarga offline retomou o quarto, dia 3 e escolha. Cadência requestAnimationFrame ~60,6 fps no Chromium headless; não equivale à performance em iPhone real. Nenhum pageerror.

## Rodada 5 — confirmação final do combate e ciclo
Resultado: toque real em Chromium 390×844, personagem B tom 3/franja, dois itens coletados e goblin derrotado com 3 acertos e 3 desgaste, decisão ajudar, fuga, venda, reparo, R$ 260 de aluguel, R$ 60 restantes, HP 89, durabilidade 47, XP 50. Reabertura confirmou save, escolha e aparência; o cartaz mudou para QUITADO. Nenhum pageerror. Capturas de combate, Guerreiro, diálogo de Noah e quarto pós-save inspecionadas. Teste final exige explicitamente a derrota do goblin.
`npm test`: 17 testes passam. `npm run build`: TypeScript + Vite + ícones/PWA passam.
Limite: emulação Chromium, não hardware iOS/Safari físico; instalação iOS e FPS em aparelho real não verificados.

## Rodada 6 — v0.2.0, peso de combate (24/12/2026)
Diagnóstico jogando a v0.1.0: combate sem som, sem partículas e sem combo; HUD+controles ocupavam ~45% da tela; sem indicação de onde fica o objetivo na selva; aluguel quitado encerrava o ciclo do jogo; Maya/Noah/comerciante desenhavam por cima de balcões e bancos.
Correções: combo de 3 golpes com finalizador 1,5x (14/16/21 derruba o goblin de 40 HP), passo à frente ao atacar, partículas de impacto/morte/coleta, hitstop e vibração; som sintetizado via WebAudio com botão liga/desliga; seta roxa com distância até o objetivo/saída; HUD e controles compactados e identidade roxa do portal; aluguel semanal (vence 7 dias após pagar); apagar save pela mochila; NPCs reposicionados na frente dos móveis; textos flutuantes escalonados.
QA em Chromium emulado 390×844: criação → quarto → guilda por toque, combo completo matou o goblin (XP 18, presa coletada, durabilidade 27, HP intacto), mochila com som/reset, nenhum pageerror. `npm test`: 20 testes. Limite: som e vibração não validados em iPhone físico (vibração não existe no Safari iOS; o som depende do primeiro toque).

## Rodada 7 — v0.3.0, direção visual da série (24/12/2026)
A pedido do Thales, o jogo foi alinhado à instrução permanente da série: personagens de contorno escuro, cor chapada, olhos pequenos e mochila (Noah de camiseta marrom), cenários quentes de madeira/bege, selva profunda, cristal roxo e UI preto/branco/amarelo. QA em Chromium emulado 390×844: criador, quarto, guilda e combo completo (goblin morto, +18 XP, HP intacto), nenhum pageerror. Cores antigas de camiseta mantidas na lista para saves existentes continuarem válidos.
