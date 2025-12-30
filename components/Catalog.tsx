
import React, { useState } from 'react';
import { Category, ClothingItem, ItemStatus } from '../types';

interface CatalogProps {
  items: ClothingItem[];
  categories: Category[];
  isAdmin: boolean;
  cartIds: string[];
  onToggleCart: (id: string) => void;
  onUpdateItems: (items: ClothingItem[]) => void;
  onUpdateCategories: (categories: Category[]) => void;
}

const Catalog: React.FC<CatalogProps> = ({ items, categories, isAdmin, cartIds, onToggleCart, onUpdateItems, onUpdateCategories }) => {
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showZoomModal, setShowZoomModal] = useState(false);
  const [editingItem, setEditingItem] = useState<ClothingItem | null>(null);
  const [zoomedItem, setZoomedItem] = useState<{item: ClothingItem, index: number} | null>(null);
  
  const [newItem, setNewItem] = useState<{ name: string; categoryId: string; images: string[]; price: string }>({
    name: '',
    categoryId: categories[0]?.id || '',
    images: [],
    price: '',
  });
  
  const [editForm, setEditForm] = useState<{ name: string; price: string; categoryId: string; images: string[]; status: ItemStatus }>({
    name: '',
    price: '',
    categoryId: '',
    images: [],
    status: 'available'
  });

  const [newCatName, setNewCatName] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, isEdit: boolean) => {
    const files = e.target.files;
    if (files) {
      // Explicitly type file as File to avoid 'unknown' type inference issues
      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = reader.result as string;
          if (isEdit) {
            setEditForm(prev => ({ ...prev, images: [...prev.images, base64] }));
          } else {
            setNewItem(prev => ({ ...prev, images: [...prev.images, base64] }));
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removePhoto = (index: number, isEdit: boolean) => {
    if (isEdit) {
      setEditForm(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));
    } else {
      setNewItem(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));
    }
  };

  const addItem = () => {
    if (!newItem.name || newItem.images.length === 0 || !newItem.categoryId) return;
    const item: ClothingItem = {
      id: Math.random().toString(36).substr(2, 9),
      name: newItem.name,
      categoryId: newItem.categoryId,
      images: newItem.images,
      price: newItem.price || undefined,
      status: 'available'
    };
    onUpdateItems([...items, item]);
    setNewItem({ name: '', categoryId: categories[0]?.id || '', images: [], price: '' });
    setShowAddModal(false);
  };

  const openEditModal = (item: ClothingItem) => {
    setEditingItem(item);
    setEditForm({
      name: item.name,
      price: item.price || '',
      categoryId: item.categoryId,
      images: item.images || [],
      status: item.status
    });
    setShowEditModal(true);
  };

  const saveEdit = () => {
    if (!editingItem) return;
    const updatedItems = items.map(item => 
      item.id === editingItem.id 
        ? { ...item, name: editForm.name, price: editForm.price, categoryId: editForm.categoryId, images: editForm.images, status: editForm.status }
        : item
    );
    onUpdateItems(updatedItems);
    setShowEditModal(false);
    setEditingItem(null);
  };

  const openZoom = (item: ClothingItem) => {
    setZoomedItem({ item, index: 0 });
    setShowZoomModal(true);
  };

  const removeCategory = (id: string) => {
    onUpdateCategories(categories.filter(c => c.id !== id));
    onUpdateItems(items.filter(i => i.categoryId !== id));
  };

  const addCategory = () => {
    if (!newCatName) return;
    const cat: Category = {
      id: Math.random().toString(36).substr(2, 9),
      name: newCatName
    };
    onUpdateCategories([...categories, cat]);
    setNewCatName('');
  };

  const filteredItems = selectedCat === 'all' 
    ? items 
    : items.filter(i => i.categoryId === selectedCat);

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-stone-800">Nosso Catálogo</h2>
          <p className="text-stone-500">Toque na foto para ver detalhes em alta qualidade</p>
        </div>
        {isAdmin && (
          <button 
            onClick={() => setShowAddModal(true)}
            className="bg-pink-600 hover:bg-pink-700 text-white px-6 py-3 rounded-full shadow-lg font-bold flex items-center gap-2 transition transform hover:scale-105"
          >
            <span>+</span> Adicionar Peça
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-3 mb-8">
        <button 
          onClick={() => setSelectedCat('all')}
          className={`px-5 py-2 rounded-full text-sm font-semibold transition ${selectedCat === 'all' ? 'bg-pink-600 text-white shadow-md' : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'}`}
        >
          Todos
        </button>
        {categories.map(cat => (
          <div key={cat.id} className="flex items-center bg-white border border-stone-200 rounded-full pl-1 pr-3 py-1 gap-1 shadow-sm transition-all hover:shadow-md">
            <button 
              onClick={() => setSelectedCat(cat.id)}
              className={`px-4 py-1 rounded-full text-sm font-semibold transition ${selectedCat === cat.id ? 'text-pink-600' : 'text-stone-600 hover:text-stone-900'}`}
            >
              {cat.name}
            </button>
            {isAdmin && (
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  removeCategory(cat.id);
                }}
                className="w-6 h-6 flex items-center justify-center bg-red-50 text-red-600 rounded-full hover:bg-red-600 hover:text-white transition-all text-sm font-bold shadow-sm"
              >
                &times;
              </button>
            )}
          </div>
        ))}
        {isAdmin && (
          <div className="flex gap-2 ml-4 items-center bg-stone-100 p-1 rounded-full">
            <input 
              type="text" 
              placeholder="Nova categoria..." 
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              className="px-4 py-1 text-sm bg-transparent outline-none focus:ring-0 w-32 border-none"
            />
            <button onClick={addCategory} className="bg-pink-600 hover:bg-pink-700 text-white w-8 h-8 rounded-full flex items-center justify-center transition shadow-sm">+</button>
          </div>
        )}
      </div>

      {filteredItems.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-stone-200">
          <p className="text-stone-400">Nenhuma peça encontrada.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {filteredItems.map(item => {
            const inCart = cartIds.includes(item.id);
            const isSoldOut = item.status === 'sold_out';
            const isReservedByOther = item.status === 'reserved' && !inCart;
            const mainImage = item.images && item.images.length > 0 ? item.images[0] : (item as any).image;

            return (
              <div key={item.id} className={`bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden group relative transition hover:shadow-md ${(isSoldOut || isReservedByOther) ? 'opacity-80' : ''}`}>
                <div className="aspect-[3/4] overflow-hidden bg-stone-50 relative cursor-zoom-in" onClick={() => openZoom(item)}>
                  <img src={mainImage} alt={item.name} className="w-full h-full object-cover transition duration-500 group-hover:scale-110" />
                  
                  {isSoldOut && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <span className="bg-red-600 text-white text-xs font-black px-4 py-2 rounded-lg shadow-xl tracking-widest uppercase">ESGOTADO</span>
                    </div>
                  )}
                  {isReservedByOther && (
                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                      <span className="bg-orange-500 text-white text-xs font-black px-4 py-2 rounded-lg shadow-xl tracking-widest uppercase">RESERVADO</span>
                    </div>
                  )}

                  {isAdmin && (
                    <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10" onClick={(e) => e.stopPropagation()}>
                      <button 
                        onClick={() => openEditModal(item)}
                        className="bg-white/90 backdrop-blur hover:bg-blue-500 hover:text-white text-stone-700 w-8 h-8 rounded-full flex items-center justify-center transition shadow-sm"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                      </button>
                    </div>
                  )}
                  
                  {item.images && item.images.length > 1 && (
                    <div className="absolute bottom-2 left-2 bg-black/50 text-white text-[10px] px-2 py-1 rounded-md">
                      +{item.images.length - 1} fotos
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <p className="text-xs text-pink-600 font-bold uppercase tracking-wider mb-1">
                    {categories.find(c => c.id === item.categoryId)?.name || 'Peça'}
                  </p>
                  <h3 className="text-stone-800 font-medium truncate">{item.name}</h3>
                  {item.price && <p className="text-stone-900 font-bold mt-1">{item.price}</p>}

                  <div className="mt-4">
                    {!isSoldOut && !isReservedByOther && (
                      <button 
                        onClick={() => onToggleCart(item.id)}
                        className={`w-full py-2 rounded-xl text-sm font-bold transition flex items-center justify-center gap-2 ${inCart ? 'bg-pink-100 text-pink-700 hover:bg-pink-200' : 'bg-stone-900 text-white hover:bg-black'}`}
                      >
                        {inCart ? 'No Carrinho' : 'Adicionar'}
                      </button>
                    )}
                    {isAdmin && isSoldOut && (
                      <button 
                        onClick={() => openEditModal(item)}
                        className="w-full py-2 rounded-xl text-sm font-bold bg-stone-100 text-stone-600 hover:bg-stone-200 transition"
                      >
                        Repor Estoque
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL ZOOM */}
      {showZoomModal && zoomedItem && (
        <div className="fixed inset-0 bg-black/95 z-[200] flex items-center justify-center p-4">
          <button onClick={() => setShowZoomModal(false)} className="absolute top-6 right-6 text-white text-4xl hover:text-pink-500 transition">&times;</button>
          
          <div className="max-w-5xl w-full flex flex-col items-center gap-6">
            <div className="w-full aspect-[3/4] sm:aspect-video flex items-center justify-center overflow-hidden bg-stone-900 rounded-3xl relative">
               <img src={zoomedItem.item.images[zoomedItem.index]} className="max-w-full max-h-full object-contain animate-in fade-in zoom-in duration-300" />
               
               {zoomedItem.item.images.length > 1 && (
                 <>
                   <button 
                    onClick={() => setZoomedItem(prev => prev ? { ...prev, index: (prev.index - 1 + prev.item.images.length) % prev.item.images.length } : null)}
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white w-12 h-12 rounded-full flex items-center justify-center backdrop-blur"
                   >
                     <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
                   </button>
                   <button 
                    onClick={() => setZoomedItem(prev => prev ? { ...prev, index: (prev.index + 1) % prev.item.images.length } : null)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white w-12 h-12 rounded-full flex items-center justify-center backdrop-blur"
                   >
                     <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                   </button>
                 </>
               )}
            </div>

            <div className="text-center text-white space-y-2">
               <h3 className="text-2xl font-bold font-serif">{zoomedItem.item.name}</h3>
               <p className="text-pink-400 font-bold">{zoomedItem.item.price}</p>
               <div className="flex gap-2 justify-center mt-4">
                  {zoomedItem.item.images.map((img, i) => (
                    <button 
                      key={i} 
                      onClick={() => setZoomedItem(prev => prev ? { ...prev, index: i } : null)}
                      className={`w-12 h-16 rounded-md overflow-hidden border-2 transition ${zoomedItem.index === i ? 'border-pink-500 scale-110' : 'border-transparent opacity-50'}`}
                    >
                      <img src={img} className="w-full h-full object-cover" />
                    </button>
                  ))}
               </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL ADICIONAR */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-2xl animate-in slide-in-from-bottom duration-300 overflow-y-auto max-h-[90vh]">
            <h3 className="text-2xl font-bold text-stone-800 mb-6">Adicionar Peça</h3>
            
            <div className="space-y-4">
              <input type="text" placeholder="Nome da Peça" value={newItem.name} onChange={e => setNewItem(prev => ({ ...prev, name: e.target.value }))} className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl outline-none" />
              <select value={newItem.categoryId} onChange={e => setNewItem(prev => ({ ...prev, categoryId: e.target.value }))} className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl">
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <input type="text" placeholder="Preço" value={newItem.price} onChange={e => setNewItem(prev => ({ ...prev, price: e.target.value }))} className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl outline-none" />
              
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-2">Fotos (Adicione várias)</label>
                <div className="grid grid-cols-4 gap-2 mb-4">
                  {newItem.images.map((img, i) => (
                    <div key={i} className="relative aspect-[3/4] bg-stone-100 rounded-lg overflow-hidden border">
                      <img src={img} className="w-full h-full object-cover" />
                      <button onClick={() => removePhoto(i, false)} className="absolute top-1 right-1 bg-red-500 text-white w-5 h-5 rounded-full text-xs">×</button>
                    </div>
                  ))}
                  <label className="aspect-[3/4] bg-stone-50 border-2 border-dashed rounded-lg flex items-center justify-center cursor-pointer hover:bg-stone-100">
                    <span className="text-2xl text-stone-400">+</span>
                    <input type="file" multiple accept="image/*" onChange={e => handleFileChange(e, false)} className="hidden" />
                  </label>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button onClick={() => setShowAddModal(false)} className="flex-1 px-6 py-3 border border-stone-200 rounded-xl">Cancelar</button>
              <button onClick={addItem} className="flex-1 px-6 py-3 bg-pink-600 text-white font-bold rounded-xl shadow-lg">Salvar</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL EDITAR */}
      {showEditModal && editingItem && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-2xl overflow-y-auto max-h-[90vh]">
            <h3 className="text-2xl font-bold text-stone-800 mb-6">Editar Produto</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-1">Status do Produto</label>
                <select 
                  value={editForm.status} 
                  onChange={e => setEditForm(prev => ({ ...prev, status: e.target.value as ItemStatus }))}
                  className={`w-full px-4 py-2 border rounded-xl font-bold ${editForm.status === 'available' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}
                >
                  <option value="available">EM ESTOQUE / DISPONÍVEL</option>
                  <option value="sold_out">ESGOTADO</option>
                  <option value="reserved">RESERVADO</option>
                </select>
              </div>

              <input type="text" value={editForm.name} onChange={e => setEditForm(prev => ({ ...prev, name: e.target.value }))} className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl outline-none" />
              <select value={editForm.categoryId} onChange={e => setEditForm(prev => ({ ...prev, categoryId: e.target.value }))} className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl">
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <input type="text" value={editForm.price} onChange={e => setEditForm(prev => ({ ...prev, price: e.target.value }))} className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl outline-none" />
              
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-2">Fotos do Produto</label>
                <div className="grid grid-cols-4 gap-2 mb-4">
                  {editForm.images.map((img, i) => (
                    <div key={i} className="relative aspect-[3/4] bg-stone-100 rounded-lg overflow-hidden border">
                      <img src={img} className="w-full h-full object-cover" />
                      <button onClick={() => removePhoto(i, true)} className="absolute top-1 right-1 bg-red-500 text-white w-5 h-5 rounded-full text-xs">×</button>
                    </div>
                  ))}
                  <label className="aspect-[3/4] bg-stone-50 border-2 border-dashed rounded-lg flex items-center justify-center cursor-pointer hover:bg-stone-100">
                    <span className="text-2xl text-stone-400">+</span>
                    <input type="file" multiple accept="image/*" onChange={e => handleFileChange(e, true)} className="hidden" />
                  </label>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button onClick={() => setShowEditModal(false)} className="flex-1 px-6 py-3 border border-stone-200 rounded-xl">Cancelar</button>
              <button onClick={saveEdit} className="flex-1 px-6 py-3 bg-pink-600 text-white font-bold rounded-xl shadow-lg">Salvar Alterações</button>
            </div>
            <button 
              onClick={() => { if(confirm('Excluir este item permanentemente?')) { onUpdateItems(items.filter(i => i.id !== editingItem.id)); setShowEditModal(false); } }}
              className="w-full mt-4 text-red-500 text-sm font-bold hover:underline"
            >
              Excluir Produto
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Catalog;
