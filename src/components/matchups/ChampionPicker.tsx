// src/components/matchups/ChampionPicker.tsx
'use client';

import { useState, useMemo } from 'react';
import { Champion, Lane, filterChampionsByLane } from '../../services/ddragon';

interface Props {
  title: string;
  champions: Champion[];
  selectedChampionId: string;
  onSelect: (id: string) => void;
  accentColor: 'indigo' | 'rose';
}

const LANES: { id: Lane; label: string }[] = [
  { id: 'ALL', label: 'TODOS' },
  { id: 'TOP', label: 'TOP' },
  { id: 'JG', label: 'JG' },
  { id: 'MID', label: 'MID' },
  { id: 'ADC', label: 'ADC' },
  { id: 'SUPP', label: 'SUPP' },
];

export const ChampionPicker = ({ 
  title, 
  champions, 
  selectedChampionId, 
  onSelect, 
  accentColor 
}: Props) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLane, setSelectedLane] = useState<Lane>('ALL');

  // Optimización de rendimiento: previene recalcular el filtro en renders innecesarios
  const filteredChampions = useMemo(() => {
    const laneFiltered = filterChampionsByLane(champions, selectedLane);
    if (!searchTerm.trim()) return laneFiltered;
    
    const cleanSearch = searchTerm.toLowerCase();
    return laneFiltered.filter((champ) =>
      champ.name.toLowerCase().includes(cleanSearch)
    );
  }, [champions, selectedLane, searchTerm]);

  const activeBorderColor = 
    accentColor === 'rose' 
      ? '2px solid #f43f5e' 
      : '2px solid #6366f1';

  const activeLaneBg = 
    accentColor === 'rose'
      ? 'bg-rose-600 text-white'
      : 'bg-indigo-600 text-white';

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
      {/* Encabezado y Buscador */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <h2 className="text-xl font-bold text-white uppercase tracking-wider">{title}</h2>
        
        <div className="relative w-full sm:w-48">
          <input
            type="text"
            placeholder="Buscar..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-full py-1.5 px-4 pl-9 text-sm text-white focus:outline-none focus:ring-2 focus:ring-slate-600"
          />
          <span className="absolute left-3 top-2 text-slate-500 text-xs">🔍</span>
        </div>
      </div>

      {/* Botones de Filtro por Línea */}
      <div className="flex flex-wrap gap-2 mb-4">
        {LANES.map((lane) => (
          <button
            key={lane.id}
            type="button"
            onClick={() => setSelectedLane(lane.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-150 ${
              selectedLane === lane.id
                ? activeLaneBg
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
            }`}
          >
            {lane.label}
          </button>
        ))}
      </div>

      {/* Grid en línea con inline styles estrictos para anular cualquier regla CSS global */}
      <div 
        className="max-h-64 overflow-y-auto pr-2 custom-scrollbar"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(52px, 1fr))',
          gap: '8px',
          alignItems: 'start'
        }}
      >
        {filteredChampions.map((champ) => {
          const isSelected = selectedChampionId === champ.id;
          return (
            <button
              key={champ.id}
              type="button"
              onClick={() => onSelect(champ.id)}
              className="group rounded-lg overflow-hidden transition-transform duration-150 hover:scale-105"
              style={{
                position: 'relative',
                display: 'block',
                width: '100%',
                height: '52px',
                margin: 0,
                padding: 0,
                border: isSelected ? activeBorderColor : '1px solid #334155',
                boxSizing: 'border-box'
              }}
              title={champ.name}
            >
              <img 
                src={champ.iconUrl} 
                alt={champ.name} 
                className="w-full h-full object-cover"
                loading="lazy"
                style={{
                  display: 'block',
                  width: '100%',
                  height: '100%',
                  position: 'static',
                  margin: 0
                }}
              />
              
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-0.5">
                <span className="text-[9px] font-medium text-white truncate w-full text-center leading-tight">
                  {champ.name}
                </span>
              </div>
            </button>
          );
        })}

        {filteredChampions.length === 0 && (
          <div className="col-span-full text-center py-8 text-slate-500 text-sm">
            No se encontraron campeones.
          </div>
        )}
      </div>
    </div>
  );
};