import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Check, Download, ExternalLink, ShoppingCart, Clock } from 'lucide-react';
import { useStore } from '../store/useStore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { query, collection, where, getDocs } from 'firebase/firestore';
import { useState, useEffect } from 'react';

export function TemplateDetail() {
  const { id } = useParams();
  const { addToCart, cart, user, templates } = useStore();
  const template = templates.find(t => t.id === id);
  const navigate = useNavigate();
  const [orderStatus, setOrderStatus] = useState<string | null>(null);

  useEffect(() => {
    const checkPurchased = async () => {
      if (!user || !template || template.isFree) return;
      try {
        const q = query(
          collection(db, 'orders'),
          where('userId', '==', user.uid),
          where('templateId', '==', template.id)
        );
        const snap = await getDocs(q);
        if (!snap.empty) {
          // get latest or approved
          const docs = snap.docs.map(d => d.data());
          const approved = docs.find(d => d.status === 'approved');
          const pending = docs.find(d => d.status === 'pending');
          if (approved) setOrderStatus('approved');
          else if (pending) setOrderStatus('pending');
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'orders');
      }
    };
    checkPurchased();
  }, [user, template]);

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

  if (!template) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <h1 className="text-2xl font-bold mb-4">Загвар олдсонгүй</h1>
        <Link to="/templates" className="text-neutral-500 hover:text-black">Дэлгүүр рүү буцах</Link>
      </div>
    );
  }

  const handleAction = () => {
    if (template.isFree || orderStatus === 'approved') {
      const element = document.createElement("a");
      const file = new Blob([`Энэ бол ${template.name} загварын файл юм.\n\nБаярлалаа!`], {type: 'text/plain'});
      element.href = URL.createObjectURL(file);
      element.download = `${template.name.replace(/\s+/g, '-').toLowerCase()}-template.txt`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    } else if (orderStatus === 'pending') {
      alert('Таны захиалга админ баталгаажуулахыг хүлээж байна.');
    } else {
      addToCart(template);
      navigate('/cart');
    }
  };

  const isInCart = cart.some(item => item.templateId === template.id);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-7xl mx-auto px-6 py-12"
    >
      <Link to="/templates" className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-black mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Буцах
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left Column - Image */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          <div className="rounded-2xl overflow-hidden border border-neutral-200 bg-neutral-100">
            <img src={template.image} alt={template.name} className="w-full object-cover" />
          </div>
          
          <div className="prose prose-neutral max-w-none">
            <h2 className="text-2xl font-bold mb-4">Дэлгэрэнгүй</h2>
            <p className="text-neutral-600 mb-6">{template.description}</p>
            <p className="text-neutral-600">
              Энэхүү загвар нь орчин үеийн стандартын дагуу бичигдсэн тул таны төсөлд хэрэгтэй бүхий л боломжуудыг агуулсан. Цэвэр код болон хэрэглэгчийн туршлагад суурилж хялбархан өөрчлөх боломжтойгоор бүтээгдсэн.
            </p>
          </div>
        </div>

        {/* Right Column - Details & Sticky CTA */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 border border-neutral-200 rounded-2xl p-6 bg-white shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-2xl font-bold mb-1">{template.name}</h1>
                <p className="text-sm text-neutral-500">{categoryMap[template.category] || template.category}</p>
              </div>
              <div className="text-right">
                {template.isFree ? (
                  <span className="text-2xl font-bold">Үнэгүй</span>
                ) : (
                  <span className="text-2xl font-bold">${template.price}</span>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-3 my-8">
              {template.demoUrl && template.demoUrl !== "#" ? (
                <a 
                  href={template.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-white border border-neutral-200 rounded-xl font-medium hover:bg-neutral-50 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" /> Урьдчилан үзэх
                </a>
              ) : (
                <button 
                  disabled
                  className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-neutral-100 border border-neutral-200 text-neutral-400 rounded-xl font-medium cursor-not-allowed"
                  title="Урьдчилан үзэх боломжгүй байна"
                >
                  <ExternalLink className="w-4 h-4" /> Урьдчилан үзэх
                </button>
              )}
              <button 
                onClick={handleAction}
                className={`flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl font-medium transition-colors ${
                  orderStatus === 'pending' ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200' :
                  (isInCart && !template.isFree && orderStatus !== 'approved') ? 'bg-neutral-200 text-black cursor-not-allowed' :
                  'bg-black text-white hover:bg-neutral-800'
                }`}
                disabled={(isInCart && !template.isFree && orderStatus !== 'approved') || orderStatus === 'pending'}
              >
                {template.isFree || orderStatus === 'approved' ? (
                  <><Download className="w-4 h-4" /> Татах</>
                ) : orderStatus === 'pending' ? (
                  <><Clock className="w-4 h-4" /> Баталгаажуулж байна</>
                ) : isInCart ? (
                  "Сагсанд байна"
                ) : (
                  <><ShoppingCart className="w-4 h-4" /> Сагсанд нэмэх</>
                )}
              </button>
            </div>

            <div className="border-t border-neutral-100 pt-6">
              <h3 className="font-medium text-sm text-neutral-900 mb-4 uppercase tracking-wider">Боломжууд</h3>
              <ul className="flex flex-col gap-3">
                {template.features?.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-neutral-600">
                    <Check className="w-4 h-4 text-black shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
                <li className="flex items-start gap-3 text-sm text-neutral-600">
                  <Check className="w-4 h-4 text-black shrink-0 mt-0.5" />
                  <span>Үнэгүй шинэчлэлт</span>
                </li>
                <li className="flex items-start gap-3 text-sm text-neutral-600">
                  <Check className="w-4 h-4 text-black shrink-0 mt-0.5" />
                  <span>6 сарын тусламж үйлчилгээ</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
