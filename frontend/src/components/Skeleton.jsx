/**
 * Skeleton placeholder for loading states.
 * Uses a shimmer animation for a polished loading experience.
 *
 * Variants:
 *   - card:   product card skeleton (image + text lines)
 *   - text:   single text line
 *   - avatar: circular placeholder
 *   - custom: raw div with className forwarded
 */
const Skeleton = ({ variant = 'text', className = '', ...rest }) => {
  const base = 'bg-gradient-to-r from-stone-200 via-stone-100 to-stone-200 bg-[length:200%_100%] animate-shimmer rounded motion-reduce:animate-none motion-reduce:bg-stone-200';

  if (variant === 'card') {
    return (
      <div className={`rounded-2xl border border-stone-200 overflow-hidden bg-white ${className}`} {...rest}>
        <div className={`aspect-square ${base}`} />
        <div className="p-4 space-y-3">
          <div className={`h-3 w-16 rounded ${base}`} />
          <div className={`h-4 w-3/4 rounded ${base}`} />
          <div className={`h-5 w-1/3 rounded ${base}`} />
        </div>
      </div>
    );
  }

  return <div className={`${base} ${className}`} aria-hidden {...rest} />;
};

export default Skeleton;
