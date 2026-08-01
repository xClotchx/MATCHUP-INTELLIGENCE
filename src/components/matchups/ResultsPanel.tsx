// src/components/matchups/ResultsPanel.tsx
import { Champion, DynamicMatchupDetails } from '@/services/ddragon';

interface Props {
  myChampion: Champion;
  enemyChampion: Champion;
  details: DynamicMatchupDetails;
}

export const ResultsPanel = ({ myChampion, enemyChampion, details }: Props) => {
  const difficultyConfigs = {
    red: { bg: 'bg-rose-950/50', border: 'border-rose-800', text: 'text-rose-300' },
    green: { bg: 'bg-emerald-950/50', border: 'border-emerald-800', text: 'text-emerald-300' },
    yellow: { bg: 'bg-amber-950/50', border: 'border-amber-800', text: 'text-amber-300' },
  };
  const config = difficultyConfigs[details.difficultyColor];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mt-6 space-y-6">
      <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <img src={myChampion.iconUrl} alt={myChampion.name} className="w-16 h-16 rounded-full border-2 border-indigo-500 shadow-lg shadow-indigo-500/20" />
          <span className="text-4xl font-black text-slate-700">VS</span>
          <img src={enemyChampion.iconUrl} alt={enemyChampion.name} className="w-16 h-16 rounded-full border-2 border-rose-500 shadow-lg shadow-rose-500/20" />
        </div>
        
        <div className={`flex items-center gap-3 px-6 py-3 rounded-xl border ${config.border} ${config.bg}`}>
          <span className="text-2xl">🛡️</span>
          <span className={`text-xl font-bold ${config.text} uppercase tracking-wider`}>
            {details.difficultyText}
          </span>
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-medium uppercase tracking-wider">
          <span className="text-rose-400">Desventaja</span>
          <span className="text-slate-400">Winrate estimado: {details.winRate.toFixed(1)}%</span>
          <span className="text-emerald-400">Ventaja</span>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden border border-slate-700 p-0.5">
          <div 
            className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-500 rounded-full transition-all duration-500 relative"
            style={{ width: `${details.difficulty}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
        <div className="bg-slate-800/50 p-5 rounded-lg border border-slate-700 space-y-3">
          <center><h3 className="text-lg font-semibold text-amber-300">🎯 CONSEJOS CLAVE</h3></center>
          <ul className="space-y-2.5 text-sm text-slate-200">
            {details.tips.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="text-indigo-400 mt-0.5">◆</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-slate-800/50 p-5 rounded-lg border border-slate-700 space-y-3">
          <center><h3 className="text-lg font-semibold text-emerald-300">🛡️ OBJETOS RECOMENDADOS</h3></center>
          <div className="grid grid-cols-3 gap-3 pt-1">
            {details.recommendedItems.map((item, idx) => (
              <div key={idx} className="flex flex-col items-center text-center gap-1.5 border border-slate-700 rounded-md p-2 bg-slate-900/50">
                <img src={item.iconUrl} alt={item.name} className="w-12 h-12 rounded border border-slate-600" />
                <span className="text-xs font-medium text-white">{item.name}</span>
                <span className="text-[10px] text-slate-400 leading-tight">{item.description}</span>
                
              </div>
            ))}
            
          </div>
          <center><h3 className="text-lg font-semibold ">Escoje el que mejor se adapte a tu partida</h3></center>
          
        </div>

        <div className="bg-slate-800/50 p-5 rounded-lg border border-slate-700 space-y-3">
          <center><h3 className="text-lg font-semibold text-rose-300">⚡ POWER SPIKES</h3></center>
          <div className="space-y-3 text-sm text-slate-200 pt-1">
            <p><strong className="text-white">Nivel 6:</strong> {details.powerSpikes.level6}</p>
            <p><strong className="text-white">Primer Ítem:</strong> {details.powerSpikes.mythicItem}</p>
            <p><strong className="text-white">Late Game:</strong> {details.powerSpikes.lateGame}</p>
          </div>
        </div>
      </div>
    </div>
  );
};