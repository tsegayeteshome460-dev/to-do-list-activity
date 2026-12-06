import React, { useState } from 'react';
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Icon } from './Icon';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useProfilePhoto } from '@/hooks/useProfilePhoto';

const SIZE = 92;

// On the web: crop the photo to a square and make it small, so it saves easily.
function shrinkOnWeb(uri: string): Promise<string> {
  return new Promise((resolve) => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      resolve(uri);
      return;
    }
    const img = document.createElement('img');
    img.onload = () => {
      try {
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(uri);
          return;
        }
        ctx.drawImage(img, sx, sy, side, side, 0, 0, 256, 256);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      } catch {
        resolve(uri);
      }
    };
    img.onerror = () => resolve(uri);
    img.src = uri;
  });
}

export function ProfilePhoto() {
  const { colors } = useAppTheme();
  const { photo, setPhoto } = useProfilePhoto();
  const [error, setError] = useState('');

  const choose = async () => {
    setError('');
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });
      if (res.canceled || !res.assets || res.assets.length === 0) return;
      const small = await shrinkOnWeb(res.assets[0].uri);
      setPhoto(small);
    } catch {
      setError('Could not open the photo picker. Try again.');
    }
  };

  return (
    <View style={styles.wrap}>
      <Pressable onPress={choose} accessibilityLabel="Change profile photo">
        <View style={[styles.circle, { backgroundColor: colors.primary }]}>
          {photo ? (
            <Image source={{ uri: photo }} style={styles.image} />
          ) : (
            <Icon name="person" size={48} color={colors.onPrimary} />
          )}
        </View>
        <View
          style={[
            styles.badge,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Icon name="camera" size={16} color={colors.primary} />
        </View>
      </Pressable>

      <View style={styles.actions}>
        <Pressable onPress={choose}>
          <Text style={[styles.link, { color: colors.primary }]}>
            {photo ? 'Change photo' : 'Add photo'}
          </Text>
        </Pressable>
        {photo ? (
          <Pressable onPress={() => setPhoto(null)}>
            <Text style={[styles.link, { color: colors.danger }]}>Remove</Text>
          </Pressable>
        ) : null}
      </View>

      {error ? <Text style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 8 },
  circle: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: { width: SIZE, height: SIZE },
  badge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: { flexDirection: 'row', gap: 16 },
  link: { fontSize: 14, fontWeight: '600' },
  error: { fontSize: 12 },
});