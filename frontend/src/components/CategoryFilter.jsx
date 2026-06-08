/**
 * Category filter chips.
 *
 * Props:
 *   - categories: string[]                — list of category names
 *   - stats:     { name, count }[] | null — optional counts to render as badges
 *   - value:     string                   — currently selected category ('' for All)
 *   - onChange:  (newValue) => void       — called with '' to clear
 *
 * Behaviour:
 *   - Clicking a chip selects it.
 *   - Clicking the currently-active chip clears the filter (toggle).
 *   - Categories with 0 products are dimmed but still clickable.
 */
const CATEGORY_LABELS = {
  Electronics: 'El',
  Fashion: 'Fa',
  Books: 'Bo',
  Gaming: 'Ga',
  Accessories: 'Ac',
};

const CategoryFilter = ({ categories = [], stats = null, value, onChange }) => {
  const countFor = (name) => {
    if (!stats) return null;
    const s = stats.find((x) => x.name === name);
    return s ? s.count : 0;
  };

  const handleClick = (cat) => {
    if (cat === 'All') {
      // "All" is active when value is empty; clicking always clears.
      onChange?.('');
      return;
    }
    // Toggle: clicking the active category clears it.
    if (cat === value) onChange?.('');
    else onChange?.(cat);
  };

  const renderChip = (label, icon, count, isActive, isDisabled) => (
    <button
      key={label}
      type="button"
      role="radio"
      aria-checked={isActive}
      onClick={() => !isDisabled && handleClick(label)}
      disabled={isDisabled}
      className={
        'inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-full border ' +
        'transition-all focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-1 ' +
        (isDisabled
            ? 'bg-stone-100 text-gray-400 border-stone-200 cursor-not-allowed'
          : isActive
            ? 'bg-primary-600 text-white border-primary-600 shadow-sm shadow-primary-200'
            : 'bg-white text-gray-700 border-stone-200 hover:border-primary-400 hover:text-primary-700')
      }
    >
      {icon && <span aria-hidden className="text-xs font-bold uppercase opacity-60">{icon}</span>}
      <span>{label}</span>
      {count !== null && (
        <span
          className={
            'inline-flex items-center justify-center min-w-[20px] h-5 px-1 text-xs rounded-full ' +
            (isActive ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600')
          }
        >
          {count}
        </span>
      )}
    </button>
  );

  const allCount = stats ? stats.reduce((s, c) => s + c.count, 0) : null;
  const isAllActive = !value;

  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Category filter">
      {renderChip('All', '', allCount, isAllActive, false)}
      {categories.map((cat) => {
        const count = countFor(cat);
        const isActive = cat === value;
        // Disable categories with 0 products (but still show the count).
        const isDisabled = count !== null && count === 0 && !isActive;
        const label = CATEGORY_LABELS[cat] ?? cat.slice(0, 2);
        return renderChip(cat, label, count, isActive, isDisabled);
      })}
    </div>
  );
};

export default CategoryFilter;
