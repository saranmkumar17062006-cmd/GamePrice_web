import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-dark flex flex-col items-center justify-center p-6">
        <div className="w-12 h-12 relative mb-4">
          <div className="absolute inset-0 rounded-full border-4 border-brand-purple/10 animate-pulse" />
          <div className="absolute inset-0 rounded-full border-4 border-t-brand-purple border-r-brand-blue animate-spin" />
        </div>
        <p className="text-xs text-slate-500 font-bold tracking-widest uppercase animate-pulse">
          Syncing Neural Link...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};
export default ProtectedRoute;
