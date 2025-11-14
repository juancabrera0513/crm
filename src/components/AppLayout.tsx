// src/components/AppLayout.tsx
import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';

/**
 * Layout sin sidebar:
 * - Muestra el Header (con navegación) en todas las páginas protegidas.
 * - Contenido centrado en un container.
 */
export default function AppLayout() {
  return (
    <div className="min-h-screen bg-gray-100">
      <Header />
      <div className="mx-auto max-w-7xl px-2 sm:px-4 py-4">
        <div className="bg-white rounded-2xl shadow p-3 sm:p-4">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
