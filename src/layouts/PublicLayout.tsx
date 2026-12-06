import { Outlet } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';

export function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body-md">
      <Header />
      <main className="w-full pt-16 bg-surface flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
