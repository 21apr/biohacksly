import { createBrowserRouter } from "react-router-dom";
import LoginView from "./components/LoginView";
import Dashboard from "./components/Dashboard";
import NotFound from "./components/NotFound";
import { ProtectedRoute, PublicRoute } from "./components/AuthGuards";
import LandingPage from "./components/pages/LandingPage";

export const router = createBrowserRouter([
    {
        path: "/",
        element: (
            <PublicRoute>
                <LandingPage />
            </PublicRoute>),
    },
    {
        path: "/login",
        element: (
            <PublicRoute>
                <LoginView />
            </PublicRoute>),
    },
    {
        path: "/dashboard",
        element: (
            <ProtectedRoute>
                <Dashboard />
            </ProtectedRoute>)
    },
    {
        path: "*",
        element: <NotFound />
    }
])