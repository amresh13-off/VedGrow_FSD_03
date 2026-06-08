/**
 * Compact metric card used in admin dashboards.
 *
 * <StatCard label="Total products" value={42} tone="blue" />
 *
 * Tones: blue | green | amber | red
 */
const TONES = {
  blue: 'bg-primary-100 text-primary-800 border-primary-200',
  green: 'bg-green-50 text-green-700 border-green-100',
  amber: 'bg-amber-50 text-amber-700 border-amber-100',
  red: 'bg-red-50 text-red-700 border-red-100',
  gray: 'bg-stone-50 text-stone-700 border-stone-200',
};

const StatCard = ({ label, value, icon, tone = 'blue', hint }) => {
  return (
    <div className={`rounded-xl border p-4 flex items-start gap-3 ${TONES[tone]}`}>
      {icon && (
        <div className="text-2xl leading-none" aria-hidden>
          {icon}
        </div>
      )}
      <div className="min-w-0">
        <p className="text-xs uppercase tracking-wide opacity-70">{label}</p>
        <p className="text-2xl font-semibold leading-tight mt-0.5">{value}</p>
        {hint && <p className="text-xs opacity-70 mt-1">{hint}</p>}
      </div>
    </div>
  );
};

export default StatCard;
