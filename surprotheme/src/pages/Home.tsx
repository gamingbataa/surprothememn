import { Hero } from '../components/Hero';
import { FeaturedTemplates } from '../components/FeaturedTemplates';
import { motion } from 'motion/react';

export function Home() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <Hero />
      <FeaturedTemplates />
      
      {/* Platform Features Section */}
      <section className="bg-neutral-900 text-white py-24 mt-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center md:text-left">
            <div>
              <h3 className="text-2xl font-bold mb-4">Шууд ашиглахад бэлэн</h3>
              <p className="text-neutral-400">Орчин үеийн технологиор бүтээгдсэн бөгөөд таны төсөлд шууд ашиглахад бэлэн.</p>
            </div>
            <div>
              <h3 className="text-2xl font-bold mb-4">Бүх төхөөрөмжид нийцтэй</h3>
              <p className="text-neutral-400">Гар утас, таблет, суурин компьютер зэрэг бүхий л дэлгэц дээр гайхалтай харагдах болно.</p>
            </div>
            <div>
              <h3 className="text-2xl font-bold mb-4">Цэвэр бөгөөд цэгцтэй код</h3>
              <p className="text-neutral-400">Олон улсын стандартын дагуу бичигдсэн тул өөрчилж янзлахад маш хялбар.</p>
            </div>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
