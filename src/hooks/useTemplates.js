import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export function useTemplates() {
  const { user } = useAuth();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTemplates = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('protocol_templates')
        .select('*')
        .eq('is_public', true)
        .order('usage_count', { ascending: false });

      if (fetchError) throw fetchError;

      setTemplates(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const getTemplateById = useCallback(async (id) => {
    try {
      const { data, error: fetchError } = await supabase
        .from('protocol_templates')
        .select('*')
        .eq('id', id)
        .single();

      if (fetchError) throw fetchError;

      return { data, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    }
  }, []);

  const rateTemplate = useCallback(
    async (templateId, rating, reviewText = null) => {
      if (!user) {
        return { data: null, error: 'User must be logged in to rate templates' };
      }

      try {
        const { data, error: rateError } = await supabase
          .from('template_ratings')
          .upsert({
            template_id: templateId,
            user_id: user.id,
            rating,
            review_text: reviewText,
          })
          .select()
          .single();

        if (rateError) throw rateError;

        // Refresh templates to get updated rating_avg
        await fetchTemplates();

        return { data, error: null };
      } catch (err) {
        return { data: null, error: err.message };
      }
    },
    [user, fetchTemplates]
  );

  const incrementUsageCount = useCallback(async (templateId) => {
    try {
      const { error: updateError } = await supabase.rpc('increment_template_usage', {
        template_id: templateId,
      });

      // Fallback if RPC doesn't exist
      if (updateError) {
        const template = templates.find((t) => t.id === templateId);
        if (template) {
          await supabase
            .from('protocol_templates')
            .update({ usage_count: (template.usage_count || 0) + 1 })
            .eq('id', templateId);
        }
      }
    } catch (err) {
      console.error('Failed to increment usage count:', err);
    }
  }, [templates]);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  return {
    templates,
    loading,
    error,
    fetchTemplates,
    getTemplateById,
    rateTemplate,
    incrementUsageCount,
  };
}

export function useTemplateFilters(templates) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [sortBy, setSortBy] = useState('popular');

  const categories = useMemo(() => {
    const cats = new Set(templates.map((t) => t.category));
    return ['All', ...Array.from(cats)];
  }, [templates]);

  const difficulties = ['All', 'beginner', 'intermediate', 'advanced'];

  const sortOptions = [
    { value: 'popular', label: 'Most Popular' },
    { value: 'rating', label: 'Highest Rated' },
    { value: 'newest', label: 'Newest' },
  ];

  const filteredTemplates = useMemo(() => {
    let result = [...templates];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          t.name.toLowerCase().includes(query) ||
          t.description?.toLowerCase().includes(query)
      );
    }

    // Category filter
    if (categoryFilter !== 'All') {
      result = result.filter((t) => t.category === categoryFilter);
    }

    // Difficulty filter
    if (difficultyFilter !== 'All') {
      result = result.filter((t) => t.difficulty === difficultyFilter);
    }

    // Sort
    switch (sortBy) {
      case 'popular':
        result.sort((a, b) => (b.usage_count || 0) - (a.usage_count || 0));
        break;
      case 'rating':
        result.sort((a, b) => (b.rating_avg || 0) - (a.rating_avg || 0));
        break;
      case 'newest':
        result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        break;
    }

    return result;
  }, [templates, searchQuery, categoryFilter, difficultyFilter, sortBy]);

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setCategoryFilter('All');
    setDifficultyFilter('All');
    setSortBy('popular');
  }, []);

  return {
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
    filteredTemplates,
    resetFilters,
  };
}
