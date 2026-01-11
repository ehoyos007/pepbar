import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

export function usePeptides() {
  const { user } = useAuth()
  const [peptides, setPeptides] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchPeptides = useCallback(async () => {
    if (!user) {
      setPeptides([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      const { data, error: fetchError } = await supabase
        .from('peptides')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (fetchError) throw fetchError

      setPeptides(data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user])

  const addPeptide = useCallback(
    async (peptideData) => {
      if (!user) {
        throw new Error('User must be logged in to add peptides')
      }

      try {
        setError(null)

        const newPeptide = {
          user_id: user.id,
          name: peptideData.name,
          amount_mg: peptideData.amount_mg,
          water_ml: peptideData.water_ml,
          reconstituted_date: peptideData.reconstituted_date,
          expiration_date: peptideData.expiration_date,
          remaining_doses: peptideData.remaining_doses,
          status: peptideData.status || 'active',
        }

        const { data, error: insertError } = await supabase
          .from('peptides')
          .insert(newPeptide)
          .select()
          .single()

        if (insertError) throw insertError

        // Optimistic update
        setPeptides((prev) => [data, ...prev])
        return { data, error: null }
      } catch (err) {
        setError(err.message)
        return { data: null, error: err }
      }
    },
    [user]
  )

  const updatePeptide = useCallback(
    async (id, updates) => {
      if (!user) {
        throw new Error('User must be logged in to update peptides')
      }

      try {
        setError(null)

        const { data, error: updateError } = await supabase
          .from('peptides')
          .update({
            ...updates,
            updated_at: new Date().toISOString(),
          })
          .eq('id', id)
          .eq('user_id', user.id)
          .select()
          .single()

        if (updateError) throw updateError

        // Optimistic update
        setPeptides((prev) =>
          prev.map((p) => (p.id === id ? data : p))
        )
        return { data, error: null }
      } catch (err) {
        setError(err.message)
        return { data: null, error: err }
      }
    },
    [user]
  )

  const deletePeptide = useCallback(
    async (id) => {
      if (!user) {
        throw new Error('User must be logged in to delete peptides')
      }

      try {
        setError(null)

        const { error: deleteError } = await supabase
          .from('peptides')
          .delete()
          .eq('id', id)
          .eq('user_id', user.id)

        if (deleteError) throw deleteError

        // Optimistic update
        setPeptides((prev) => prev.filter((p) => p.id !== id))
        return { error: null }
      } catch (err) {
        setError(err.message)
        return { error: err }
      }
    },
    [user]
  )

  useEffect(() => {
    fetchPeptides()
  }, [fetchPeptides])

  return {
    peptides,
    loading,
    error,
    addPeptide,
    updatePeptide,
    deletePeptide,
    refetch: fetchPeptides,
  }
}
