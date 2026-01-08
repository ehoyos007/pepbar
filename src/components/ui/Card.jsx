export function Card({ children, className = '', onClick, borderColor }) {
  const borderClass = borderColor ? `border-l-4 border-l-${borderColor}` : '';

  return (
    <div
      className={`bg-white rounded-lg shadow p-4 ${borderClass} ${className} ${onClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
}
