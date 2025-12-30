
import React from 'react';
import { ClothingItem } from '../types';

interface CartProps {
  cartIds: string[];
  items: ClothingItem[];
  whatsapp: string;
  onRemove: (id: string) => void;
  onFinalize: () => void;
}

const Cart: React.FC<CartProps> = ({ cartIds, items, whatsapp, onRemove, onFinalize }) => {
  const cartItems = items.filter(i => cartIds.includes(i.id));

  // Função para converter a string de preço em número (ex: "R$ 150,00" -> 150)
  const parsePrice = (priceStr?: string): number => {
    if (!priceStr) return 0;
    // Remove R$, espaços e pontos de milhar, substitui vírgula por ponto
    const cleaned = priceStr.replace(/[^\d,]/g, '').replace(',', '.');
    const val = parseFloat(cleaned);
    return isNaN(val) ? 0 : val;
  };

  const totalPrice = cartItems.reduce((acc, item) => acc + parsePrice(item.price), 0);

  const formatCurrency = (val: number) => {
    return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const handleWhatsAppSend = () => {
    if (!whatsapp) {
      alert("O administrador ainda não cadastrou um número de WhatsApp.");
      return;
    }

    if (cartItems.length === 0) {
      alert("Seu carrinho está vazio.");
      return;
    }

    let message = "Olá! Gostaria de fazer um pedido na Cheias de Charme:\n\n";
    cartItems.forEach((item, index) => {
      message += `${index + 1}. *${item.name}* - ${item.price || 'Preço sob consulta'}\n`;
    });
    
    message += `\n*TOTAL DO PEDIDO: ${formatCurrency(totalPrice)}*`;
    
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${whatsapp}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
    onFinalize();
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-10 border-b pb-6">
        <h2 className="text-3xl font-bold text-stone-800">Seu Carrinho</h2>
        <span className="bg-pink-100 text-pink-700 font-bold px-4 py-2 rounded-full text-sm">
          {cartItems.length} {cartItems.length === 1 ? 'item' : 'itens'}
        </span>
      </div>

      {cartItems.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-stone-200">
          <p className="text-stone-400 mb-4 text-lg italic">O seu carrinho está vazio no momento.</p>
          <p className="text-stone-300 text-sm">Vá ao catálogo e selecione as peças que mais gostar!</p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4">
            {cartItems.map(item => (
              <div key={item.id} className="flex gap-4 bg-white p-4 rounded-2xl shadow-sm border border-stone-100 items-center">
                <img src={item.images && item.images.length > 0 ? item.images[0] : (item as any).image} className="w-20 h-24 object-cover rounded-xl border border-stone-200" />
                <div className="flex-1">
                  <h3 className="text-stone-800 font-bold">{item.name}</h3>
                  <p className="text-pink-600 font-bold text-sm">{item.price || 'Preço sob consulta'}</p>
                </div>
                <button 
                  onClick={() => onRemove(item.id)}
                  className="text-stone-300 hover:text-red-500 transition p-2"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            ))}
          </div>

          <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-lg space-y-4">
            <h4 className="text-lg font-bold text-stone-800 border-b pb-2">Resumo do Pedido</h4>
            <div className="flex justify-between items-center text-stone-600">
              <span>Subtotal ({cartItems.length} itens)</span>
              <span>{formatCurrency(totalPrice)}</span>
            </div>
            <div className="flex justify-between items-center text-xl font-bold text-stone-900 pt-2">
              <span>Total Geral</span>
              <span className="text-pink-600">{formatCurrency(totalPrice)}</span>
            </div>
          </div>

          <div className="bg-pink-50 p-8 rounded-3xl border border-pink-100 space-y-4 mt-6">
            <h4 className="text-lg font-bold text-pink-800">Finalizar Pedido</h4>
            <p className="text-sm text-pink-700/80 leading-relaxed">
              Ao clicar no botão abaixo, você será redirecionado para o WhatsApp com a lista de peças e o valor total de <strong>{formatCurrency(totalPrice)}</strong>. 
              Após o envio, as peças constarão como <strong>ESGOTADAS</strong>.
            </p>
            <button 
              onClick={handleWhatsAppSend}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-2xl shadow-xl transition transform active:scale-95 flex items-center justify-center gap-3 text-lg"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12.031 2c-5.511 0-9.997 4.486-9.997 9.998 0 1.763.459 3.419 1.261 4.862L2 22l5.304-1.393c1.402.76 2.99 1.191 4.678 1.191 5.511 0 9.997-4.486 9.997-9.998 0-5.512-4.486-9.998-9.997-9.998zm5.992 14.16c-.255.717-1.472 1.309-2.023 1.391-.508.076-1.17.14-3.344-.754-2.774-1.139-4.544-3.95-4.683-4.136-.139-.186-1.138-1.513-1.138-2.887 0-1.373.719-2.046 1.011-2.325.21-.2-.454-.251.611-.251.15 0 .285.002.394.007.319.014.524.032.754.58.286.68.979 2.391 1.063 2.563.084.173.14.374.024.596-.115.222-.173.383-.346.58-.173.198-.363.444-.519.596-.173.173-.355.361-.153.703.202.342.9 1.48 1.931 2.4.872.779 1.61.1.021 2.112 1.354.303.186.501.031.657-.156.155-.187.683-.804.866-1.082.183-.278.366-.231.61-.14.244.09 1.545.728 1.81.859.264.131.441.196.506.307.065.111.065.642-.19 1.36z"/></svg>
              Enviar Pedido ({formatCurrency(totalPrice)})
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
