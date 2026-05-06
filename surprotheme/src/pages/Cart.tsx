import { motion } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { Trash2, CreditCard, Banknote } from 'lucide-react';
import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { useState } from 'react';

export function Cart() {
  const { cart, removeFromCart, clearCart, user } = useStore();
  const navigate = useNavigate();
  const [checkingOut, setCheckingOut] = useState(false);
  const [showBankInfo, setShowBankInfo] = useState(false);

  const total = cart.reduce((sum, item) => sum + item.template.price, 0);

  const handleCheckoutClick = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setShowBankInfo(true);
  };

  const handleConfirmPayment = async () => {
    if (!user) return;
    
    try {
      setCheckingOut(true);
      
      for (const item of cart) {
        const orderRef = doc(collection(db, 'orders'));
        await setDoc(orderRef, {
          userId: user.uid,
          userEmail: user.email,
          templateId: item.template.id,
          price: item.template.price,
          status: 'pending',
          createdAt: serverTimestamp()
        });
      }
      
      clearCart();
      setShowBankInfo(false);
      alert('Таны захиалга илгээгдлээ. Админ баталгаажуулахыг хүлээнэ үү.');
      navigate('/');
    } catch (error) {
      console.error(error);
      alert('Алдаа гарлаа. Дахин оролдоно уу.');
    } finally {
      setCheckingOut(false);
    }
  };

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
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-4xl mx-auto px-6 py-16"
    >
      <h1 className="text-3xl font-bold tracking-tight mb-8">Таны сагс</h1>
      
      {cart.length === 0 ? (
        <div className="text-center py-16 bg-neutral-50 rounded-2xl border border-neutral-200">
          <p className="text-neutral-500 mb-4">Таны сагс хоосон байна.</p>
          <Link to="/templates" className="inline-flex items-center justify-center bg-black text-white px-6 py-2 rounded-full font-medium hover:bg-neutral-800 transition-colors">
            Загварууд үзэх
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 flex flex-col gap-4">
            {cart.map((item) => (
              <div key={item.id} className="flex gap-4 p-4 border border-neutral-200 rounded-xl items-center">
                <img src={item.template.image} alt={item.template.name} className="w-24 h-24 object-cover rounded-lg" />
                <div className="flex-1">
                  <h3 className="font-semibold text-neutral-900">{item.template.name}</h3>
                  <p className="text-sm text-neutral-500">{categoryMap[item.template.category] || item.template.category}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">${item.template.price}</p>
                  <button 
                    onClick={() => removeFromCart(item.id)}
                    className="text-red-500 hover:bg-red-50 p-2 rounded-full transition-colors mt-2"
                    title="Устгах"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          <div className="lg:col-span-1">
            <div className="border border-neutral-200 p-6 rounded-xl sticky top-24 bg-neutral-50">
              <h2 className="text-xl font-bold mb-4">Төлбөрийн мэдээлэл</h2>
              <div className="flex justify-between items-center mb-2">
                <span className="text-neutral-600">Нийт дүн</span>
                <span className="font-medium">${total}</span>
              </div>
              <div className="flex justify-between items-center mb-6">
                <span className="text-neutral-600">Татвар</span>
                <span className="font-medium">$0</span>
              </div>
              <div className="flex justify-between items-center mb-6 pt-4 border-t border-neutral-200">
                <span className="font-bold">Төлөх дүн</span>
                <span className="font-bold text-xl">${total}</span>
              </div>
              
              {showBankInfo ? (
                <div className="mt-4 p-5 border border-neutral-200 rounded-lg bg-white shadow-sm">
                  <h3 className="font-bold mb-3 flex items-center gap-2">
                    <Banknote className="w-5 h-5 text-green-600" />
                    Төлбөр шилжүүлэх
                  </h3>
                  <div className="space-y-2 mb-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Банк:</span>
                      <span className="font-medium text-neutral-900">Голомт банк</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Данс:</span>
                      <span className="font-mono font-medium text-neutral-900">1605****</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Утга:</span>
                      <span className="font-medium text-neutral-900">{user?.email}</span>
                    </div>
                  </div>
                  <button 
                    onClick={handleConfirmPayment}
                    disabled={checkingOut}
                    className="w-full flex items-center justify-center gap-2 bg-black text-white px-4 py-3 rounded-lg font-medium hover:bg-neutral-800 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {checkingOut ? 'Уншиж байна...' : 'Төлбөр шилжүүлсэн'}
                  </button>
                  <button 
                    onClick={() => setShowBankInfo(false)}
                    className="w-full mt-2 text-sm text-neutral-500 hover:text-black transition-colors"
                  >
                    Буцах
                  </button>
                </div>
              ) : (
                <button 
                  onClick={handleCheckoutClick}
                  disabled={checkingOut}
                  className="w-full flex items-center justify-center gap-2 bg-black text-white px-4 py-3 rounded-lg font-medium hover:bg-neutral-800 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  <CreditCard className="w-4 h-4" />
                  Төлбөр төлөх
                </button>
              )}
              {!user && (
                <p className="text-xs text-neutral-500 text-center mt-3">Төлбөр төлөхийн тулд та нэвтэрч орох шаардлагатай.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
