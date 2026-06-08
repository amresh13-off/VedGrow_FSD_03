/**
 * Empty-state placeholder.
 * Shown when a list query returned no items.
 */
const EmptyState = ({
  title = 'Nothing here yet',
  description,
  action,
}) => (
  <div className="flex flex-col items-center justify-center text-center py-16 px-6 bg-white rounded-2xl border border-dashed border-stone-300">
    <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
    {description && (
      <p className="mt-1 text-sm text-gray-500 max-w-md">{description}</p>
    )}
    {action && <div className="mt-6">{action}</div>}
  </div>
);

export default EmptyState;
