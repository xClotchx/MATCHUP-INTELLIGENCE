// src/app/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { 
  getLatestVersion, 
  getAllChampions, 
  calculateDynamicMatchup, 
  Champion, 
  DynamicMatchupDetails 
} from '../services/ddragon';
import { ChampionPicker } from '@/components/matchups/ChampionPicker';
import { ResultsPanel } from '@/components/matchups/ResultsPanel';

export default function Home() {
  const [version, setVersion] = useState<string>('');
  const [champions, setChampions] = useState<Champion[]>([]);
  const [loading, setLoading] = useState(true);
  const [calculatingMatchup, setCalculatingMatchup] = useState(false);
  const [myChampionId, setMyChampionId] = useState('');
  const [enemyChampionId, setEnemyChampionId] = useState('');
  const [matchupDetails, setMatchupDetails] = useState<DynamicMatchupDetails | null>(null);

  // 1. Cargar versión e información inicial de campeones
  useEffect(() => {
    async function initData() {
      try {
        const latestVer = await getLatestVersion();
        setVersion(latestVer);
        const champList = await getAllChampions(latestVer);
        setChampions(champList);
      } catch (err) {
        console.error('Error cargando la API de Riot:', err);
      } finally {
        setLoading(false);
      }
    }
    initData();
  }, []);

  const myChampion = champions.find((c) => c.id === myChampionId);
  const enemyChampion = champions.find((c) => c.id === enemyChampionId);

  // 2. Calcular los detalles del matchup asíncronamente al seleccionar campeones
  useEffect(() => {
    async function updateMatchup() {
      if (myChampion && enemyChampion && version) {
        setCalculatingMatchup(true);
        try {
          const details = await calculateDynamicMatchup(myChampion, enemyChampion, version);
          setMatchupDetails(details);
        } catch (error) {
          console.error('Error calculando el matchup:', error);
        } finally {
          setCalculatingMatchup(false);
        }
      } else {
        setMatchupDetails(null);
      }
    }

    updateMatchup();
  }, [myChampionId, enemyChampionId, version]);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
  <div className="flex items-center gap-3">
    {/* Logo vectorial auténtico de la L de League of Legends */}
    <svg 
      viewBox="0 0 100 100" 
      className="w-9 h-9 text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]"
      fill="currentColor"
    >
      <path d="M20 10 H36 V72 H80 V88 H20 Z" />
      <path d="M42 22 H54 V58 H78 V70 H42 Z" opacity="0.6" />
    </svg>

    <h1 className="text-3xl font-black text-white uppercase tracking-tighter">
      MATCHUP <span className="text-indigo-400">INTELLIGENCE</span>
    </h1>
  </div>

  <span className="text-xs bg-slate-800 border border-slate-700 px-3 py-1 rounded-full text-slate-400">
    <a href="https://www.tiktok.com/@by.clotch?_r=1&_t=ZT-98WTfmeY37V ">Clotch</a>
  </span>
</header>

        {loading ? (
          <div className="text-center text-slate-400 py-20 bg-slate-900 rounded-xl border border-slate-800">
            Conectando con Riot Games... Carga de campeones en progreso...
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <ChampionPicker
              title="Tu Campeón"
              champions={champions}
              selectedChampionId={myChampionId}
              onSelect={setMyChampionId}
              accentColor="indigo"
            />
            <ChampionPicker
              title="Campeón Enemigo"
              champions={champions}
              selectedChampionId={enemyChampionId}
              onSelect={setEnemyChampionId}
              accentColor="rose"
            />
          </div>
        )}

        {calculatingMatchup ? (
          <div className="text-center text-indigo-400 py-16 bg-slate-900/50 border border-slate-800 rounded-xl animate-pulse">
            Cargando estadísticas...
          </div>
        ) : myChampion && enemyChampion && matchupDetails ? (
          <ResultsPanel 
            myChampion={myChampion} 
            enemyChampion={enemyChampion} 
            details={matchupDetails} 
          />
        ) : (
          <div className="text-center text-slate-700 py-16 bg-slate-900/20 border border-dashed border-slate-800 rounded-xl">
            Selecciona tu campeón y el rival para obtener las estadísticas reales del matchup.
          </div>
        )}
      </div>
    </main>
  );
}