import { ArrowLeft } from 'lucide-react';

export function BackButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-4"
    >
      <ArrowLeft size={20} />
      <span>Back</span>
    </button>
  );
}
