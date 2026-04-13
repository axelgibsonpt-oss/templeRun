import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useGameStore } from './hooks/useGameStore';
import { LoginScreen } from './screens/LoginScreen';
import { HomeScreen } from './screens/HomeScreen';
import { PlayScreen } from './screens/PlayScreen';
import { LeaderboardScreen } from './screens/LeaderboardScreen';
import { CharactersScreen } from './screens/CharactersScreen';
import { ShopScreen } from './screens/ShopScreen';
import { SkillTreeScreen } from './screens/SkillTreeScreen';
import { SettingsScreen } from './screens/SettingsScreen';

function AuthGuard({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useGameStore((s) => s.isAuthenticated);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginScreen />} />
        <Route
          path="/"
          element={
            <AuthGuard>
              <HomeScreen />
            </AuthGuard>
          }
        />
        <Route
          path="/play"
          element={
            <AuthGuard>
              <PlayScreen />
            </AuthGuard>
          }
        />
        <Route
          path="/leaderboard"
          element={
            <AuthGuard>
              <LeaderboardScreen />
            </AuthGuard>
          }
        />
        <Route
          path="/characters"
          element={
            <AuthGuard>
              <CharactersScreen />
            </AuthGuard>
          }
        />
        <Route
          path="/shop"
          element={
            <AuthGuard>
              <ShopScreen />
            </AuthGuard>
          }
        />
        <Route
          path="/skills"
          element={
            <AuthGuard>
              <SkillTreeScreen />
            </AuthGuard>
          }
        />
        <Route
          path="/settings"
          element={
            <AuthGuard>
              <SettingsScreen />
            </AuthGuard>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
