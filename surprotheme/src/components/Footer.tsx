import { Link } from 'react-router-dom';
import { LayoutTemplate, Menu, X, Github, Twitter, Linkedin } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-neutral-50 px-6 py-12 md:py-20 text-neutral-600">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
        <div className="md:col-span-1">
          <Link to="/" className="flex items-center gap-2 mb-4 text-neutral-900">
            <LayoutTemplate className="w-6 h-6" />
            <span className="font-bold text-xl tracking-tight">SurProTheme</span>
          </Link>
          <p className="text-sm">
            Вэб хөгжүүлэгчид болон дизайнеруудад зориулсан дэлгүүр. Орчин үеийн, минимал загваруудын тусламжтайгаар илүү хурдан бүтээнэ үү.
          </p>
        </div>
        
        <div>
          <h3 className="font-semibold text-neutral-900 mb-4 uppercase text-xs tracking-wider">Дэлгүүр</h3>
          <ul className="space-y-3 text-sm">
            <li><Link to="/templates" className="hover:text-black transition-colors">Бүх загвар</Link></li>
            <li><Link to="/templates?category=Free" className="hover:text-black transition-colors">Үнэгүй загвар</Link></li>
            <li><Link to="/templates?category=Premium" className="hover:text-black transition-colors">Үнэтэй загвар</Link></li>
          </ul>
        </div>
        
        <div>
          <h3 className="font-semibold text-neutral-900 mb-4 uppercase text-xs tracking-wider">Тусламж</h3>
          <ul className="space-y-3 text-sm">
            <li><a href="#" className="hover:text-black transition-colors">Бичиг баримт</a></li>
            <li><a href="#" className="hover:text-black transition-colors">Заавар зөвлөгөө</a></li>
            <li><a href="#" className="hover:text-black transition-colors">Блог</a></li>
            <li><a href="#" className="hover:text-black transition-colors">Холбоо барих</a></li>
          </ul>
        </div>
        
        <div>
          <h3 className="font-semibold text-neutral-900 mb-4 uppercase text-xs tracking-wider">Холбоос</h3>
          <div className="flex gap-4 mb-4">
            <a href="#" className="text-neutral-400 hover:text-black transition-colors">
              <Twitter className="w-5 h-5" />
            </a>
            <a href="#" className="text-neutral-400 hover:text-black transition-colors">
              <Github className="w-5 h-5" />
            </a>
            <a href="#" className="text-neutral-400 hover:text-black transition-colors">
              <Linkedin className="w-5 h-5" />
            </a>
          </div>
          <p className="text-xs text-neutral-500">
            © {new Date().getFullYear()} SurProTheme. Бүх эрх хуулиар хамгаалагдсан.
          </p>
        </div>
      </div>
    </footer>
  );
}
