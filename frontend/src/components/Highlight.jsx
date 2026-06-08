import { splitByQuery } from '../utils/highlight';

/**
 * Renders `text` with matches of `query` wrapped in <mark>.
 * Use anywhere you'd render a product name or description.
 */
const Highlight = ({ text = '', query = '' }) => {
  const parts = splitByQuery(text, query);
  return (
    <>
      {parts.map((p, i) =>
        p.match ? (
          <mark
            key={i}
            className="bg-yellow-200 text-gray-900 rounded px-0.5"
          >
            {p.text}
          </mark>
        ) : (
          <span key={i}>{p.text}</span>
        )
      )}
    </>
  );
};

export default Highlight;
