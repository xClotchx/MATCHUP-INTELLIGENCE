// src/services/ddragon.ts

export interface ChampionSpell {
  id: string;
  name: string;
  description: string;
  cooldownBurn: string;
}

export interface DetailedChampion extends Champion {
  spells?: ChampionSpell[];
  partype?: string;
}

export interface Champion {
  id: string;
  name: string;
  iconUrl: string;
  tags: string[];
  info: { attack: number; defense: number; magic: number; difficulty: number };
  stats: { hp: number; armor: number; spellblock: number; attackdamage: number };
}

export interface DynamicMatchupDetails {
  winRate: number;
  difficulty: number;
  difficultyText: string;
  difficultyColor: 'green' | 'yellow' | 'red';
  tips: string[];
  recommendedItems: { name: string; description: string; iconUrl: string }[];
  powerSpikes: {
    level6: string;
    mythicItem: string;
    lateGame: string;
  };
}

export type Lane = 'ALL' | 'TOP' | 'JG' | 'MID' | 'ADC' | 'SUPP';

interface RawChampionData {
  id: string;
  name: string;
  tags: string[];
  info: { attack: number; defense: number; magic: number; difficulty: number };
  stats: { hp: number; armor: number; spellblock: number; attackdamage: number };
  image: { full: string };
}

interface RawSpellData {
  id: string;
  name: string;
  description: string;
  cooldownBurn: string;
}

interface RawItemData {
  name: string;
  plaintext?: string;
  description: string;
  gold: { total: number; purchasable: boolean };
  into?: string[];
  tags?: string[];
  stats?: Record<string, number>;
  image: { full: string };
  maps?: Record<string, boolean>;
  requiredChampion?: string;
  requiredAlly?: string;
  inStore?: boolean;
  hideFromAll?: boolean;
}

export async function getLatestVersion(): Promise<string> {
  const res = await fetch('https://ddragon.leagueoflegends.com/api/versions.json');
  const versions: string[] = await res.json();
  return versions[0];
}

export async function getAllChampions(version: string): Promise<Champion[]> {
  const res = await fetch(
    `https://ddragon.leagueoflegends.com/cdn/${version}/data/es_MX/champion.json`
  );
  const data = await res.json();
  const rawChamps = Object.values(data.data) as RawChampionData[];

  return rawChamps
    .map((champ) => ({
      id: champ.id,
      name: champ.name,
      tags: champ.tags,
      info: champ.info,
      stats: champ.stats,
      iconUrl: `https://ddragon.leagueoflegends.com/cdn/${version}/img/champion/${champ.image.full}`,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function filterChampionsByLane(champions: Champion[], lane: Lane): Champion[] {
  if (lane === 'ALL') return champions;

  return champions.filter((champ) => {
    switch (lane) {
      case 'TOP':
        return champ.tags.includes('Fighter') || champ.tags.includes('Tank');
      case 'JG':
        return champ.tags.includes('Fighter') || champ.tags.includes('Assassin') || champ.tags.includes('Tank');
      case 'MID':
        return champ.tags.includes('Mage') || champ.tags.includes('Assassin');
      case 'ADC':
        return champ.tags.includes('Marksman');
      case 'SUPP':
        return champ.tags.includes('Support') || champ.tags.includes('Tank');
      default:
        return true;
    }
  });
}

export async function getChampionDetails(version: string, champId: string): Promise<DetailedChampion | null> {
  try {
    const res = await fetch(
      `https://ddragon.leagueoflegends.com/cdn/${version}/data/es_MX/champion/${champId}.json`
    );
    if (!res.ok) return null;
    const data = await res.json();
    const champData = data.data[champId];

    return {
      id: champData.id,
      name: champData.name,
      iconUrl: `https://ddragon.leagueoflegends.com/cdn/${version}/img/champion/${champData.image.full}`,
      tags: champData.tags,
      info: champData.info,
      stats: champData.stats,
      partype: champData.partype,
      spells: champData.spells.map((s: RawSpellData) => ({
        id: s.id,
        name: s.name,
        description: s.description.replace(/<[^>]*>?/gm, ''),
        cooldownBurn: s.cooldownBurn,
      })),
    };
  } catch {
    return null;
  }
}

export async function getRealWinrate(myChampId: string, enemyChampId: string): Promise<number> {
  try {
    const res = await fetch(`/api/winrate?myChamp=${myChampId}&enemyChamp=${enemyChampId}`);
    if (!res.ok) return 50.0;
    const data = await res.json();
    return typeof data.winRate === 'number' ? data.winRate : 50.0;
  } catch {
    return 50.0;
  }
}

function isValidSRItem(item: RawItemData): boolean {
  if (!item.gold || !item.gold.purchasable || item.gold.total < 2500) return false;
  if (item.into && item.into.length > 0) return false;
  if (item.inStore === false || item.hideFromAll === true) return false;
  if (item.maps && item.maps['11'] !== true) return false;
  if (item.requiredChampion || item.requiredAlly) return false;

  const tags = item.tags || [];
  const text = ((item.plaintext || '') + ' ' + item.description).toLowerCase();

  if (tags.includes('Boots') || tags.includes('Consumable') || tags.includes('Trinket') || tags.includes('Jungle') || tags.includes('Lane')) {
    return false;
  }

  if (text.includes('masterwork') || text.includes('obra maestra') || text.includes('gangplank') || text.includes('quickcharge')) {
    return false;
  }

  return true;
}

type StrictArchetype = 'MARKSMAN' | 'MAGE' | 'ASSASSIN' | 'BRUISER' | 'TANK';

function getStrictArchetype(champ: Champion): StrictArchetype {
  const tags = champ.tags || [];
  const isMage = tags.includes('Mage') || champ.info.magic > champ.info.attack;
  const isTank = tags.includes('Tank') || champ.info.defense >= 7;
  const isMarksman = tags.includes('Marksman');
  const isAssassin = tags.includes('Assassin');
  const isFighter = tags.includes('Fighter');

  if (isMarksman) return 'MARKSMAN';
  if (isAssassin) return 'ASSASSIN';
  if (isMage && !isFighter) return 'MAGE';
  if (isTank && !isFighter) return 'TANK';
  if (isFighter || isTank) return 'BRUISER';
  
  return champ.info.magic > champ.info.attack ? 'MAGE' : 'BRUISER';
}

/**
 * Motor robusto con garantía de entrega para asegurar que ningún campeón se quede sin ítems
 */
async function getDynamicRecommendedItems(
  myChamp: Champion,
  enemyChamp: Champion,
  version: string
): Promise<{ name: string; description: string; iconUrl: string }[]> {
  try {
    const res = await fetch(`https://ddragon.leagueoflegends.com/cdn/${version}/data/es_MX/item.json`);
    if (!res.ok) return [];
    
    const data = await res.json();
    const itemsData: Record<string, RawItemData> = data.data;

    const archetype = getStrictArchetype(myChamp);
    const enemyTags = enemyChamp.tags || [];
    const isEnemyTank = enemyTags.includes('Tank') || enemyChamp.info.defense >= 6;

    let scoredItems: { id: string; item: RawItemData; score: number }[] = [];

    // Primera pasada: Filtrado estricto por clase
    for (const [id, item] of Object.entries(itemsData)) {
      if (!isValidSRItem(item)) continue;

      const text = ((item.plaintext || '') + ' ' + item.description).toLowerCase();
      const tags = item.tags || [];

      let score = 10;

      const isAp = text.includes('poder de habilidad') || text.includes('ap') || tags.includes('SpellDamage');
      const isAd = text.includes('daño de ataque') || text.includes('ad') || tags.includes('Damage');
      const isHealth = text.includes('vida') || tags.includes('Health');
      const isArmorOrMr = text.includes('armadura') || text.includes('resistencia mágica') || tags.includes('Armor') || tags.includes('SpellBlock');
      const isCritOrAs = tags.includes('CriticalStrike') || tags.includes('AttackSpeed') || text.includes('crítico');
      const isLethality = text.includes('letalidad') || tags.includes('ArmorPenetration');

      if (archetype === 'MARKSMAN') {
        if (!isAd && !isCritOrAs) continue;
        if (isAp || (isArmorOrMr && !isHealth)) continue;
        score += isCritOrAs ? 50 : 30;
      } 
      else if (archetype === 'MAGE') {
        if (!isAp) continue;
        if (isAd || isLethality) continue;
        score += 60;
      } 
      else if (archetype === 'ASSASSIN') {
        if (!isAd && !isLethality) continue;
        if (isAp) continue;
        score += isLethality ? 50 : 30;
      } 
      else if (archetype === 'BRUISER') {
        if (!isAd && !isHealth) continue;
        if (isAp || isCritOrAs) continue;
        score += isHealth ? 40 : 25;
      } 
      else if (archetype === 'TANK') {
        if (!isArmorOrMr && !isHealth) continue;
        if (isAp || isCritOrAs || isLethality) continue;
        score += isArmorOrMr ? 50 : 30;
      }

      // Plus contra rivales tanques o de escalado
      if (isEnemyTank && (text.includes('penetración') || text.includes('vida máxima') || text.includes('dominik') || text.includes('bastón') || text.includes('tormento'))) {
        score += 35;
      }

      scoredItems.push({ id, item, score });
    }

    // Mecanismo de seguridad: Si el filtro estricto deja muy pocos elementos, relajamos restricciones de compatibilidad base
    if (scoredItems.length < 3) {
      scoredItems = [];
      for (const [id, item] of Object.entries(itemsData)) {
        if (!isValidSRItem(item)) continue;
        const text = ((item.plaintext || '') + ' ' + item.description).toLowerCase();
        let score = 20;

        if (archetype === 'MAGE' && text.includes('poder de habilidad')) score += 50;
        else if (archetype === 'MARKSMAN' && (text.includes('daño de ataque') || text.includes('crítico'))) score += 50;
        else if (archetype === 'ASSASSIN' && text.includes('daño de ataque')) score += 50;
        else if (archetype === 'TANK' && (text.includes('armadura') || text.includes('vida'))) score += 50;
        else if (archetype === 'BRUISER' && (text.includes('vida') || text.includes('daño de ataque'))) score += 50;

        scoredItems.push({ id, item, score });
      }
    }

    scoredItems.sort((a, b) => b.score - a.score);

    const finalSelection: RawItemData[] = [];
    const usedNames = new Set<string>();

    for (const entry of scoredItems) {
      if (!usedNames.has(entry.item.name)) {
        usedNames.add(entry.item.name);
        finalSelection.push(entry.item);
        if (finalSelection.length === 3) break;
      }
    }

    return finalSelection.map((item) => {
      const cleanDesc = item.plaintext || item.description.replace(/<[^>]*>?/gm, '').trim();
      return {
        name: item.name,
        description: cleanDesc.length > 70 ? `${cleanDesc.substring(0, 70)}...` : cleanDesc,
        iconUrl: `https://ddragon.leagueoflegends.com/cdn/${version}/img/item/${item.image.full}`,
      };
    });
  } catch (error) {
    console.error('Error calculando items de daño dinámicos:', error);
    return [];
  }
}

function generateGameplayTips(myChamp: DetailedChampion, enemyChamp: DetailedChampion): string[] {
  const tips: string[] = [];
  const enemyQ = enemyChamp.spells?.[0];
  const enemyW = enemyChamp.spells?.[1];
  const enemyE = enemyChamp.spells?.[2];

  if (enemyChamp.partype === 'Energía') {
    tips.push(`${enemyChamp.name} utiliza Energía. Forza intercambios largos cuando falle su ${enemyQ?.name || 'Q'} para dejarlo sin recursos.`);
  } else if (enemyChamp.partype === 'Ninguno' || enemyChamp.partype === 'Sin Maná') {
    tips.push(`${enemyChamp.name} no consume maná. Evita el desgaste de pokeo lento e inicia peleas cortas con tu combo completo.`);
  } else {
    tips.push(`Controla la barra de maná de ${enemyChamp.name}. Si baja del 30%, no podrá realizar su combo completo de escape o burst.`);
  }

  if (enemyW) {
    tips.push(`Si ${enemyChamp.name} gasta su W (${enemyW.name}), dispones de un margen de ~${enemyW.cooldownBurn}s para castigarlo sin respuesta.`);
  } else if (enemyE) {
    tips.push(`Aprovecha cuando use su E (${enemyE.name}) en la oleada para buscar un trade favorable de inmediato.`);
  }

  const myIsRanged = myChamp.info.attack < myChamp.info.magic || myChamp.tags.includes('Mage') || myChamp.tags.includes('Marksman');
  const enemyIsMelee = enemyChamp.tags.includes('Assassin') || enemyChamp.tags.includes('Fighter') || enemyChamp.tags.includes('Tank');

  if (myIsRanged && enemyIsMelee) {
    tips.push(`Congela la oleada cerca de tu torre y abusa de tu rango en niveles 1 y 2 antes de que desbloquee su movilidad.`);
  } else if (!myIsRanged && !enemyIsMelee) {
    tips.push(`No cedas vida gratis al nivel 1. Espera al nivel 3 para tener acceso a todo tu kit de habilidades y acortar la distancia.`);
  } else {
    tips.push(`Sincroniza tus empujes con la visión del mapa para mantener la presión sobre ${enemyChamp.name} sin exponerte al jungla.`);
  }

  return tips;
}

function generatePowerSpikes(myChamp: DetailedChampion, enemyChamp: DetailedChampion, winRate: number) {
  const enemyR = enemyChamp.spells?.[3];
  const enemyQ = enemyChamp.spells?.[0];
  const enemyRole = enemyChamp.tags[0] || 'General';

  let level6 = enemyR
    ? `${enemyChamp.name} obtiene "${enemyR.name}" (CD: ${enemyR.cooldownBurn}s). `
    : `${enemyChamp.name} gana un pico de poder directo al nivel 6. `;

  if (['Assassin', 'Mage'].includes(enemyRole)) {
    level6 += `Riesgo alto de burst/one-shot. Mantén distancia defensiva si tienes menos del 60% de vida.`;
  } else if (['Tank', 'Support'].includes(enemyRole)) {
    level6 += `Incremento drástico de CC e iniciación. Atento a gankeos o dives bajo tu torre.`;
  } else {
    level6 += `Gana un aumento significativo en el potencial de duelo 1v1.`;
  }

  let mythicItem = enemyQ
    ? `Al completar su primer objeto, potencia su ${enemyQ.name} (CD: ${enemyQ.cooldownBurn}s). `
    : `Al completar su primer objeto completo, `;

  if (['Assassin'].includes(enemyRole)) {
    mythicItem += `buscará roamear y emboscar otras líneas. Marca sus desvíos en el mapa.`;
  } else if (['Mage'].includes(enemyRole)) {
    mythicItem += `su limpieza de oleadas (waveclear) aumenta radicalmente. No le cedas la prioridad de línea gratis.`;
  } else {
    mythicItem += `sus intercambios cortos de daño serán sustancialmente más favorables.`;
  }

  const lateGame = winRate >= 50
    ? `En peleas de equipo tardías, ${myChamp.name} mantiene una ventaja estadística del ${winRate}% si mantienes el posicionamiento tras la frontlane.`
    : `En Late Game, el matchup depende de neutralizar los flanqueos de ${enemyChamp.name} mediante control de visión en objetivos.`;

  return { level6, mythicItem, lateGame };
}

export async function calculateDynamicMatchup(
  myChamp: Champion,
  enemyChamp: Champion,
  version: string
): Promise<DynamicMatchupDetails> {
  const [enemyDetails, myDetails, winRate, recommendedItems] = await Promise.all([
    getChampionDetails(version, enemyChamp.id),
    getChampionDetails(version, myChamp.id),
    getRealWinrate(myChamp.id, enemyChamp.id),
    getDynamicRecommendedItems(myChamp, enemyChamp, version),
  ]);

  const safeMyDetails: DetailedChampion = myDetails || { ...myChamp, partype: 'Mana' };
  const safeEnemyDetails: DetailedChampion = enemyDetails || { ...enemyChamp, partype: 'Mana' };

  const difficulty = Math.min(Math.max(Math.round(((winRate - 40) / 20) * 100), 5), 95);
  let difficultyText = 'MATCHUP EQUILIBRADO';
  let difficultyColor: 'green' | 'yellow' | 'red' = 'yellow';

  if (winRate < 48.5) {
    difficultyText = '¡DESVENTAJA CLARA!';
    difficultyColor = 'red';
  } else if (winRate > 51.5) {
    difficultyText = 'MATCHUP FAVORABLE';
    difficultyColor = 'green';
  }

  const tips = generateGameplayTips(safeMyDetails, safeEnemyDetails);
  const powerSpikes = generatePowerSpikes(safeMyDetails, safeEnemyDetails, winRate);

  return {
    winRate,
    difficulty,
    difficultyText,
    difficultyColor,
    tips,
    recommendedItems,
    powerSpikes,
  };
}