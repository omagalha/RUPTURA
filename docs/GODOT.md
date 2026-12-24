# Plano de migração para Godot 4 (não implementado)
A separação atual permite trocar o cliente Phaser sem reescrever o balanceamento ou os IDs. Nenhum projeto Godot foi criado.
## Recursos (Resource)
- `data/items.json` → ItemDefinition.tres (id, nome, kind, value, damage, healing, raridade).
- `data/enemies.json` → EnemyDefinition.tres (HP, dano, velocidade, XP, range, windup, loot).
- `data/contracts.json` → ContractDefinition.tres (target, count, recompensa, XP, rank).
- `data/maps.json` → MapDefinition/PortalDefinition.tres (limites, spawn, anchors, inimigos, coleta).
- `data/dialogues.json` → DialogueDefinition ou tabela de tradução pt-BR; preservar as chaves.
IDs não devem mudar entre versões: old_sword, iron_sword, small_potion, goblin, goblin_warrior, f_botanica etc. Usar uma importação JSON única e validar referências. Os números continuam definidos no dado.
## Scenes e Nodes
- `World.ts` → quatro cenas reutilizando uma WorldBase: Room, Guild, Forest, Market. TileMapLayer ou sprites procedurais equivalentes; Camera2D, y_sort_enabled, Marker2D para anchors.
- Hunter.tscn: CharacterBody2D + sprites em camadas, AnimationTree/AnimatedSprite2D; aparência separada de stats. NPC usa o mesmo rig com equipamento opcional.
- Enemy.tscn: CharacterBody2D, telegraph Area2D, Hurtbox, barra de HP; dados por Resource. Timers para windup/recover/stun. Guerreiro como variante.
- Portal.tscn: Area2D, visual e partículas; Gatherable.tscn para erva/cristal. CanvasLayer com HUD, controles e Dialog/Creator/Inventory.
- UI touch via InputMap (move_left/right/up/down, attack, dodge, interact) e TouchScreenButton/Control; mapear teclado e joystick virtual às mesmas ações.
## Autoload
- GameState: estado serializável, versão 1, transição de cenas, contrato e incursão, escolha permanente de Noah. Não salvar Nodes.
- Rules: portar funções puras de `src/core/rules.ts`, `combat.ts` para GDScript/C# sem dependência de SceneTree. Maintenha a suíte de testes como referência.
- SaveService: ler/escrever JSON em user://ruptura-save.json com validação e escrita atômica. Aparência, atributos, escolhas preservados em objetos separados. Para migrar save web, exportar/importar JSON v1 via recurso futuro; não presumir acesso a localStorage do browser no Godot nativo.
- Catalog: carregar Resources tipados, verificar IDs e referências ao iniciar.
## Signals
- stats_changed(attributes), inventory_changed, contract_progress_changed, rent_changed, level_up(level).
- attack_started(direction), hit_landed(target, damage), entity_defeated(id), dodge_started, stamina_changed.
- item_collected(id), portal_entered(contract_id), portal_exited(result), rescued(result), dialogue_requested(id), choice_committed(id, value), save_completed.
UI escuta Signals e não altera estado diretamente; regras retornam resultado, Scene dispara os Signals. Pausar simulação durante diálogos sem pausar UI.
## Compatibilidade
Preservar esquema e versão nos arquivos, tabelas e saves. Conversão explícita de versão antes de iniciar jogo. Testar paridade de compra, aluguel, XP, arco de ataque, perda em resgate e escolhas; não portar as coordenadas físicas sem ajustar a escala de sprites.
