import React from 'react';
import { Stack } from 'expo-router';
import { colors } from '@/theme';

export default function ProtectedLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background.primary },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="ad/[id]" />
      <Stack.Screen name="post-ad/details" />
      <Stack.Screen name="post-ad/images" />
      <Stack.Screen name="post-ad/package" />
      <Stack.Screen name="post-ad/payment" />
      <Stack.Screen name="edit-profile" />
      <Stack.Screen name="settings" />
      <Stack.Screen name="membership" />
      <Stack.Screen name="change-password" />
    </Stack>
  );
}
