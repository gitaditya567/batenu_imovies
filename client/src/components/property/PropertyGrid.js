import PropertyCard from './PropertyCard';

export default function PropertyGrid({ items, onHover, highlightId, cols = 'sm:grid-cols-2 lg:grid-cols-4' }) {
  return (
    <div className={`grid gap-5 ${cols}`}>
      {items.map((p) => (
        <PropertyCard key={p._id} property={p} onHover={onHover} highlighted={highlightId === p._id} />
      ))}
    </div>
  );
}
