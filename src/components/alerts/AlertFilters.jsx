export default function AlertFilters({ filters, onChange, sources }) {
  const set = (key, value) => onChange({ ...filters, [key]: value });

  return (
    <div className="bg-card border border-border rounded-lg p-3 mb-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <FilterSelect label="Level" value={filters.level} onChange={value => set('level', value)} options={['all', 'critical', 'warning', 'info']} />
        <FilterSelect label="Status" value={filters.status} onChange={value => set('status', value)} options={['active', 'handled', 'escalated', 'dismissed', 'all']} />
        <FilterSelect label="Source" value={filters.source} onChange={value => set('source', value)} options={['all', ...sources]} />
      </div>
    </div>
  );
}

function FilterSelect({ label, value, onChange, options }) {
  return (
    <label className="space-y-1">
      <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">{label}</span>
      <select
        value={value}
        onChange={event => onChange(event.target.value)}
        className="w-full px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring capitalize"
      >
        {options.map(option => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  );
}