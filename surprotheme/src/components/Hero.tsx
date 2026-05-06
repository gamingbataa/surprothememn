import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';

export function Hero() {
  return (
    <section className="relative pt-24 pb-32 overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 -translate-y-12 translate-x-1/3 w-[800px] h-[800px] bg-neutral-100/50 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/3 w-[600px] h-[600px] bg-neutral-50/80 rounded-full blur-3xl -z-10" />
      
      <div className="max-w-7xl mx-auto px-6 flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200 text-sm font-medium mb-8"
        >
          <Sparkles className="w-4 h-4 text-neutral-600" />
          <span>Шинэ гайхалтай загварууд нэмэгдлээ</span>
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl md:text-7xl font-bold tracking-tight text-neutral-900 max-w-4xl mb-6 leading-[1.1]"
        >
          Вэбсайтаа илүү сайн, <span className="text-neutral-400">илүү хурдан бүтээнэ.</span>
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-lg md:text-xl text-neutral-500 max-w-2xl mb-10"
        >
          Орчин үеийн, найдвартай вэбсайт загваруудаас сонголтоо хийж, төслөө маш хурдан хугацаанд эхлүүлээрэй.
        </motion.p>
        
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4"
        >
          <Link 
            to="/templates"
            className="inline-flex items-center justify-center gap-2 bg-black text-white px-8 py-4 rounded-full font-medium hover:bg-neutral-800 transition-all hover:scale-105"
          >
            Загварууд үзэх <ArrowRight className="w-4 h-4" />
          </Link>
          <Link 
            to="/templates?category=Free"
            className="inline-flex items-center justify-center gap-2 bg-white text-black px-8 py-4 rounded-full font-medium border border-neutral-200 hover:bg-neutral-50 transition-all"
          >
            Үнэгүй загварууд
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
