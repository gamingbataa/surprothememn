import { useState } from 'react';
import { motion } from 'motion/react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { TemplateCard } from '../components/TemplateCard';
import { Search, Filter } from 'lucide-react';

const categories = ["Бүгд", "Портфолио", "Цахим дэлгүүр", "Landing Page", "Хянах самбар", "Блог", "Байгууллага"];
const types = ["Бүгд", "Үнэгүй", "Үнэтэй"];

export function Templates() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const { templates } = useStore();
  
  // Update selection logic to handle English query params (from footer) or Mongolian
  const selectedCategoryRaw = searchParams.get("category") || "Бүгд";
  // Translate back if query is in English
  const categoryMap: Record<string, string> = {
    "All": "Бүгд",
    "Portfolio": "Портфолио",
    "E-Commerce": "Цахим дэлгүүр",
    "Free": "Үнэгүй",
    "Premium": "Үнэтэй"
  };
  const selectedCategory = categoryMap[selectedCategoryRaw] || selectedCategoryRaw;
  
  const selectedTypeRaw = searchParams.get("type") || "Бүгд";
  const selectedType = categoryMap[selectedTypeRaw] || selectedTypeRaw;

  const handleCategoryChange = (cat: string) => {
    if (cat === "Бүгд" && selectedType === "Бүгд") {
      setSearchParams({});
    } else {
      searchParams.set("category", cat);
      setSearchParams(searchParams);
    }
  };

  const handleTypeChange = (type: string) => {
    if (type === "Бүгд" && selectedCategory === "Бүгд") {
      setSearchParams({});
    } else {
      searchParams.set("type", type);
      setSearchParams(searchParams);
    }
  };

  const filteredTemplates = templates.filter(t => {
    const matchesSearch = t.name.toLowerCase().includes(search.toLowerCase()) || t.description.toLowerCase().includes(search.toLowerCase());
    
    // Convert template English categories to Mongolian for comparison
    const templateCatMongolian = categoryMap[t.category] || t.category;
    
    const matchesCategory = selectedCategory === "Бүгд" || templateCatMongolian === selectedCategory || (selectedCategory === "Үнэгүй" && t.isFree) || (selectedCategory === "Үнэтэй" && !t.isFree);
    const matchesType = selectedType === "Бүгд" || (selectedType === "Үнэгүй" && t.isFree) || (selectedType === "Үнэтэй" && !t.isFree);
    
    return matchesSearch && matchesCategory && matchesType;
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-7xl mx-auto px-6 py-16"
    >
      <div className="mb-12">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">Загваруудын дэлгүүр</h1>
        <p className="text-neutral-500 text-lg max-w-2xl">
          Шууд ашиглахад бэлэн манай шилдэг вэбсайт загваруудаас сонголтоо хийгээрэй.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Sidebar Filters */}
        <div className="w-full md:w-64 flex flex-col gap-8 shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input 
              type="text"
              placeholder="Загвар хайх..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-neutral-100 border-none rounded-lg text-sm focus:ring-2 focus:ring-black outline-none transition-shadow"
            />
          </div>

          <div>
            <h3 className="font-semibold mb-4 flex items-center gap-2 text-sm uppercase tracking-wider text-neutral-900">
              <Filter className="w-4 h-4" /> Ангилал
            </h3>
            <div className="flex flex-col gap-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => handleCategoryChange(cat)}
                  className={`text-left text-sm px-3 py-2 rounded-md transition-colors ${
                    (selectedCategory === cat || (cat === "Бүгд" && !categories.includes(selectedCategory) && selectedCategory !== "Үнэгүй" && selectedCategory !== "Үнэтэй"))
                      ? 'bg-black text-white font-medium' 
                      : 'text-neutral-600 hover:bg-neutral-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-neutral-900">
              Үнэ
            </h3>
            <div className="flex flex-col gap-2">
              {types.map(type => (
                <button
                  key={type}
                  onClick={() => handleTypeChange(type)}
                  className={`text-left text-sm px-3 py-2 rounded-md transition-colors ${
                    selectedType === type
                      ? 'bg-neutral-200 text-black font-medium' 
                      : 'text-neutral-600 hover:bg-neutral-100'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Grid */}
        <div className="flex-1 w-full">
          {filteredTemplates.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredTemplates.map(template => (
                <TemplateCard key={template.id} template={template} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-neutral-50 rounded-2xl border border-neutral-200">
              <p className="text-neutral-500">Таны хайлтад тохирох загвар олдсонгүй.</p>
              <button 
                onClick={() => {setSearch(''); setSearchParams({});}}
                className="mt-4 text-black font-medium hover:underline"
              >
                Бүх шүүлтүүрийг цэвэрлэх
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
