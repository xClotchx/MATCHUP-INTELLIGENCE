interface Props {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  accentColor?: 'indigo' | 'rose';
}

export const ChampionSelector = ({ label, value, options, onChange, accentColor = 'indigo' }: Props) => {
  const focusColor = accentColor === 'rose' ? 'focus:ring-rose-500' : 'focus:ring-indigo-500';

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-slate-300">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:ring-2 ${focusColor}`}
      >
        <option value="">Seleccionar campeón...</option>
        {options.map((champion) => (
          <option key={champion} value={champion}>
            {champion}
          </option>
        ))}
      </select>
    </div>
  );
};