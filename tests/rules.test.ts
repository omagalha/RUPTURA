import {describe,it,expect} from 'vitest';
import * as r from '../src/core/rules';
const portal=()=>{const s=r.createSave('Teste');r.moveZone(s,'guild');r.acceptContract(s,'f_botanica');r.startPortal(s);return s;};
describe('caçador e combate',()=>{
 it('começa pobre e sem bônus',()=>{const s=r.createSave('Caçador');expect(s.attributes).toEqual({level:1,xp:0,hp:100,maxHp:100,stamina:100,cash:180,durability:30});expect(r.rentBalance(s)).toBe(260);});
 it('custos, desgaste e regeneração',()=>{const s=portal();expect(r.attackCost(s)).toBe(true);expect(s.attributes.stamina).toBe(84);r.wear(s);expect(s.attributes.durability).toBe(29);r.regenerate(s,1);expect(s.attributes.stamina).toBe(100);s.attributes.durability=0;expect(r.attackCost(s)).toBe(false);});
 it('esquiva exige stamina',()=>{const s=portal();for(let i=0;i<4;i++)expect(r.dodgeCost(s)).toBe(true);expect(r.dodgeCost(s)).toBe(false);});
 it('xp lento e subida de nível',()=>{const s=portal();expect(r.gainXP(s,99)).toBe(0);expect(r.gainXP(s,1)).toBe(1);expect(s.attributes.level).toBe(2);});
});
describe('ciclo',()=>{
 it('não duplica coleta nem recompensa; vende e paga aluguel',()=>{const s=portal();expect(r.collect(s,'h1','forest_herb')).toBe(true);expect(r.collect(s,'h1','forest_herb')).toBe(false);r.collect(s,'h2','forest_herb');expect(r.exitPortal(s)?.reward).toBe(95);expect(r.exitPortal(s)).toBeNull();expect(r.sellAll(s)).toBe(50);expect(s.attributes.cash).toBe(325);expect(r.payRent(s)).toBe(true);expect(r.payRent(s)).toBe(false);expect(s.attributes.cash).toBe(65);});
 it('contrato não cumprido não paga',()=>{const s=portal();expect(r.exitPortal(s)?.reward).toBe(0);});
 it('resgate perde parte do saque e dia, não apaga personagem',()=>{const s=portal();r.collect(s,'h1','forest_herb');r.collect(s,'h2','forest_herb');r.dealDamage(s,100);expect(r.exitPortal(s,true)?.lost).toBe(1);expect(s.day).toBe(2);expect(s.inventory.forest_herb).toBe(1);expect(s.attributes.hp).toBe(55);});
 it('noah escolhas persistem',()=>{for(const c of ['help','alone'] as const){const s=portal();expect(r.chooseNoah(s,c)).toBe(true);expect(r.chooseNoah(s,c==='help'?'alone':'help')).toBe(false);expect(r.deserialize(r.serialize(s))?.choices.noah).toBe(c);}});
 it('compra/conserto/pocao e limites',()=>{const s=portal();expect(r.repair(s)).toBe(true);expect(s.attributes.durability).toBe(50);expect(r.buyPotion(s)).toBe(true);expect(r.usePotion(s)).toBe(false);r.dealDamage(s,70);expect(r.usePotion(s)).toBe(true);expect(s.attributes.hp).toBe(80);expect(r.buySword(s)).toBe(false);});
 it('save inválido e versão não suportada',()=>{expect(r.deserialize('{')).toBeNull();expect(r.deserialize('{"version":2}')).toBeNull();expect(r.deserialize(r.serialize(portal()))?.portal?.enemies.g1.hp).toBe(40);});
});
import {withinArc,evadeHit} from '../src/core/combat';
it('arco de ataque não acerta atrás nem fora do alcance',()=>{expect(withinArc({x:0,y:0},{x:60,y:0},{x:1,y:0})).toBe(true);expect(withinArc({x:0,y:0},{x:-60,y:0},{x:1,y:0})).toBe(false);expect(withinArc({x:0,y:0},{x:100,y:0},{x:1,y:0})).toBe(false);expect(evadeHit({x:0,y:0},{x:20,y:0},50,true)).toBe(true);});
it('valida estrutura do save, inclusive HP, stamina e estado de incursão',()=>{const s=portal();const malformed=JSON.parse(r.serialize(s));malformed.attributes={};expect(r.deserialize(JSON.stringify(malformed))).toBeNull();const bad=JSON.parse(r.serialize(s));bad.portal.enemies.g1.hp=-1;expect(r.deserialize(JSON.stringify(bad))).toBeNull();const another=JSON.parse(r.serialize(s));another.attributes.stamina=101;expect(r.deserialize(JSON.stringify(another))).toBeNull();});
it('salva o estado de inimigos, dinheiro, desgaste e coleta sem arredondar stamina',()=>{const s=portal();s.attributes.stamina=63.25;s.portal!.enemies.g1.hp=12;r.collect(s,'h1','forest_herb');const back=r.deserialize(r.serialize(s))!;expect(back.portal!.enemies.g1.hp).toBe(12);expect(back.portal!.collected).toEqual(['h1']);expect(back.attributes.stamina).toBe(63.25);});
it('espada própria custa vários contratos, não é bônus inicial',()=>{const s=r.createSave('Caçador');expect(r.buySword(s)).toBe(false);s.attributes.cash=520;expect(r.buySword(s)).toBe(true);expect(s.attributes.cash).toBe(0);expect(s.attributes.durability).toBe(100);expect(r.weaponDamage(s)).toBe(22);expect(r.buySword(s)).toBe(false);});
it('dormir restaura HP, avança dia e não apaga dívida',()=>{const s=r.createSave('Caçador');r.dealDamage(s,40);expect(r.sleep(s)).toBe(true);expect(s.day).toBe(2);expect(s.attributes.hp).toBe(100);expect(r.rentBalance(s)).toBe(260);expect(r.graceDays(s)).toBe(1);});
import {shieldDamage} from '../src/core/combat';
it('escudo do guerreiro reduz dano frontal, não dano pelas costas',()=>{expect(shieldDamage(14,true)).toBe(3);expect(shieldDamage(14,false)).toBe(14);});
it('os outros dois contratos verificam alvo correto e pagam uma única vez',()=>{for(const c of ['f_limpeza','f_cristal']){const s=r.createSave('Teste');r.moveZone(s,'guild');expect(r.acceptContract(s,c)).toBe(true);r.startPortal(s);if(c==='f_limpeza'){r.kill(s,'g1','goblin');r.kill(s,'g2','goblin');}else r.collect(s,'c1','raw_crystal');const {contract,count}=r.contractProgress(s);expect(count).toBe(contract?.count);expect(r.exitPortal(s)?.reward).toBe(c==='f_limpeza'?150:125);expect(r.exitPortal(s)).toBeNull();}});

import {comboMultiplier,comboKnockback} from '../src/core/combat';
describe('v0.2 combo e aluguel semanal',()=>{
 it('combo de 3 golpes culmina no finalizador',()=>{
  expect(comboMultiplier(0)).toBe(1);
  expect(comboMultiplier(1)).toBeCloseTo(1.15);
  expect(comboMultiplier(2)).toBe(1.5);
  expect(comboKnockback(2)).toBeGreaterThan(comboKnockback(0));
  // goblin de 40 HP cai em 3 golpes de espada velha (14/16/21)
  const hits=[0,1,2].map(step=>Math.round(14*comboMultiplier(step)));
  expect(hits).toEqual([14,16,21]);
  expect(hits.reduce((a,b)=>a+b,0)).toBeGreaterThanOrEqual(40);
 });
 it('aluguel quitado vence de novo 7 dias depois',()=>{
  const s=r.createSave('Teste');s.attributes.cash=600;
  expect(r.payRent(s)).toBe(true);
  expect(r.rentBalance(s)).toBe(0);
  expect(r.nextRentDay(s)).toBe(8);
  for(let i=0;i<6;i++)r.sleep(s);
  expect(s.day).toBe(7);
  expect(r.rentBalance(s)).toBe(0);
  r.sleep(s);
  expect(s.day).toBe(8);
  expect(r.rentBalance(s)).toBe(260);
  expect(r.graceDays(s)).toBe(3);
  expect(r.payRent(s)).toBe(true);
  expect(r.nextRentDay(s)).toBe(15);
 });
 it('aluguel atrasado não renova sozinho ao dormir',()=>{
  const s=r.createSave('Teste');
  for(let i=0;i<9;i++)r.sleep(s);
  expect(r.rentBalance(s)).toBe(260);
  expect(r.graceDays(s)).toBe(0);
 });
});
