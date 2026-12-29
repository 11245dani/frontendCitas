import { Outlet } from 'react-router-dom';
import { ClientSidebar } from './ClientSidebar';
import { FavoritesProvider } from '../../context/FavoritesContext';


export function ClientLayout() {
  return (
    <FavoritesProvider>
    <div className="flex flex-col md:flex-row min-h-screen bg-cream">
      <ClientSidebar />
      <main className="flex-1 min-w-0">
        <Outlet />
      </main>
    </div>
    </FavoritesProvider>
  );
}