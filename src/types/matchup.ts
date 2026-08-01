// src/types/matchup.ts

export interface Champion {
  id: string; // ID de Riot (ej: 'Jinx')
  name: string; // Nombre para mostrar (ej: 'Jinx')
  iconUrl: string; // URL de la imagen cuadrada
}

export interface RecommendedItem {
  name: string;
  description: string; // Ej: '+Armadura, +Inmunidad'
  iconUrl: string;
}

export interface MatchupDetails {
  difficulty: number; // 0 a 100 (para la barra de progreso)
  difficultyText: string; // Ej: '¡CONTRINCANTE DIFÍCIL!'
  difficultyColor: 'green' | 'red' | 'yellow'; // Para el borde del badge
  tips: string[]; // Cómo ganarle (puntos clave)
  recommendedItems: RecommendedItem[]; // 3 objetos clave
  powerSpikes: {
    level6: string;
    mythicItem: string;
    lateGame: string;
  };
}

// Estructura: ChampionID (Tuya) -> EnemyID -> MatchupDetails
export type MatchupDatabase = Record<string, Record<string, MatchupDetails>>;