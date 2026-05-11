import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Защита для Dashboard: если нет юзера — на логин
export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();

  if (loading) return <div>Хаксли проверяет твою авторизацию...</div>; // Или красивый спиннер

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

// Защита для Login: если юзер уже есть — на дашборд
export const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();

  if (loading) return null; // Ждем проверки, чтобы не моргать формой логина

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};