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
