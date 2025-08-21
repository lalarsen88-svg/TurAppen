import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../supabase';

export async function pickFromLibrary() {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) throw new Error('Tillatelse til bildebibliotek kreves');
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, quality: 0.8
  });
  if (res.canceled) return null;
  return res.assets[0];
}

export async function uploadImageToBucket(localAsset, bucket, path) {
  const resp = await fetch(localAsset.uri);
  const blob = await resp.blob();
  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, blob, { upsert: true, contentType: localAsset.mimeType || 'image/jpeg' });
  if (error) throw error;
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

export async function pickAvatarFromLibrary() {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) throw new Error('Tillatelse til bildebibliotek kreves');
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [1, 1], quality: 0.8
  });
  if (res.canceled) return null;
  return res.assets[0];
}

export async function uploadAvatar(localAsset, userId) {
  const ext = (localAsset.fileName || localAsset.uri).split('.').pop() || 'jpg';
  const path = `avatars/${userId}.${ext}`;
  return uploadImageToBucket(localAsset, 'avatars', path);
}
