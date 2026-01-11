import { useState, useMemo } from 'react';
import {
  ClipboardList,
  Search,
  Filter,
  Star,
  Users,
  Clock,
  ChevronDown,
  X,
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { BackButton } from '../shared/BackButton';
import { useTemplates, useTemplateFilters } from '../../hooks/useTemplates';

const difficultyColors = {
  beginner: 'bg-green-100 text-green-700',
  intermediate: 'bg-yellow-100 text-yellow-700',
  advanced: 'bg-red-100 text-red-700',
};

function TemplateCard({ template, onSelect }) {
  const formatDifficulty = (diff) => {
    return diff.charAt(0).toUpperCase() + diff.slice(1);
  };

  return (
    <Card onClick={() => onSelect(template)} className="hover:bg-gray-50 cursor-pointer">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h4 className="font-semibold text-gray-900">{template.name}</h4>
          <Badge variant="gray" className="mt-1">
            {template.category}
          </Badge>
        </div>
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            difficultyColors[template.difficulty] || difficultyColors.beginner
          }`}
        >
          {formatDifficulty(template.difficulty)}
        </span>
      </div>

      <p className="text-sm text-gray-600 mb-4 line-clamp-2">{template.description}</p>

      <div className="flex items-center justify-between text-sm text-gray-500">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            {template.duration_weeks} weeks
          </span>
          <span className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            {template.usage_count || 0}
          </span>
        </div>
        <span className="flex items-center gap-1">
          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
          {template.rating_avg?.toFixed(1) || '0.0'}
        </span>
      </div>

      {template.goals && template.goals.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-3">
          {template.goals.slice(0, 3).map((goal) => (
            <span
              key={goal}
              className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs rounded-full"
            >
              {goal}
            </span>
          ))}
          {template.goals.length > 3 && (
            <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-xs rounded-full">
              +{template.goals.length - 3} more
            </span>
          )}
        </div>
      )}
    </Card>
  );
}

function FilterBar({
  searchQuery,
  setSearchQuery,
  categoryFilter,
  setCategoryFilter,
  difficultyFilter,
  setDifficultyFilter,
  sortBy,
  setSortBy,
  categories,
  difficulties,
  sortOptions,
  onReset,
}) {
  const [showFilters, setShowFilters] = useState(false);

  const hasActiveFilters =
    searchQuery ||
    categoryFilter !== 'All' ||
    difficultyFilter !== 'All' ||
    sortBy !== 'popular';

  return (
    <div className="mb-6 space-y-3">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search templates..."
          className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filter toggle */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium ${
            showFilters || hasActiveFilters
              ? 'bg-blue-100 text-blue-700'
              : 'bg-gray-100 text-gray-700'
          }`}
        >
          <Filter className="w-4 h-4" />
          Filters
          {hasActiveFilters && (
            <span className="w-2 h-2 bg-blue-600 rounded-full" />
          )}
          <ChevronDown
            className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`}
          />
        </button>

        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            Reset all
          </button>
        )}
      </div>

      {/* Filter options */}
      {showFilters && (
        <Card className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                Category
              </label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full p-2 border rounded-lg text-sm"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                Difficulty
              </label>
              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
                className="w-full p-2 border rounded-lg text-sm"
              >
                {difficulties.map((diff) => (
                  <option key={diff} value={diff}>
                    {diff === 'All' ? 'All Levels' : diff.charAt(0).toUpperCase() + diff.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full p-2 border rounded-lg text-sm"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </Card>
      )}
    </div>
  );
}

export function TemplatesScreen({ onBack, onSelectTemplate }) {
  const { templates, loading, error } = useTemplates();
  const filterProps = useTemplateFilters(templates);

  const handleSelectTemplate = (template) => {
    if (onSelectTemplate) {
      onSelectTemplate(template);
    }
  };

  if (loading) {
    return (
      <div>
        <BackButton onClick={onBack} />
        <div className="space-y-4">
          <div className="h-8 bg-gray-200 rounded animate-pulse w-48" />
          <div className="h-10 bg-gray-200 rounded animate-pulse" />
          <div className="grid gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-40 bg-gray-200 rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <BackButton onClick={onBack} />

      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-purple-100 rounded-lg">
          <ClipboardList className="w-6 h-6 text-purple-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Protocol Templates</h2>
          <p className="text-sm text-gray-500">
            {templates.length} templates available
          </p>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <Card className="mb-4 bg-red-50 border-red-200">
          <p className="text-red-700">{error}</p>
        </Card>
      )}

      {/* Filters */}
      <FilterBar {...filterProps} onReset={filterProps.resetFilters} />

      {/* Templates Grid */}
      <div className="space-y-4">
        {filterProps.filteredTemplates.length === 0 ? (
          <Card className="text-center py-8">
            <ClipboardList className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="font-medium text-gray-900">No templates found</p>
            <p className="text-sm text-gray-500 mt-1">
              Try adjusting your filters
            </p>
            <Button
              variant="secondary"
              onClick={filterProps.resetFilters}
              className="mt-4"
            >
              Reset Filters
            </Button>
          </Card>
        ) : (
          filterProps.filteredTemplates.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              onSelect={handleSelectTemplate}
            />
          ))
        )}
      </div>
    </div>
  );
}
