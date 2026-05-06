import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { collection, query, getDocs, updateDoc, doc, deleteDoc, onSnapshot, orderBy, addDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useStore } from '../store/useStore';
import { User, CreditCard, MessageSquare, Save, Trash2, Check, X, Send, ShieldAlert, Edit2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Admin() {
  const [activeTab, setActiveTab] = useState<'users' | 'orders' | 'chats' | 'templates'>('orders');
  const { userProfile, templates, authLoading } = useStore();
  
  const [users, setUsers] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [activeChatUser, setActiveChatUser] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editingUserName, setEditingUserName] = useState('');

  // Fetch users & orders
  useEffect(() => {
    if (authLoading || userProfile?.role !== 'admin') return;

    const unsubscribeUsers = onSnapshot(collection(db, 'users'), (snap) => {
      setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => {
      console.error(err);
    });

    const unsubscribeOrders = onSnapshot(query(collection(db, 'orders'), orderBy('createdAt', 'desc')), (snap) => {
      setOrders(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => {
      console.error(err);
    });

    return () => {
      unsubscribeUsers();
      unsubscribeOrders();
    };
  }, [userProfile, authLoading]);

  // Listen to chat for active user
  useEffect(() => {
    if (authLoading || !activeChatUser || userProfile?.role !== 'admin') return;
    
    const q = query(collection(db, `users/${activeChatUser}/chats`), orderBy('createdAt', 'asc'));
    const unsubscribe = onSnapshot(q, (snap) => {
      setChatMessages(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      
      // mark user messages as read
      snap.docs.forEach(docSnap => {
        const data = docSnap.data();
        if (data.sender === 'user' && !data.isRead) {
          updateDoc(doc(db, `users/${activeChatUser}/chats`, docSnap.id), { isRead: true })
            .catch(e => console.error(e));
        }
      });
    });

    return () => unsubscribe();
  }, [activeChatUser, userProfile, authLoading]);

  if (authLoading) {
    return (
      <div className="p-16 flex justify-center min-h-[60vh] items-center">
        <div className="w-8 h-8 border-4 border-black border-t-transparent flex items-center justify-center animate-spin rounded-full"></div>
      </div>
    );
  }

  if (userProfile?.role !== 'admin') {
    return (
      <div className="p-16 flex flex-col items-center justify-center min-h-[60vh] text-center">
        <ShieldAlert className="w-16 h-16 text-yellow-500 mb-4" />
        <h1 className="text-2xl font-bold mb-2">Хандах эрхгүй байна</h1>
        <p className="text-neutral-500 mb-6">
          Энэ хэсэгт хандахын тулд та админ эрхтэй байх шаардлагатай. <br />
          Та <b>gamingbataa123@gmail.com</b> хаягаар бүртгүүлэн нэвтэрч ороод админ эрхээ ашиглах боломжтой.
        </p>
        <Link to="/login" className="bg-black text-white px-6 py-2 rounded-lg font-medium hover:bg-neutral-800">
          Нэвтрэх хэсэг рүү очих
        </Link>
      </div>
    );
  }

  const handleUpdateRole = async (userId: string, newRole: string) => {
    try {
      await updateDoc(doc(db, 'users', userId), { role: newRole });
      setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
    } catch(err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${userId}`);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { status });
      setOrders(orders.map(o => o.id === orderId ? { ...o, status } : o));

      const order = orders.find(o => o.id === orderId);
      if (order && status === 'approved') {
        const template = templates.find(t => t.id === order.templateId);
        const templateName = template ? template.name : 'Загвар';
        await addDoc(collection(db, `users/${order.userId}/chats`), {
          text: `Таны захиалсан "${templateName}" загварын төлбөр баталгаажлаа. Та загвараа дараах холбоосоор орж татаж авна уу: ${window.location.origin}/templates/${order.templateId}`,
          sender: 'admin',
          isRead: false,
          createdAt: serverTimestamp()
        });
      } else if (order && status === 'rejected') {
        const template = templates.find(t => t.id === order.templateId);
        const templateName = template ? template.name : 'Загвар';
        await addDoc(collection(db, `users/${order.userId}/chats`), {
          text: `Таны захиалсан "${templateName}" загварын төлбөр цуцлагдлаа. Төлбөр тооцооны мэдээллээ шалгаад дахин оролдоно уу.`,
          sender: 'admin',
          isRead: false,
          createdAt: serverTimestamp()
        });
      }
    } catch(err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const handleSendAdminMessage = async (e: any) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChatUser) return;

    try {
      await addDoc(collection(db, `users/${activeChatUser}/chats`), {
        text: newMessage,
        sender: 'admin',
        isRead: false,
        createdAt: serverTimestamp()
      });
      setNewMessage('');
    } catch(err) {
      handleFirestoreError(err, OperationType.CREATE, `users/${activeChatUser}/chats`);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm("Энэ хэрэглэгчийг устгах уу?")) return;
    try {
      await deleteDoc(doc(db, 'users', userId));
      setUsers(users.filter(u => u.id !== userId));
    } catch(err) {
      console.error(err);
      alert("Failed to delete user doc");
    }
  };

  const handleUpdateUserName = async (userId: string) => {
    try {
      await updateDoc(doc(db, 'users', userId), { displayName: editingUserName });
      setUsers(users.map(u => u.id === userId ? { ...u, displayName: editingUserName } : u));
      setEditingUserId(null);
    } catch(err) {
      alert("Алдаа гарлаа");
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!window.confirm("Энэ гүйлгээг устгах уу?")) return;
    try {
      await deleteDoc(doc(db, 'orders', orderId));
      setOrders(orders.filter(o => o.id !== orderId));
    } catch(err) {
      alert("Алдаа гарлаа");
    }
  };

  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
  const [editingTemplate, setEditingTemplate] = useState<any>(null);

  const handleDeleteTemplate = async (templateId: string) => {
    if (!window.confirm("Энэ загварыг устгах уу?")) return;
    try {
      await deleteDoc(doc(db, 'templates', templateId));
    } catch(err) {
      alert("Алдаа гарлаа: " + err);
    }
  };

  const handleSaveTemplate = async () => {
    if (!editingTemplate) return;
    try {
      if (editingTemplateId) {
        await updateDoc(doc(db, 'templates', editingTemplateId), editingTemplate);
      } else {
        await addDoc(collection(db, 'templates'), { ...editingTemplate, createdAt: serverTimestamp() });
      }
      setEditingTemplateId(null);
      setEditingTemplate(null);
    } catch(err) {
      alert("Алдаа гарлаа: " + err);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 800000) { // ~800kb limit
        alert("Зурагны хэмжээ 800kb-с бага байх ёстой.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditingTemplate((prev: any) => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const startEditTemplate = (template: any) => {
    setEditingTemplateId(template.id);
    setEditingTemplate({
      name: template.name,
      price: template.price,
      description: template.description,
      isFree: template.isFree,
      category: template.category,
      image: template.image,
      demoUrl: template.demoUrl || '',
    });
  };

  const startAddTemplate = () => {
    setEditingTemplateId(null);
    setEditingTemplate({
      name: '',
      price: 0,
      description: '',
      isFree: false,
      category: 'Portfolio',
      image: '',
      demoUrl: '',
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-7xl mx-auto px-6 py-12"
    >
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Админ хянах самбар</h1>
        <p className="text-neutral-500">Хэрэглэгчид, гүйлгээ болон тусламжийн чат удирдах.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Admin Sidebar */}
        <div className="w-full md:w-64 flex flex-col gap-2 shrink-0">
          <button 
            onClick={() => setActiveTab('orders')}
            className={`flex items-center gap-2 text-left px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'orders' ? 'bg-black text-white' : 'hover:bg-neutral-100 text-neutral-600'}`}
          >
            <CreditCard className="w-4 h-4" /> Гүйлгээнүүд
          </button>
          <button 
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-2 text-left px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'users' ? 'bg-black text-white' : 'hover:bg-neutral-100 text-neutral-600'}`}
          >
            <User className="w-4 h-4" /> Хэрэглэгчид
          </button>
          <button 
            onClick={() => setActiveTab('templates')}
            className={`flex items-center gap-2 text-left px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'templates' ? 'bg-black text-white' : 'hover:bg-neutral-100 text-neutral-600'}`}
          >
            <Save className="w-4 h-4" /> Загварууд
          </button>
          <button 
            onClick={() => setActiveTab('chats')}
            className={`flex items-center gap-2 text-left px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'chats' ? 'bg-black text-white' : 'hover:bg-neutral-100 text-neutral-600'}`}
          >
            <MessageSquare className="w-4 h-4" /> Тусламжийн чат
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 w-full bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          {activeTab === 'orders' && (
            <div>
              <h2 className="text-xl font-bold mb-6">Гүйлгээнүүд</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200 bg-neutral-50">
                      <th className="p-3 font-semibold text-neutral-600">ID</th>
                      <th className="p-3 font-semibold text-neutral-600">Хэрэглэгч</th>
                      <th className="p-3 font-semibold text-neutral-600">Загвар</th>
                      <th className="p-3 font-semibold text-neutral-600">Үнэ</th>
                      <th className="p-3 font-semibold text-neutral-600">Төлөв</th>
                      <th className="p-3 font-semibold text-neutral-600 text-right">Үйлдэл</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.length === 0 ? (
                      <tr><td colSpan={6} className="p-4 text-center text-neutral-500">Гүйлгээ олдсонгүй</td></tr>
                    ) : orders.map(order => (
                      <tr key={order.id} className="border-b border-neutral-100 last:border-none">
                        <td className="p-3 font-medium font-mono text-xs truncate max-w-[100px]">{order.id.slice(0, 8)}...</td>
                        <td className="p-3 text-neutral-500 truncate max-w-[150px]" title={order.userEmail || order.userId}>
                          {order.userEmail || users.find(u => u.id === order.userId)?.email || order.userId}
                        </td>
                        <td className="p-3 font-medium">
                          {templates.find(t => t.id === order.templateId)?.name || order.templateId}
                        </td>
                        <td className="p-3">${order.price}</td>
                        <td className="p-3">
                          <span className={`px-2 py-1 rounded-full text-[10px] uppercase font-bold tracking-wider ${
                            order.status === 'approved' ? 'bg-green-100 text-green-700' :
                            order.status === 'rejected' ? 'bg-red-100 text-red-700' :
                            'bg-yellow-100 text-yellow-700'
                          }`}>
                            {order.status === 'approved' ? 'Зөвшөөрсөн' : 
                             order.status === 'rejected' ? 'Цуцалсан' : 'Хүлээгдэж буй'}
                          </span>
                        </td>
                        <td className="p-3 text-right whitespace-nowrap">
                          {order.status === 'pending' && (
                            <>
                              <button onClick={() => handleUpdateOrderStatus(order.id, 'approved')} className="text-green-600 hover:bg-green-50 p-1.5 rounded mr-1" title="Зөвшөөрөх">
                                <Check className="w-4 h-4" />
                              </button>
                              <button onClick={() => handleUpdateOrderStatus(order.id, 'rejected')} className="text-red-600 hover:bg-red-50 p-1.5 rounded mr-2" title="Цуцлах">
                                <X className="w-4 h-4" />
                              </button>
                            </>
                          )}
                          <button onClick={() => handleDeleteOrder(order.id)} className="text-neutral-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded transition-colors" title="Устгах">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div>
              <h2 className="text-xl font-bold mb-6">Хэрэглэгчид удирдах</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200 bg-neutral-50">
                      <th className="p-3 font-semibold text-neutral-600">И-мэйл</th>
                      <th className="p-3 font-semibold text-neutral-600">Нэр</th>
                      <th className="p-3 font-semibold text-neutral-600">Эрх</th>
                      <th className="p-3 font-semibold text-neutral-600 text-right">Үйлдэл</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id} className="border-b border-neutral-100 last:border-none">
                        <td className="p-3 text-neutral-500">{u.email}</td>
                        <td className="p-3 font-medium">
                          {editingUserId === u.id ? (
                            <div className="flex items-center gap-2">
                              <input 
                                type="text"
                                value={editingUserName}
                                onChange={(e) => setEditingUserName(e.target.value)}
                                className="bg-neutral-50 border border-neutral-200 rounded px-2 py-1 text-sm outline-none focus:ring-1 focus:ring-black w-32"
                              />
                              <button onClick={() => handleUpdateUserName(u.id)} className="text-green-600 hover:bg-green-50 p-1 rounded">
                                <Save className="w-3.5 h-3.5" />
                              </button>
                              <button onClick={() => setEditingUserId(null)} className="text-neutral-400 hover:bg-neutral-100 p-1 rounded">
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 group">
                              {u.displayName}
                              <button 
                                onClick={() => { setEditingUserId(u.id); setEditingUserName(u.displayName); }}
                                className="text-neutral-400 hover:text-black opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <Edit2 className="w-3 h-3" />
                              </button>
                            </div>
                          )}
                        </td>
                        <td className="p-3">
                          <select 
                            value={u.role} 
                            onChange={(e) => handleUpdateRole(u.id, e.target.value)}
                            className="bg-neutral-50 border border-neutral-200 rounded px-2 py-1 outline-none focus:ring-1 focus:ring-black font-medium text-xs"
                          >
                            <option value="user">Хэрэглэгч</option>
                            <option value="admin">Админ</option>
                          </select>
                        </td>
                        <td className="p-3 text-right">
                          <button onClick={() => { setEditingUserId(u.id); setEditingUserName(u.displayName); }} className="text-neutral-500 hover:bg-neutral-100 p-1.5 rounded-md transition-colors mr-2" title="Засах">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDeleteUser(u.id)} className="text-red-600 hover:bg-red-50 p-1.5 rounded-md transition-colors" title="Устгах">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'templates' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">Загварууд удирдах</h2>
                <div className="flex gap-2">
                  <button onClick={async () => {
                    const { mockTemplates } = await import('../data/templates');
                    for (const t of mockTemplates) {
                      const templateData = { ...t };
                      delete templateData.id;
                      await setDoc(doc(db, 'templates', t.id), { ...templateData, createdAt: serverTimestamp() });
                    }
                    alert("Анхны загваруудыг сэргээлээ!");
                  }} className="bg-neutral-200 text-black px-4 py-2 rounded-lg text-sm font-medium hover:bg-neutral-300">
                    Үндсэн загвар сэргээх
                  </button>
                  {!editingTemplate && (
                    <button onClick={startAddTemplate} className="bg-black text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-neutral-800">
                      Шинэ загвар нэмэх
                    </button>
                  )}
                </div>
              </div>
              
              {editingTemplate ? (
                <div className="bg-neutral-50 p-6 rounded-xl border border-neutral-200">
                  <h3 className="font-bold mb-4">{editingTemplateId ? 'Загвар засах' : 'Шинэ загвар'}</h3>
                  <div className="grid gap-4">
                    <div>
                      <label className="block text-sm text-neutral-600 mb-1">Нэр</label>
                      <input 
                        type="text" 
                        value={editingTemplate.name}
                        onChange={(e) => setEditingTemplate({...editingTemplate, name: e.target.value})}
                        className="w-full border border-neutral-200 rounded px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-neutral-600 mb-1">Дэлгэрэнгүй</label>
                      <textarea 
                        value={editingTemplate.description}
                        onChange={(e) => setEditingTemplate({...editingTemplate, description: e.target.value})}
                        className="w-full border border-neutral-200 rounded px-3 py-2 text-sm h-24"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm text-neutral-600 mb-1">Үнэ ($)</label>
                        <input 
                          type="number" 
                          value={editingTemplate.price}
                          onChange={(e) => setEditingTemplate({...editingTemplate, price: Number(e.target.value)})}
                          className="w-full border border-neutral-200 rounded px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-neutral-600 mb-1">Төрөл</label>
                        <select 
                          value={editingTemplate.category}
                          onChange={(e) => setEditingTemplate({...editingTemplate, category: e.target.value})}
                          className="w-full border border-neutral-200 rounded px-3 py-2 text-sm"
                        >
                          <option value="Portfolio">Портфолио</option>
                          <option value="E-Commerce">Цахим дэлгүүр</option>
                          <option value="Landing Page">Landing Page</option>
                          <option value="Dashboard">Хянах самбар</option>
                          <option value="Blog">Блог</option>
                          <option value="Corporate">Байгууллага</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm text-neutral-600 mb-1">Урьдчилан үзэх (Demo URL)</label>
                      <input 
                        type="text" 
                        value={editingTemplate.demoUrl}
                        onChange={(e) => setEditingTemplate({...editingTemplate, demoUrl: e.target.value})}
                        className="w-full border border-neutral-200 rounded px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-neutral-600 mb-1">Зураг хуулах эсвэл URL оруулах</label>
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="w-full mb-2 text-sm text-neutral-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-neutral-50 file:text-black hover:file:bg-neutral-100"
                      />
                      <input 
                        type="text" 
                        placeholder="Зурагны URL (заавал биш)"
                        value={editingTemplate.image}
                        onChange={(e) => setEditingTemplate({...editingTemplate, image: e.target.value})}
                        className="w-full border border-neutral-200 rounded px-3 py-2 text-sm"
                      />
                      {editingTemplate.image && <img src={editingTemplate.image} alt="Preview" className="mt-4 h-32 w-full object-cover rounded-lg border border-neutral-200" />}
                    </div>
                    <div className="flex items-center gap-2">
                       <input 
                          type="checkbox" 
                          id="isFree"
                          checked={editingTemplate.isFree}
                          onChange={(e) => setEditingTemplate({...editingTemplate, isFree: e.target.checked})}
                       />
                       <label htmlFor="isFree" className="text-sm">Үнэгүй эсэх</label>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <button onClick={handleSaveTemplate} className="bg-black text-white px-4 py-2 rounded-lg text-sm font-medium">Хадгалах</button>
                      <button onClick={() => { setEditingTemplateId(null); setEditingTemplate(null); }} className="px-4 py-2 rounded-lg text-sm bg-neutral-200 hover:bg-neutral-300 transition-colors">Цуцлах</button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {templates.map(t => (
                    <div key={t.id} className="border border-neutral-200 rounded-xl overflow-hidden bg-white flex flex-col">
                      <img src={t.image} alt={t.name} className="w-full h-32 object-cover" />
                      <div className="p-4 flex-1 flex flex-col">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-bold text-sm truncate pr-2">{t.name}</h3>
                          <span className="text-sm font-bold">{t.isFree ? 'Үнэгүй' : `$${t.price}`}</span>
                        </div>
                        <p className="text-xs text-neutral-500 mb-4 line-clamp-2">{t.description}</p>
                        <div className="mt-auto flex justify-between">
                          <button onClick={() => startEditTemplate(t)} className="text-sm text-neutral-600 flex items-center gap-1 hover:text-black">
                            <Edit2 className="w-4 h-4" /> Засах
                          </button>
                          <button onClick={() => handleDeleteTemplate(t.id)} className="text-sm text-red-600 flex items-center gap-1 hover:text-red-800">
                            <Trash2 className="w-4 h-4" /> Устгах
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'chats' && (
            <div className="h-[600px] flex border border-neutral-200 rounded-xl overflow-hidden">
              <div className="w-1/3 bg-neutral-50 border-r border-neutral-200 overflow-y-auto">
                <div className="p-4 border-b border-neutral-200 font-bold sticky top-0 bg-neutral-50">Идэвхтэй хэрэглэгчид</div>
                {users.map(u => (
                  <button 
                    key={u.id}
                    onClick={() => setActiveChatUser(u.id)}
                    className={`w-full text-left p-4 border-b border-neutral-100 hover:bg-neutral-100 transition-colors ${activeChatUser === u.id ? 'bg-white font-semibold' : ''}`}
                  >
                    <div className="truncate text-sm">{u.displayName}</div>
                    <div className="truncate text-xs text-neutral-500">{u.email}</div>
                  </button>
                ))}
              </div>
              <div className="w-2/3 flex flex-col bg-white">
                {activeChatUser ? (
                  <>
                    <div className="p-4 border-b border-neutral-200 font-bold bg-white z-10 flex justify-between items-center">
                      <span>{users.find(u => u.id === activeChatUser)?.displayName}-тэй чатлах</span>
                    </div>
                    <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-3">
                      {chatMessages.length === 0 ? <p className="text-center text-neutral-400 mt-10">Чат хоосон байна.</p> : chatMessages.map(msg => (
                        <div key={msg.id} className={`flex flex-col ${msg.sender === 'admin' ? 'items-end' : 'items-start'}`}>
                          <div className={`px-4 py-2 rounded-2xl max-w-[85%] text-sm ${msg.sender === 'admin' ? 'bg-black text-white rounded-tr-sm' : 'bg-neutral-100 text-neutral-900 rounded-tl-sm'}`}>
                            {msg.text}
                          </div>
                        </div>
                      ))}
                    </div>
                    <form onSubmit={handleSendAdminMessage} className="p-3 border-t border-neutral-100 flex gap-2">
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Зурвас бичих..."
                        className="flex-1 px-3 py-2 bg-neutral-50 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-black"
                      />
                      <button
                        type="submit"
                        disabled={!newMessage.trim()}
                        className="bg-black text-white p-2 rounded-lg disabled:opacity-50"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </form>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-neutral-500 text-sm">
                    Чатлах хэрэглэгчээ сонгоно уу
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </div>
    </motion.div>
  );
}
