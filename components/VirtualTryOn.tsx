
import React, { useState, useRef } from 'react';
import { ClothingItem, Category } from '../types';
import { virtualTryOn } from '../services/geminiService';

interface VirtualTryOnProps {
  items: ClothingItem[];
  categories: Category[];
}

const BACKGROUND_OPTIONS = [
  { id: 'none', label: 'Estúdio Branco', prompt: 'Studio white professional photography background' },
  { id: 'fashion_week', label: 'Passarela', prompt: 'Modern minimalist fashion week runway with elegant lighting' },
  { id: 'paris', label: 'Paris', prompt: 'Street in Paris near Eiffel Tower at sunset' },
  { id: 'shopping', label: 'Shopping Luxo', prompt: 'Modern luxury shopping mall corridor with blurred boutiques' },
  { id: 'penthouse', label: 'Penthouse', prompt: 'Ultra-modern penthouse terrace overlooking a metropolitan city at night' },
  { id: 'living', label: 'Sala Chic', prompt: 'Cozy high-end minimalist living room with warm sunlight and designer furniture' },
  { id: 'wedding', label: 'Evento Gala', prompt: 'Elegant reception hall with flowers and soft luxury lighting' },
  { id: 'lake', label: 'Pôr do Sol', prompt: 'Scenic wooden deck at a calm lake during a colorful sunset' },
  { id: 'beach', label: 'Praia Club', prompt: 'High-end luxury beach club terrace at golden hour' },
];

const VirtualTryOn: React.FC<VirtualTryOnProps> = ({ items, categories }) => {
  const [selectedItems, setSelectedItems] = useState<Record<string, string>>({}); // categoryId -> itemId
  const [userPhoto, setUserPhoto] = useState<string | null>(null);
  const [backgroundPrompt, setBackgroundPrompt] = useState(BACKGROUND_OPTIONS[0].prompt);
  const [isGenerating, setIsGenerating] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [showZoom, setShowZoom] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const toggleItem = (categoryId: string, itemId: string) => {
    setSelectedItems(prev => {
      if (prev[categoryId] === itemId) {
        const next = { ...prev };
        delete next[categoryId];
        return next;
      }
      return { ...prev, [categoryId]: itemId };
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUserPhoto(reader.result as string);
        setResultImage(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const generateTryOn = async () => {
    if (!userPhoto) {
      setError("Por favor, envie sua foto primeiro.");
      return;
    }
    const selectedList = Object.entries(selectedItems).map(([catId, itemId]) => {
      const item = items.find(i => i.id === itemId);
      const cat = categories.find(c => c.id === catId);
      return { images: item?.images || [], categoryName: cat?.name || '' };
    });

    if (selectedList.length === 0) {
      setError("Escolha pelo menos uma peça para provar.");
      return;
    }

    setError(null);
    setIsGenerating(true);
    const result = await virtualTryOn(userPhoto, selectedList, backgroundPrompt);
    setIsGenerating(false);

    if (result) {
      setResultImage(result);
    } else {
      setError("Não foi possível gerar seu look. Tente novamente.");
    }
  };

  const downloadResult = () => {
    if (!resultImage) return;
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = `look-cheias-de-charme.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-stone-800">Provador Virtual</h2>
        <p className="text-stone-500">Selecione peças e veja como elas ficam em você</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* COLUNA 1: PEÇAS */}
        <div className="space-y-6">
          <h3 className="text-lg font-bold text-stone-700 border-b pb-2">Selecione as Peças</h3>
          <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
            {categories.map(cat => {
              const catItems = items.filter(i => i.categoryId === cat.id);
              if (catItems.length === 0) return null;
              return (
                <div key={cat.id}>
                  <p className="text-sm font-bold text-pink-600 mb-2">{cat.name}</p>
                  <div className="grid grid-cols-2 gap-2">
                    {catItems.map(item => {
                      const mainImg = item.images && item.images.length > 0 ? item.images[0] : (item as any).image;
                      return (
                        <button 
                          key={item.id}
                          onClick={() => toggleItem(cat.id, item.id)}
                          className={`aspect-[3/4] rounded-lg overflow-hidden border-2 transition ${selectedItems[cat.id] === item.id ? 'border-pink-500' : 'border-transparent'}`}
                        >
                          <img src={mainImg} alt={item.name} className="w-full h-full object-cover" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* COLUNA 2: FOTO & CENÁRIO */}
        <div className="space-y-6">
          <h3 className="text-lg font-bold text-stone-700 border-b pb-2">Sua Foto & Cenário</h3>
          
          <div 
            className="w-full aspect-[3/4] rounded-2xl bg-stone-100 border-2 border-dashed border-stone-300 flex items-center justify-center overflow-hidden cursor-pointer hover:bg-stone-200 transition"
            onClick={() => fileInputRef.current?.click()}
          >
            {userPhoto ? (
              <img src={userPhoto} className="w-full h-full object-cover" />
            ) : (
              <div className="text-center p-4">
                <p className="text-stone-500 text-sm">Clique para enviar uma foto de corpo inteiro</p>
              </div>
            )}
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              ref={fileInputRef}
              onChange={handleFileChange}
            />
          </div>

          <div className="space-y-2">
            <p className="text-sm font-bold text-stone-700">Escolha o Cenário:</p>
            <div className="grid grid-cols-3 gap-2">
              {BACKGROUND_OPTIONS.map(bg => (
                <button 
                  key={bg.id}
                  onClick={() => setBackgroundPrompt(bg.prompt)}
                  className={`px-2 py-2 text-[10px] rounded-lg border transition leading-tight ${backgroundPrompt === bg.prompt ? 'bg-stone-800 border-stone-800 text-white' : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-50'}`}
                >
                  {bg.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* COLUNA 3: RESULTADO */}
        <div className="space-y-6">
          <h3 className="text-lg font-bold text-stone-700 border-b pb-2">Resultado</h3>
          
          <div 
            className={`w-full aspect-[3/4] rounded-2xl bg-white shadow-inner flex items-center justify-center overflow-hidden relative border border-stone-200 ${resultImage ? 'cursor-zoom-in' : ''}`}
            onClick={() => resultImage && setShowZoom(true)}
          >
            {isGenerating ? (
              <div className="text-center p-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mx-auto mb-4"></div>
                <p className="text-stone-600 text-sm">Vestindo você...</p>
              </div>
            ) : resultImage ? (
              <img src={resultImage} className="w-full h-full object-contain" />
            ) : (
              <p className="text-stone-400 text-sm italic">O resultado aparecerá aqui</p>
            )}
            {resultImage && !isGenerating && (
              <div className="absolute top-2 right-2 bg-black/50 text-white p-1 rounded-full">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" /></svg>
              </div>
            )}
          </div>

          {error && <p className="text-red-500 text-xs font-medium text-center">{error}</p>}

          <div className="flex flex-col gap-2">
            <button 
              onClick={generateTryOn}
              disabled={isGenerating}
              className="w-full bg-pink-600 hover:bg-pink-700 disabled:bg-stone-300 text-white font-bold py-4 rounded-xl shadow-lg transition transform active:scale-95"
            >
              {isGenerating ? 'Gerando...' : 'Visualizar Look'}
            </button>
            
            {resultImage && (
              <button 
                onClick={downloadResult}
                className="w-full bg-stone-900 hover:bg-black text-white font-bold py-3 rounded-xl shadow transition"
              >
                Salvar no Celular
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ZOOM MODAL FOR RESULT */}
      {showZoom && resultImage && (
        <div className="fixed inset-0 bg-black/95 z-[200] flex items-center justify-center p-4">
          <button onClick={() => setShowZoom(false)} className="absolute top-6 right-6 text-white text-4xl hover:text-pink-500 transition">&times;</button>
          <div className="max-w-4xl w-full h-full flex items-center justify-center">
            <img src={resultImage} className="max-w-full max-h-full object-contain shadow-2xl rounded-lg animate-in fade-in zoom-in duration-300" />
          </div>
        </div>
      )}
    </div>
  );
};

export default VirtualTryOn;
