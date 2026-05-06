import { TemplateCard } from './TemplateCard';
import { useStore } from '../store/useStore';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export function FeaturedTemplates() {
  const { templates } = useStore();
  const featured = templates.slice(0, 3);

  return (
    <section className="py-24 px-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
        <div className="max-w-2xl">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">Шинээр нэмэгдсэн</h2>
          <p className="text-neutral-500 text-lg">
            Таныг ажлыг хөнгөвчилж, цаг хэмнэх шинэхэн, чанартай загварууд.
          </p>
        </div>
        <Link 
          to="/templates" 
          className="flex items-center gap-2 text-sm font-semibold hover:underline group whitespace-nowrap"
        >
          Бүх загваруудыг үзэх
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {featured.map(template => (
          <TemplateCard key={template.id} template={template} />
        ))}
      </div>
    </section>
  );
}
