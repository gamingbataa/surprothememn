import { Link, useLocation } from 'react-router-dom';
import { LayoutTemplate, Menu, X, ShoppingCart, LogOut } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../store/useStore';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { user, userProfile, cart } = useStore();

  const links = [
    { name: 'Нүүр', path: '/' },
    { name: 'Загварууд', path: '/templates' },
  ];
  
  if (userProfile?.role === 'admin') {
    links.push({ name: 'Админ', path: '/admin' });
  }

  const handleSignOut = () => {
    signOut(auth);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-neutral-200 bg-white/80 backdrop-blur-md">
      <div className="flex h-16 items-center px-6 max-w-7xl mx-auto justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <LayoutTemplate className="w-6 h-6 text-black group-hover:rotate-12 transition-transform" />
          <span className="font-bold text-xl tracking-tight text-black">SurPro<span className="text-neutral-500">Theme</span></span>
        </Link>
        
        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          {links.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={cn(
                "text-sm font-medium transition-colors hover:text-black",
                location.pathname === link.path ? "text-black" : "text-neutral-500"
              )}
            >
              {link.name}
            </Link>
          ))}
        </nav>
        
        <div className="hidden md:flex items-center gap-4">
          <Link to="/cart" className="relative p-2 text-neutral-600 hover:text-black transition-colors" title="Сагс">
            <ShoppingCart className="w-5 h-5" />
            {cart.length > 0 && (
              <span className="absolute top-0 right-0 w-4 h-4 bg-black text-white text-[10px] font-bold flex items-center justify-center rounded-full">
                {cart.length}
              </span>
            )}
          </Link>
          {user ? (
            <div className="flex items-center gap-3 ml-2">
              <span className="text-sm font-medium text-neutral-700">{userProfile?.displayName}</span>
              <button onClick={handleSignOut} className="p-2 text-neutral-500 hover:text-black" title="Гарах">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link to="/login" className="text-sm font-medium bg-black text-white px-4 py-2 rounded-full hover:bg-neutral-800 transition-colors">
              Нэвтрэх
            </Link>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button className="md:hidden" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-neutral-200 bg-white overflow-hidden"
          >
            <nav className="flex flex-col p-4 gap-4">
              {links.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="px-4 py-2 text-sm font-medium hover:bg-neutral-50 rounded-lg text-neutral-800"
                  onClick={() => setIsOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
              <Link to="/cart" className="px-4 py-2 text-sm font-medium hover:bg-neutral-50 rounded-lg flex items-center justify-between" onClick={() => setIsOpen(false)}>
                Сагс {cart.length > 0 && <span className="bg-black text-white text-xs px-2 py-0.5 rounded-full">{cart.length}</span>}
              </Link>
              <div className="h-px w-full bg-neutral-200 my-2" />
              {user ? (
                <button onClick={() => { handleSignOut(); setIsOpen(false); }} className="px-4 py-2 text-left text-sm font-medium text-neutral-800 flex items-center gap-2">
                  <LogOut className="w-4 h-4" /> Гарах
                </button>
              ) : (
                <Link to="/login" className="px-4 py-2 text-sm font-medium bg-black w-fit text-white rounded-full" onClick={() => setIsOpen(false)}>
                  Нэвтрэх
                </Link>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
