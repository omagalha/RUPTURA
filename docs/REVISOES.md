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
