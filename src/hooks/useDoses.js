import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

export function useDoses(peptideId = null) {
  const { user } = useAuth()
  const [doses, setDoses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchDoses = useCallback(async () => {
    if (!user) {
      setDoses([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      let query = supabase
        .from('doses')
        .select('*, peptides(name)')
        .eq('user_id', user.id)
        .order('scheduled_at', { ascending: false })

      if (peptideId) {
        query = query.eq('peptide_id', peptideId)
      }

      const { data, error: fetchError } = await query

      if (fetchError) throw fetchError

      setDoses(data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user, peptideId])

  const logDose = useCallback(
    async (doseData) => {
      if (!user) {
        throw new Error('User must be logged in to log doses')
      }

      try {
        setError(null)

        const newDose = {
          user_id: user.id,
          peptide_id: doseData.peptide_id,
          scheduled_at: doseData.scheduled_at || new Date().toISOString(),
          completed_at: doseData.completed_at || new Date().toISOString(),
          amount_mcg: doseData.amount_mcg,
          notes: doseData.notes || null,
        }

        const { data, error: insertError } = await supabase
          .from('doses')
          .insert(newDose)
          .select('*, peptides(name)')
          .single()

        if (insertError) throw insertError

        // Optimistic update
        setDoses((prev) => [data, ...prev])
        return { data, error: null }
      } catch (err) {
        setError(err.message)
        return { data: null, error: err }
      }
    },
    [user]
  )

  const updateDose = useCallback(
    async (id, updates) => {
      if (!user) {
        throw new Error('User must be logged in to update doses')
      }

      try {
        setError(null)

        const { data, error: updateError } = await supabase
          .from('doses')
          .update({
            ...updates,
            updated_at: new Date().toISOString(),
          })
          .eq('id', id)
          .eq('user_id', user.id)
          .select('*, peptides(name)')
          .single()

        if (updateError) throw updateError

        // Optimistic update
        setDoses((prev) =>
          prev.map((d) => (d.id === id ? data : d))
        )
        return { data, error: null }
      } catch (err) {
        setError(err.message)
        return { data: null, error: err }
      }
    },
    [user]
  )

  const deleteDose = useCallback(
    async (id) => {
      if (!user) {
        throw new Error('User must be logged in to delete doses')
      }

      try {
        setError(null)

        const { error: deleteError } = await supabase
          .from('doses')
          .delete()
          .eq('id', id)
          .eq('user_id', user.id)

        if (deleteError) throw deleteError

        // Optimistic update
        setDoses((prev) => prev.filter((d) => d.id !== id))
        return { error: null }
      } catch (err) {
        setError(err.message)
        return { error: err }
      }
    },
    [user]
  )

  useEffect(() => {
    fetchDoses()
  }, [fetchDoses])

  return {
    doses,
    loading,
    error,
    logDose,
    updateDose,
    deleteDose,
    refetch: fetchDoses,
  }
}
