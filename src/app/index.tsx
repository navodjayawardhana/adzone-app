import { Redirect } from 'expo-router';
import { useAuthStore } from '@/stores';

export default function Index() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  // Redirect to tabs (home) or auth based on authentication status
  // For now, allow unauthenticated users to browse
  return <Redirect href="/(tabs)" />;
}
