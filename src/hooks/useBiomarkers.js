import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export function useBiomarkers() {
  const { user } = useAuth();
  const [biomarkers, setBiomarkers] = useState([]);
  const [definitions, setDefinitions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch biomarker definitions (reference data)
  const fetchDefinitions = useCallback(async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('biomarker_definitions')
        .select('*')
        .order('category')
        .order('name');

      if (fetchError) throw fetchError;
      setDefinitions(data || []);
    } catch (err) {
      console.error('Error fetching definitions:', err);
    }
  }, []);

  // Fetch user's biomarker records
  const fetchBiomarkers = useCallback(async () => {
    if (!user) {
      setBiomarkers([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('biomarkers')
        .select('*')
        .eq('user_id', user.id)
        .order('recorded_at', { ascending: false });

      if (fetchError) throw fetchError;
      setBiomarkers(data || []);
    } catch (err) {
      console.error('Error fetching biomarkers:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchDefinitions();
    fetchBiomarkers();
  }, [fetchDefinitions, fetchBiomarkers]);

  // Add multiple biomarker records at once (for a single lab session)
  const addBiomarkers = async (markers, labName, recordedAt) => {
    if (!user) {
      setError('Must be logged in to add biomarkers');
      return null;
    }

    try {
      setError(null);

      // Get definition for each marker to include reference ranges
      const records = markers.map((marker) => {
        const def = definitions.find((d) => d.name === marker.name);
        return {
          user_id: user.id,
          marker_name: marker.name,
          value: marker.value,
          unit: def?.unit || marker.unit,
          reference_min: def?.reference_min,
          reference_max: def?.reference_max,
          lab_name: labName,
          recorded_at: recordedAt,
          notes: marker.notes || null,
        };
      });

      const { data, error: insertError } = await supabase
        .from('biomarkers')
        .insert(records)
        .select();

      if (insertError) throw insertError;

      // Add to local state
      setBiomarkers((prev) => [...data, ...prev]);
      return data;
    } catch (err) {
      console.error('Error adding biomarkers:', err);
      setError(err.message);
      return null;
    }
  };

  // Update a single biomarker record
  const updateBiomarker = async (id, updates) => {
    if (!user) return false;

    try {
      setError(null);

      const { data, error: updateError } = await supabase
        .from('biomarkers')
        .update(updates)
        .eq('id', id)
        .eq('user_id', user.id)
        .select()
        .single();

      if (updateError) throw updateError;

      setBiomarkers((prev) =>
        prev.map((b) => (b.id === id ? data : b))
      );
      return true;
    } catch (err) {
      console.error('Error updating biomarker:', err);
      setError(err.message);
      return false;
    }
  };

  // Delete a biomarker record
  const deleteBiomarker = async (id) => {
    if (!user) return false;

    try {
      setError(null);

      const { error: deleteError } = await supabase
        .from('biomarkers')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (deleteError) throw deleteError;

      setBiomarkers((prev) => prev.filter((b) => b.id !== id));
      return true;
    } catch (err) {
      console.error('Error deleting biomarker:', err);
      setError(err.message);
      return false;
    }
  };

  // Get biomarker history for a specific marker
  const getMarkerHistory = (markerName) => {
    return biomarkers
      .filter((b) => b.marker_name === markerName)
      .sort((a, b) => new Date(a.recorded_at) - new Date(b.recorded_at));
  };

  // Get unique markers the user has tracked
  const getTrackedMarkers = () => {
    const unique = [...new Set(biomarkers.map((b) => b.marker_name))];
    return unique.map((name) => {
      const def = definitions.find((d) => d.name === name);
      const latestRecord = biomarkers.find((b) => b.marker_name === name);
      return {
        name,
        category: def?.category || 'Other',
        latestValue: latestRecord?.value,
        latestDate: latestRecord?.recorded_at,
        unit: def?.unit,
        referenceMin: def?.reference_min,
        referenceMax: def?.reference_max,
      };
    });
  };

  return {
    biomarkers,
    definitions,
    loading,
    error,
    addBiomarkers,
    updateBiomarker,
    deleteBiomarker,
    getMarkerHistory,
    getTrackedMarkers,
    refreshBiomarkers: fetchBiomarkers,
  };
}
