import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export function useProgressPhotos() {
  const { user } = useAuth();
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState(null);

  const fetchPhotos = useCallback(async () => {
    if (!user) {
      setPhotos([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('progress_photos')
        .select('*')
        .eq('user_id', user.id)
        .order('taken_at', { ascending: false });

      if (fetchError) throw fetchError;

      // Get signed URLs for each photo
      const photosWithUrls = await Promise.all(
        (data || []).map(async (photo) => {
          const { data: urlData } = await supabase.storage
            .from('progress-photos')
            .createSignedUrl(photo.image_path, 3600); // 1 hour expiry
          return {
            ...photo,
            imageUrl: urlData?.signedUrl || null,
          };
        })
      );

      setPhotos(photosWithUrls);
    } catch (err) {
      console.error('Error fetching photos:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchPhotos();
  }, [fetchPhotos]);

  const uploadPhoto = async (file, pose = 'front', notes = '', takenAt = new Date()) => {
    if (!user) {
      setError('Must be logged in to upload photos');
      return null;
    }

    try {
      setUploading(true);
      setUploadProgress(0);
      setError(null);

      // Generate unique file path
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      // Upload to Supabase Storage
      setUploadProgress(30);
      const { error: uploadError } = await supabase.storage
        .from('progress-photos')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      setUploadProgress(70);

      // Create database record
      const { data, error: insertError } = await supabase
        .from('progress_photos')
        .insert({
          user_id: user.id,
          image_path: fileName,
          pose,
          notes,
          taken_at: takenAt.toISOString(),
        })
        .select()
        .single();

      if (insertError) throw insertError;

      setUploadProgress(100);

      // Get signed URL for the new photo
      const { data: urlData } = await supabase.storage
        .from('progress-photos')
        .createSignedUrl(fileName, 3600);

      const newPhoto = {
        ...data,
        imageUrl: urlData?.signedUrl || null,
      };

      // Add to local state
      setPhotos((prev) => [newPhoto, ...prev]);

      return newPhoto;
    } catch (err) {
      console.error('Error uploading photo:', err);
      setError(err.message);
      return null;
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const deletePhoto = async (photoId, imagePath) => {
    if (!user) return false;

    try {
      setError(null);

      // Delete from storage
      const { error: storageError } = await supabase.storage
        .from('progress-photos')
        .remove([imagePath]);

      if (storageError) console.warn('Storage delete warning:', storageError);

      // Delete from database
      const { error: deleteError } = await supabase
        .from('progress_photos')
        .delete()
        .eq('id', photoId)
        .eq('user_id', user.id);

      if (deleteError) throw deleteError;

      // Remove from local state
      setPhotos((prev) => prev.filter((p) => p.id !== photoId));
      return true;
    } catch (err) {
      console.error('Error deleting photo:', err);
      setError(err.message);
      return false;
    }
  };

  const updatePhotoNotes = async (photoId, notes) => {
    if (!user) return false;

    try {
      setError(null);

      const { error: updateError } = await supabase
        .from('progress_photos')
        .update({ notes })
        .eq('id', photoId)
        .eq('user_id', user.id);

      if (updateError) throw updateError;

      // Update local state
      setPhotos((prev) =>
        prev.map((p) => (p.id === photoId ? { ...p, notes } : p))
      );
      return true;
    } catch (err) {
      console.error('Error updating photo:', err);
      setError(err.message);
      return false;
    }
  };

  return {
    photos,
    loading,
    uploading,
    uploadProgress,
    error,
    uploadPhoto,
    deletePhoto,
    updatePhotoNotes,
    refreshPhotos: fetchPhotos,
  };
}
