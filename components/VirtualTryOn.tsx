
import React, { useState, useRef } from 'react';
import { ClothingItem, Category } from '../types';
import { virtualTryOn } from '../services/geminiService';

interface VirtualTryOnProps {
  items: ClothingItem[];
  categories: Category[];
}

const BACKGROUND_OPTIONS = [
  { id: 'none', label: 'Estúdio Branco', prompt: 'Professional high-end fashion photography in a clean white studio with soft lighting' },
  { id: 'fashion_week', label: 'Passarela', prompt: 'Modern minimalist fashion week runway with elegant dramatic spotlighting' },
  { id: 'milan_cafe', label: 'Café em Milão', prompt: 'Elegant outdoor cafe in Milan, luxury architecture, soft daylight' },
  { id: 'botanical', label: 'Jardim Botânico', prompt: 'Lush tropical greenhouse botanical garden with exotic plants and soft sunbeams' },
  { id: 'paris', label: 'Paris Chic', prompt: 'Street in Paris near Eiffel Tower at sunset, romantic fashion aesthetic' },
  { id: 'shopping', label: 'Shopping Luxo', prompt: 'Modern luxury shopping mall corridor with high-end boutiques and polished floors' },
  { id: 'penthouse', label: 'Penthouse', prompt: 'Ultra-modern penthouse terrace overlooking a metropolitan city skyline at night' },
  { id: 'living', label: 'Sala de Designer', prompt: 'High-end minimalist living room with warm sunlight, marble details and designer furniture' },
  { id: 'wedding', label: 'Salão de Gala', prompt: 'Elegant luxury reception hall with crystal chandeliers and flowers' },
  { id: 'nature', label: 'Natureza Luxo', prompt: 'Serene mountain landscape with a luxury eco-resort background during sunrise' },
  { id: 'beach', label: 'Beach Club', prompt: 'Exclusive luxury beach club terrace in Ibiza at golden hour with ocean view' },
];

const VirtualTryOn: React.FC<VirtualTryOnProps> = ({ items, categories }) => {
  const [selectedItems, setSelectedItems] = useState<Record<string, string>>({}); // categoryId -> itemId
  const [activeCategoryId, setActiveCategoryId] = useState<string>(categories[0]?.id || 'all');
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

  // Filtragem de itens pela categoria ativa no seletor
  const filteredItems = items.filter(item => item.categoryId === activeCategoryId);
  const activeCategoryName = categories.find(c => c.id === activeCategoryId)?.name || '';

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 pb-20">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-stone-800 uppercase tracking-widest">Provador Virtual IA</h2>
        <p className="text-stone-500 max-w-lg mx-auto mt-2">Escolha as peças por categoria, sua foto e o cenário para criar o look perfeito.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* COLUNA 1: SELEÇÃO POR CATEGORIA */}
        <div className="space-y-6 flex flex-col h-full">
          <h3 className="text-lg font-bold text-stone-700 border-b pb-2 flex items-center justify-between">
            <span>Escolha as Peças</span>
            <div className="flex gap-1">
               {Object.keys(selectedItems).length > 0 && (
                 <span className="text-[10px] bg-pink-100 text-pink-700 px-2 py-0.5 rounded-full font-bold">
                   {Object.keys(selectedItems).length} SELECIONADAS
                 </span>
               )}
            </div>
          </h3>

          {/* Navegação de Categorias dentro do Provador */}
          <div className="flex overflow-x-auto gap-2 pb-2 no-scrollbar">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategoryId(cat.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border ${
                  activeCategoryId === cat.id 
                    ? 'bg-pink-600 border-pink-600 text-white shadow-md' 
                    : 'bg-white border-pink-200 text-pink-400 hover:border-pink-300'
                }`}
              >
                {cat.name}
                {selectedItems[cat.id] && (
                  <span className="ml-1.5 w-2 h-2 bg-white rounded-full inline-block"></span>
                )}
              </button>
            ))}
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar max-h-[60vh]">
            <p className="text-[10px] font-black text-pink-300 uppercase tracking-widest">{activeCategoryName}</p>
            
            {filteredItems.length === 0 ? (
              <div className="text-center py-10 bg-pink-50/50 rounded-2xl border border-dashed border-pink-100">
                <p className="text-pink-300 text-xs italic">Nenhum item nesta categoria.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {filteredItems.map(item => {
                  const mainImg = item.images && item.images.length > 0 ? item.images[0] : (item as any).image;
                  const isSelected = selectedItems[item.categoryId] === item.id;
                  return (
                    <button 
                      key={item.id}
                      onClick={() => toggleItem(item.categoryId, item.id)}
                      className={`aspect-[3/4] rounded-xl overflow-hidden border-2 transition-all relative group shadow-sm ${
                        isSelected 
                          ? 'border-pink-500 ring-2 ring-pink-100 scale-[0.98]' 
                          : 'border-white hover:border-pink-200'
                      }`}
                    >
                      <img src={mainImg} alt={item.name} className="w-full h-full object-cover" />
                      {isSelected && (
                        <div className="absolute top-2 right-2 bg-pink-500 text-white rounded-full p-1 shadow-lg z-10">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                        <p className="text-[9px] text-white font-bold truncate">{item.name}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Resumo visual rápido das peças selecionadas */}
          {Object.keys(selectedItems).length > 0 && (
            <div className="bg-white p-3 rounded-2xl border border-pink-100 mt-auto">
              <p className="text-[9px] font-bold text-pink-300 uppercase mb-2">Look Selecionado:</p>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {Object.entries(selectedItems).map(([catId, itemId]) => {
                  const item = items.find(i => i.id === itemId);
                  const mainImg = item?.images && item.images.length > 0 ? item.images[0] : '';
                  return (
                    <div key={catId} className="w-10 h-14 rounded-lg overflow-hidden border border-pink-50 shadow-sm flex-shrink-0 relative group">
                      <img src={mainImg} className="w-full h-full object-cover" />
                      <button 
                        onClick={() => toggleItem(catId, itemId)}
                        className="absolute inset-0 bg-red-500/80 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition"
                      >
                        <span className="text-xs">×</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* COLUNA 2: FOTO & CENÁRIO */}
        <div className="space-y-6">
          <h3 className="text-lg font-bold text-stone-700 border-b pb-2">Sua Foto & Cenário</h3>
          
          <div 
            className="w-full aspect-[3/4] rounded-3xl bg-white border-2 border-dashed border-pink-200 flex items-center justify-center overflow-hidden cursor-pointer hover:bg-white/80 transition-all relative group shadow-inner"
            onClick={() => fileInputRef.current?.click()}
          >
            {userPhoto ? (
              <>
                <img src={userPhoto} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                  <span className="bg-white/90 backdrop-blur px-4 py-2 rounded-full text-xs font-bold text-stone-700 shadow-xl">Trocar Foto</span>
                </div>
              </>
            ) : (
              <div className="text-center p-8">
                <div className="w-16 h-16 bg-pink-50 rounded-full shadow-sm flex items-center justify-center mx-auto mb-4 border border-pink-100">
                   <svg className="w-8 h-8 text-pink-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                   </svg>
                </div>
                <p className="text-pink-400 font-medium text-sm">Carregar sua Foto</p>
                <p className="text-pink-300 text-[10px] mt-1 px-4 leading-tight italic text-center">Recomendamos foto de corpo inteiro com fundo simples e luz clara.</p>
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

          <div className="space-y-3">
            <p className="text-xs font-bold text-pink-300 uppercase tracking-widest">Escolha o Ambiente:</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {BACKGROUND_OPTIONS.map(bg => (
                <button 
                  key={bg.id}
                  onClick={() => setBackgroundPrompt(bg.prompt)}
                  className={`px-3 py-2.5 text-[10px] font-bold rounded-2xl border transition-all text-center leading-tight shadow-sm ${
                    backgroundPrompt === bg.prompt 
                      ? 'bg-pink-600 border-pink-600 text-white transform scale-105 z-10' 
                      : 'bg-white border-pink-100 text-pink-400 hover:border-pink-200'
                  }`}
                >
                  {bg.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* COLUNA 3: RESULTADO */}
        <div className="space-y-6">
          <h3 className="text-lg font-bold text-stone-700 border-b pb-2">Seu Look Exclusivo</h3>
          
          <div 
            className={`w-full aspect-[3/4] rounded-3xl bg-white shadow-2xl flex items-center justify-center overflow-hidden relative border border-pink-50 ${resultImage ? 'cursor-zoom-in ring-4 ring-pink-50' : 'border-dashed'}`}
            onClick={() => resultImage && setShowZoom(true)}
          >
            {isGenerating ? (
              <div className="text-center p-8 bg-white/80 backdrop-blur inset-0 absolute flex flex-col items-center justify-center z-20">
                <div className="w-16 h-16 border-4 border-pink-100 border-t-pink-600 rounded-full animate-spin mb-4"></div>
                <p className="text-pink-700 font-bold animate-pulse uppercase tracking-tighter">Vestindo você...</p>
                <p className="text-pink-300 text-[10px] mt-2 italic px-4 text-center">Nossa IA está ajustando as peças e acessórios ao seu corpo para um resultado ultra-realista.</p>
              </div>
            ) : resultImage ? (
              <>
                <img src={resultImage} className="w-full h-full object-contain animate-in fade-in duration-1000" />
                <div className="absolute top-4 right-4 flex flex-col gap-2">
                   <div className="bg-black/40 backdrop-blur text-white p-2 rounded-full shadow-lg">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                      </svg>
                   </div>
                </div>
                <div className="absolute bottom-4 left-4 right-4 bg-white/70 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/50 shadow-sm">
                   <p className="text-[10px] text-stone-800 font-bold uppercase text-center tracking-tighter">Clique para ver em tela cheia</p>
                </div>
              </>
            ) : (
              <div className="text-center p-8">
                <div className="w-12 h-12 bg-pink-50 rounded-full flex items-center justify-center mx-auto mb-3 text-pink-200">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <p className="text-pink-300 text-xs italic">Escolha as roupas e acessórios e clique em visualizar para ver a mágica acontecer</p>
              </div>
            )}
          </div>

          {error && <div className="bg-red-50 text-red-600 text-xs font-bold p-3 rounded-xl text-center border border-red-100">{error}</div>}

          <div className="flex flex-col gap-3">
            <button 
              onClick={generateTryOn}
              disabled={isGenerating}
              className="w-full bg-pink-600 hover:bg-pink-700 disabled:bg-pink-200 text-white font-black py-5 rounded-2xl shadow-xl transition-all transform active:scale-95 text-lg uppercase tracking-widest"
            >
              {isGenerating ? 'Criando Look...' : 'Gerar Visual IA'}
            </button>
            
            {resultImage && (
              <button 
                onClick={downloadResult}
                className="w-full bg-stone-900 hover:bg-black text-white font-bold py-4 rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Salvar Look
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ZOOM MODAL FOR RESULT - ALTA DEFINIÇÃO */}
      {showZoom && resultImage && (
        <div className="fixed inset-0 bg-stone-900/98 z-[300] flex flex-col items-center justify-center p-2 animate-in fade-in duration-300">
          <button 
            onClick={() => setShowZoom(false)} 
            className="absolute top-8 right-8 text-white/50 hover:text-white transition-all z-[310] group"
          >
            <div className="bg-white/10 p-3 rounded-full group-hover:bg-white/20">
               <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
               </svg>
            </div>
          </button>
          
          <div className="w-full h-full flex items-center justify-center overflow-hidden">
            <img 
              src={resultImage} 
              className="max-w-full max-h-full object-contain shadow-[0_0_100px_rgba(219,39,119,0.3)] rounded-lg animate-in zoom-in duration-500" 
              alt="Look detalhado"
            />
          </div>
          
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white/70 text-center space-y-2 pointer-events-none">
             <p className="text-xl font-bold tracking-[0.3em] uppercase">Cheias de Charme</p>
             <p className="text-xs italic">Seu Look Gerado por IA</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default VirtualTryOn;