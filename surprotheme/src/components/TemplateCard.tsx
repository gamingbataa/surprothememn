import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Download, Eye } from 'lucide-react';
import { Template } from '../data/templates';
import { cn } from '../lib/utils';

export function TemplateCard({ template }: { template: Template; key?: string | number | null }) {
  const navigate = useNavigate();
  const categoryMap: Record<string, string> = {
    "All": "Бүгд",
    "Portfolio": "Портфолио",
    "E-Commerce": "Цахим дэлгүүр",
    "Free": "Үнэгүй",
    "Premium": "Үнэтэй",
    "Dashboard": "Хянах самбар",
    "Blog": "Блог",
    "Corporate": "Байгууллага",
    "Landing Page": "Landing Page"
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      className="group flex flex-col gap-3"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-neutral-100 border border-neutral-200/60">
        <img 
          src={template.image} 
          alt={template.name} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        
        {/* Overlay */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3 backdrop-blur-sm">
          {template.demoUrl && template.demoUrl !== "#" ? (
            <a 
              href={template.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white text-black p-3 rounded-full hover:scale-110 transition-transform"
              title="Урьдчилан үзэх"
            >
              <Eye className="w-5 h-5" />
            </a>
          ) : (
            <Link 
              to={`/templates/${template.id}`} 
              className="bg-white text-black p-3 rounded-full hover:scale-110 transition-transform"
              title="Дэлгэрэнгүй үзэх"
            >
              <Eye className="w-5 h-5" />
            </Link>
          )}
          <button 
            onClick={() => navigate(`/templates/${template.id}`)}
            className="bg-white text-black p-3 rounded-full hover:scale-110 transition-transform"
            title="Татах"
          >
            <Download className="w-5 h-5" />
          </button>
        </div>
        
        {/* Badges */}
        <div className="absolute top-4 left-4 flex gap-2">
          {template.isFree ? (
            <span className="bg-white/90 backdrop-blur text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
              Үнэгүй
            </span>
          ) : (
            <span className="bg-black/90 text-white backdrop-blur text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
              ${template.price}
            </span>
          )}
          <span className="bg-white/90 backdrop-blur text-xs font-medium px-3 py-1 rounded-full shadow-sm text-neutral-600">
            {categoryMap[template.category] || template.category}
          </span>
        </div>
      </div>
      
      <div className="flex flex-col gap-1 px-1">
        <h3 className="font-semibold text-lg text-neutral-900 group-hover:text-black transition-colors">
          <Link to={`/templates/${template.id}`}>{template.name}</Link>
        </h3>
        <p className="text-sm text-neutral-500 line-clamp-1">{template.description}</p>
      </div>
    </motion.div>
  );
}
