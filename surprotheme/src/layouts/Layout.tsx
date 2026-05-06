import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { ChatBox } from '../components/ChatBox';

export function Layout() {
  return (
    <div className="min-h-screen flex flex-col font-sans text-neutral-900 selection:bg-black selection:text-white">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ChatBox />
    </div>
  );
}
