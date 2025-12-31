
import React, { useState, useEffect } from 'react';
import { User, Category, ClothingItem, AppState } from './types';
import Login from './components/Login';
import AdminArea from './components/AdminArea';
import Catalog from './components/Catalog';
import VirtualTryOn from './components/VirtualTryOn';
import Cart from './components/Cart';

const STORAGE_KEY = 'cheias_de_charme_data_v3';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      // Migração de dados legados (string para array de fotos)
      if (parsed.items) {
        parsed.items = parsed.items.map((item: any) => ({
          ...item,
          images: item.images || (item.image ? [item.image] : [])
        }));
      }
      return parsed;
    }
    return {
      currentUser: null,
      users: [
        { id: 'admin-1', name: 'admin', password: 'admin', role: 'admin', status: 'approved' },
        { id: 'admin-dudu', name: 'dudu', password: '120383', role: 'admin', status: 'approved' }
      ],
      categories: [
        { id: '1', name: 'Blusa' },
        { id: '2', name: 'Calça' },
        { id: '3', name: 'Vestido' },
        { id: '4', name: 'Calçado' },
        { id: '5', name: 'Acessório' },
      ],
      items: [],
      adminWhatsApp: '',
    };
  });

  const [activeTab, setActiveTab] = useState<'catalog' | 'tryon' | 'admin' | 'cart'>('catalog');
  const [userCart, setUserCart] = useState<string[]>([]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  }, [appState]);

  const handleLogin = (user: User) => {
    setAppState(prev => ({ ...prev, currentUser: user }));
    setActiveTab('catalog'); // Garante que abra no catálogo após o login
  };

  const handleLogout = () => {
    setAppState(prev => ({ ...prev, currentUser: null }));
  };

  const deleteUser = (userId: string) => {
    setAppState(prev => ({
      ...prev,
      users: prev.users.filter(u => u.id !== userId)
    }));
  };

  const toggleCartItem = (itemId: string) => {
    const isRemoving = userCart.includes(itemId);
    
    setAppState(prev => ({
      ...prev,
      items: prev.items.map(item => {
        if (item.id === itemId) {
          return { ...item, status: isRemoving ? 'available' : 'reserved' };
        }
        return item;
      })
    }));

    setUserCart(prev => 
      isRemoving ? prev.filter(id => id !== itemId) : [...prev, itemId]
    );
  };

  const finalizePurchase = () => {
    setAppState(prev => ({
      ...prev,
      items: prev.items.map(item => {
        if (userCart.includes(item.id)) {
          return { ...item, status: 'sold_out' };
        }
        return item;
      })
    }));
    setUserCart([]);
    alert("Pedido finalizado com sucesso!");
  };

  if (!appState.currentUser) {
    return <Login 
      users={appState.users} 
      adminWhatsApp={appState.adminWhatsApp}
      onLogin={handleLogin} 
      onRegister={(newUser) => {
        setAppState(prev => ({ ...prev, users: [...prev.users, newUser] }));
      }} 
    />;
  }

  const isAdmin = appState.currentUser.role === 'admin';

  return (
    <div className="min-h-screen bg-pink-50 flex flex-col">
      <header className="bg-white/80 backdrop-blur-md border-b border-pink-100 px-6 py-4 flex justify-between items-center sticky top-0 z-50">
        <h1 className="text-2xl font-bold text-pink-700 tracking-tighter">CHEIAS DE CHARME</h1>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setActiveTab('cart')}
            className="relative p-2 text-stone-600 hover:text-pink-600 transition"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
            {userCart.length > 0 && (
              <span className="absolute top-0 right-0 bg-pink-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {userCart.length}
              </span>
            )}
          </button>
          <span className="text-sm text-stone-500 hidden sm:inline">Olá, <span className="font-semibold text-stone-800">{appState.currentUser.name}</span></span>
          <button 
            onClick={handleLogout}
            className="text-xs font-semibold px-3 py-1 border border-pink-200 rounded-full hover:bg-pink-50 transition"
          >
            Sair
          </button>
        </div>
      </header>

      <nav className="bg-white/60 backdrop-blur-sm border-b border-pink-100 flex justify-center overflow-x-auto">
        <button 
          onClick={() => setActiveTab('catalog')}
          className={`px-6 py-3 text-sm font-medium whitespace-nowrap transition ${activeTab === 'catalog' ? 'text-pink-600 border-b-2 border-pink-600 bg-pink-50/50' : 'text-stone-500 hover:text-stone-700'}`}
        >
          Catálogo
        </button>
        <button 
          onClick={() => setActiveTab('tryon')}
          className={`px-6 py-3 text-sm font-medium whitespace-nowrap transition ${activeTab === 'tryon' ? 'text-pink-600 border-b-2 border-pink-600 bg-pink-50/50' : 'text-stone-500 hover:text-stone-700'}`}
        >
          Provador IA
        </button>
        <button 
          onClick={() => setActiveTab('cart')}
          className={`px-6 py-3 text-sm font-medium whitespace-nowrap transition ${activeTab === 'cart' ? 'text-pink-600 border-b-2 border-pink-600 bg-pink-50/50' : 'text-stone-500 hover:text-stone-700'}`}
        >
          Carrinho
        </button>
        {isAdmin && (
          <button 
            onClick={() => setActiveTab('admin')}
            className={`px-6 py-3 text-sm font-medium whitespace-nowrap transition ${activeTab === 'admin' ? 'text-pink-600 border-b-2 border-pink-600 bg-pink-50/50' : 'text-stone-500 hover:text-stone-700'}`}
          >
            Admin
          </button>
        )}
      </nav>

      <main className="flex-1 overflow-auto">
        {activeTab === 'catalog' && (
          <Catalog 
            items={appState.items} 
            categories={appState.categories}
            isAdmin={isAdmin}
            cartIds={userCart}
            onToggleCart={toggleCartItem}
            onUpdateItems={(newItems) => setAppState(prev => ({ ...prev, items: newItems }))}
            onUpdateCategories={(newCats) => setAppState(prev => ({ ...prev, categories: newCats }))}
          />
        )}
        {activeTab === 'tryon' && (
          <VirtualTryOn 
            items={appState.items.filter(i => i.status !== 'sold_out')}
            categories={appState.categories}
          />
        )}
        {activeTab === 'cart' && (
          <Cart 
            cartIds={userCart}
            items={appState.items}
            whatsapp={appState.adminWhatsApp}
            onRemove={toggleCartItem}
            onFinalize={finalizePurchase}
          />
        )}
        {isAdmin && activeTab === 'admin' && (
          <AdminArea 
            users={appState.users}
            whatsapp={appState.adminWhatsApp}
            onUpdateUsers={(newUsers) => setAppState(prev => ({ ...prev, users: newUsers }))}
            onUpdateWhatsApp={(num) => setAppState(prev => ({ ...prev, adminWhatsApp: num }))}
            onDeleteUser={deleteUser}
          />
        )}
      </main>
    </div>
  );
};

export default App;
