import React from 'react';
import { createRoot } from 'react-dom/client';
import { LandingPage } from './Pages/LandingPage';
import { LoginPage } from './Pages/LoginPage';

import { useAuth } from './hooks/useAuth';
import { Dashboard } from './Pages/Dashboard';
import { Booking } from './Pages/Booking';



function AppRouter() {
    const { user, login, logout, loading } = useAuth();
    const path = window.location.pathname.replace(/\/+$/, '') || '/';
    const isCmsRoute = path.startsWith('/v1/cms');
    const isLoginRoute = path === '/v1/cms/login';
    const isDashboardRoute = path === '/v1/cms/dashboard';
    const isBookingRoute = path === '/v1/cms/booking';

    if (!isCmsRoute) {
        return <LandingPage />;
    }

    if(path === '/'){
      return <LandingPage />;
    }

    if (loading) { 
        return null;
    }

    if (!user && !isLoginRoute) {
        window.location.replace('/v1/cms/login');
        return null;
    }

    if (user && isLoginRoute) {
        window.location.replace('/v1/cms/dashboard');
        return null;
    }

    if (isLoginRoute) {
        return <LoginPage onLogin={login} loading={loading} />;
    }

    if (isDashboardRoute) {
        return <Dashboard user={user} onLogout={logout} />;
    }

    if (isBookingRoute) {
        return <Booking user={user} onLogout={logout} />;
    }

    window.location.replace('/v1/cms/dashboard');
    return null;
}

createRoot(document.getElementById('app')).render(
    <React.StrictMode>
        <AppRouter />
    </React.StrictMode>
);
