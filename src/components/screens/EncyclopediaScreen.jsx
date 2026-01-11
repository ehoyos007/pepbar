import { useState, useEffect, useMemo } from 'react';
import { BookOpen, Loader2, AlertCircle, Search, X, ChevronDown } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { BackButton } from '../shared/BackButton';
import { supabase } from '../../lib/supabase';

const categoryColors = {
  'Healing': 'green',
  'GH Secretagogue': 'blue',
  'Fat Loss': 'orange',
  'Anti-Aging': 'purple',
  'Sleep': 'indigo',
  'Cognitive': 'cyan',
  'Sexual Health': 'pink',
  'Tanning': 'yellow',
};

const categories = [
  'All',
  'Healing',
  'GH Secretagogue',
  'Fat Loss',
  'Anti-Aging',
  'Sleep',
  'Cognitive',
  'Sexual Health',
  'Tanning',
];

function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

function PeptideCard({ peptide, onClick }) {
  const colorClass = categoryColors[peptide.category] || 'gray';

  return (
    <Card
      onClick={onClick}
      className="cursor-pointer hover:bg-gray-50 transition-colors"
    >
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="font-semibold text-gray-900">{peptide.name}</h3>
            <Badge variant={colorClass}>{peptide.category}</Badge>
          </div>
          <p className="text-sm text-gray-600 line-clamp-2">{peptide.description}</p>
        </div>
        <BookOpen className="w-5 h-5 text-gray-400 flex-shrink-0 ml-2" />
      </div>
    </Card>
  );
}

function SkeletonCard() {
  return (
    <Card>
      <div className="animate-pulse">
        <div className="flex items-center gap-2 mb-2">
          <div className="h-5 bg-gray-200 rounded w-24"></div>
          <div className="h-5 bg-gray-200 rounded w-16"></div>
        </div>
        <div className="h-4 bg-gray-200 rounded w-full mb-1"></div>
        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
      </div>
    </Card>
  );
}

export function EncyclopediaScreen({ onBack, onSelectPeptide }) {
  const [peptides, setPeptides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const debouncedSearch = useDebounce(searchQuery, 300);

  useEffect(() => {
    async function fetchPeptides() {
      try {
        setLoading(true);
        setError(null);

        const { data, error: fetchError } = await supabase
          .from('peptide_encyclopedia')
          .select('*')
          .order('name', { ascending: true });

        if (fetchError) throw fetchError;

        setPeptides(data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchPeptides();
  }, []);

  const filteredPeptides = useMemo(() => {
    return peptides.filter((peptide) => {
      const matchesSearch = debouncedSearch === '' ||
        peptide.name.toLowerCase().includes(debouncedSearch.toLowerCase());
      const matchesCategory = selectedCategory === 'All' ||
        peptide.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [peptides, debouncedSearch, selectedCategory]);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
  };

  const hasActiveFilters = searchQuery !== '' || selectedCategory !== 'All';

  if (loading) {
    return (
      <div>
        {onBack && <BackButton onClick={onBack} />}
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-blue-100 rounded-lg">
            <BookOpen className="w-6 h-6 text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Encyclopedia</h2>
        </div>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        {onBack && <BackButton onClick={onBack} />}
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
          <p className="text-red-600 font-medium">Failed to load encyclopedia</p>
          <p className="text-gray-500 text-sm mt-1">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {onBack && <BackButton onClick={onBack} />}

      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-blue-100 rounded-lg">
          <BookOpen className="w-6 h-6 text-blue-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Encyclopedia</h2>
          <p className="text-sm text-gray-500">{peptides.length} peptides</p>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="space-y-3 mb-6">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search peptides..."
            className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Category Filter */}
        <div className="flex gap-2 items-center">
          <div className="relative flex-1">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full appearance-none px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category === 'All' ? 'All Categories' : category}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
          </div>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="px-4 py-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Results Count */}
      {hasActiveFilters && (
        <p className="text-sm text-gray-500 mb-4">
          Showing {filteredPeptides.length} of {peptides.length} peptides
        </p>
      )}

      {/* Peptide List */}
      <div className="space-y-3">
        {filteredPeptides.map((peptide) => (
          <PeptideCard
            key={peptide.id}
            peptide={peptide}
            onClick={() => onSelectPeptide && onSelectPeptide(peptide)}
          />
        ))}
      </div>

      {filteredPeptides.length === 0 && peptides.length > 0 && (
        <div className="text-center py-12 text-gray-500">
          <Search className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p>No peptides found.</p>
          <p className="text-sm">Try adjusting your search or filters.</p>
          <button
            onClick={clearFilters}
            className="mt-4 text-blue-600 hover:text-blue-700 font-medium"
          >
            Clear filters
          </button>
        </div>
      )}

      {peptides.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <BookOpen className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p>No peptides found.</p>
          <p className="text-sm">Encyclopedia data may need to be seeded.</p>
        </div>
      )}
    </div>
  );
}
