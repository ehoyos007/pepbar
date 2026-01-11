import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

export function useProfile() {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchProfile = useCallback(async () => {
    if (!user) {
      setProfile(null)
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      const { data, error: fetchError } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single()

      if (fetchError && fetchError.code !== 'PGRST116') {
        // PGRST116 = no rows returned, which is fine for new users
        throw fetchError
      }

      setProfile(data || null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user])

  const updateProfile = useCallback(
    async (updates) => {
      if (!user) {
        throw new Error('User must be logged in to update profile')
      }

      try {
        setError(null)

        const profileData = {
          id: user.id,
          display_name: updates.display_name,
          age: updates.age,
          weight_lbs: updates.weight_lbs,
          experience_level: updates.experience_level,
          has_seen_onboarding: updates.has_seen_onboarding,
          updated_at: new Date().toISOString(),
        }

        // Remove undefined fields
        Object.keys(profileData).forEach(key => {
          if (profileData[key] === undefined) {
            delete profileData[key]
          }
        })

        const { data, error: upsertError } = await supabase
          .from('users')
          .upsert(profileData, { onConflict: 'id' })
          .select()
          .single()

        if (upsertError) throw upsertError

        setProfile(data)
        return { data, error: null }
      } catch (err) {
        setError(err.message)
        return { data: null, error: err }
      }
    },
    [user]
  )

  useEffect(() => {
    fetchProfile()
  }, [fetchProfile])

  return {
    profile,
    loading,
    error,
    updateProfile,
    refetch: fetchProfile,
  }
}
