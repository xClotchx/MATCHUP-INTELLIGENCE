// src/components/matchups/MatchupCard.tsx
'use client';

import { Champion, DynamicMatchupDetails } from '../../services/ddragon';

interface Props {
  myChampion: Champion;
  enemyChampion: Champion;
  details: DynamicMatchupDetails;
}

export const MatchupCard = ({ myChampion, enemyChampion, details }: Props) => {
  return (
    <div className="space-y-6 animate-fade-in mt-6">
      {/* Encabezado con imágenes y dificultad */}
      <div className="flex items-center justify-between bg-slate-800 p-4 rounded-lg border border-slate-700">
        <div className="flex items-center gap-3">
          <img 
            src={myChampion.iconUrl} 
            alt={myChampion.name} 
            className="w-10 h-10 rounded-full border-2 border-indigo-500"
          />
          <span className="text-lg font-bold text-white">
            {myChampion.name} <span className="text-slate-500 font-normal">vs</span> {enemyChampion.name}
          </span>
          <img 
            src={enemyChampion.iconUrl} 
            alt={enemyChampion.name} 
            className="w-10 h-10 rounded-full border-2 border-rose-500"
          />
        </div>
        <span className="text-xs px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
          Dificultad: {details.difficulty}%
        </span>
      </div>

      {/* Objetos Recomendados */}
      <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
        <center><h3 className="text-md font-semibold text-amber-400 mb-3">🛡️ Objetos Recomendados</h3></center>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {details.recommendedItems.map((item, idx) => (
            <div 
              key={idx} 
              className="flex items-center gap-3 bg-slate-900/80 p-2.5 rounded-lg border border-slate-800"
            >
              <img 
                src={item.iconUrl} 
                alt={item.name} 
                className="w-10 h-10 rounded border border-slate-700 object-cover"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">{item.name}</p>
                <p className="text-[10px] text-slate-400 leading-tight">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Consejos de Fase de Líneas */}
      <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
        <center><h3 className="text-md font-semibold text-indigo-400 mb-2">💡 Consejos de Fase de Líneas</h3></center>
        <ul className="list-disc list-inside space-y-2 text-slate-300 text-sm">
          {details.tips.map((tip, idx) => (
            <li key={idx}>{tip}</li>
          ))}
        </ul>
      </div>

      {/* Power Spikes Clave */}
      <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
        <center><h3 className="text-md font-semibold text-rose-400 mb-2">⚡ Power Spikes Clave</h3></center>
        <div className="space-y-1.5 text-sm text-slate-200">
          <p><strong className="text-white">Nivel 6:</strong> {details.powerSpikes.level6}</p>
          <p><strong className="text-white">Objeto Mítico/Clave:</strong> {details.powerSpikes.mythicItem}</p>
          <p><strong className="text-white">Late Game:</strong> {details.powerSpikes.lateGame}</p>
        </div>
      </div>
    </div>
  );
};