
import React, { useState } from 'react';
import { User } from '../types';

interface AdminAreaProps {
  users: User[];
  whatsapp: string;
  onUpdateUsers: (users: User[]) => void;
  onUpdateWhatsApp: (num: string) => void;
}

const AdminArea: React.FC<AdminAreaProps> = ({ users, whatsapp, onUpdateUsers, onUpdateWhatsApp }) => {
  const [tempWhatsapp, setTempWhatsapp] = useState(whatsapp);

  const updateStatus = (userId: string, status: User['status']) => {
    const newUsers = users.map(u => u.id === userId ? { ...u, status } : u);
    onUpdateUsers(newUsers);
  };

  const saveWhatsapp = () => {
    onUpdateWhatsApp(tempWhatsapp);
    alert("WhatsApp do administrador salvo com sucesso!");
  };

  const pendingUsers = users.filter(u => u.status === 'pending');
  const otherUsers = users.filter(u => u.status !== 'pending' && u.role !== 'admin');
  
  const appUrl = window.location.href;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(appUrl)}`;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-12">
      <h2 className="text-3xl font-bold text-stone-800 border-b pb-4">Painel do Administrador</h2>

      <div className="grid md:grid-cols-2 gap-8">
        {/* WhatsApp Configuration */}
        <section className="bg-white p-6 rounded-3xl shadow-sm border border-stone-200">
          <h3 className="text-xl font-bold text-stone-800 mb-4 flex items-center gap-2">
            <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 24 24"><path d="M12.031 2c-5.511 0-9.997 4.486-9.997 9.998 0 1.763.459 3.419 1.261 4.862L2 22l5.304-1.393c1.402.76 2.99 1.191 4.678 1.191 5.511 0 9.997-4.486 9.997-9.998 0-5.512-4.486-9.998-9.997-9.998zm5.992 14.16c-.255.717-1.472 1.309-2.023 1.391-.508.076-1.17.14-3.344-.754-2.774-1.139-4.544-3.95-4.683-4.136-.139-.186-1.138-1.513-1.138-2.887 0-1.373.719-2.046 1.011-2.325.21-.2-.454-.251.611-.251.15 0 .285.002.394.007.319.014.524.032.754.58.286.68.979 2.391 1.063 2.563.084.173.14.374.024.596-.115.222-.173.383-.346.58-.173.198-.363.444-.519.596-.173.173-.355.361-.153.703.202.342.9 1.48 1.931 2.4.872.779 1.61.1.021 2.112 1.354.303.186.501.031.657-.156.155-.187.683-.804.866-1.082.183-.278.366-.231.61-.14.244.09 1.545.728 1.81.859.264.131.441.196.506.307.065.111.065.642-.19 1.36z"/></svg>
            Configuração WhatsApp
          </h3>
          <p className="text-stone-500 text-sm mb-6">Cadastre o número que receberá a lista de compras e solicitações de acesso (apenas números com DDD, ex: 5511999999999).</p>
          <div className="flex flex-col gap-3">
            <input 
              type="text" 
              value={tempWhatsapp}
              onChange={(e) => setTempWhatsapp(e.target.value)}
              placeholder="Ex: 5511999999999"
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none transition"
            />
            <button 
              onClick={saveWhatsapp}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold px-6 py-3 rounded-xl transition shadow-md"
            >
              Salvar WhatsApp
            </button>
          </div>
        </section>

        {/* Share QR Code */}
        <section className="bg-white p-6 rounded-3xl shadow-sm border border-stone-200 flex flex-col items-center">
          <h3 className="text-xl font-bold text-stone-800 mb-4 w-full text-left">Compartilhar App</h3>
          <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 mb-4">
            <img src={qrCodeUrl} alt="QR Code do App" className="w-40 h-40" />
          </div>
          <p className="text-xs text-stone-500 text-center mb-4 leading-relaxed">Mostre este QR Code para suas clientes ou copie o link abaixo para enviar via WhatsApp.</p>
          <button 
            onClick={() => {
              navigator.clipboard.writeText(appUrl);
              alert("Link copiado para a área de transferência!");
            }}
            className="text-pink-600 font-bold text-sm hover:underline"
          >
            Copiar Link do Aplicativo
          </button>
        </section>
      </div>

      {/* User Management */}
      <section className="space-y-10">
        <h3 className="text-xl font-bold text-stone-800 mb-4 border-b pb-2">Solicitações Pendentes</h3>
        {pendingUsers.length === 0 ? (
          <p className="text-stone-400 italic">Nenhuma solicitação pendente.</p>
        ) : (
          <div className="space-y-4">
            {pendingUsers.map(user => (
              <div key={user.id} className="flex items-center justify-between bg-white p-4 rounded-xl border border-stone-200 shadow-sm">
                <div>
                  <p className="font-bold text-stone-800">{user.name}</p>
                  <p className="text-xs text-stone-500 italic">Solicitou acesso recentemente</p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => updateStatus(user.id, 'approved')}
                    className="bg-green-600 hover:bg-green-700 text-white text-sm px-4 py-2 rounded-lg transition"
                  >
                    Aprovar
                  </button>
                  <button 
                    onClick={() => updateStatus(user.id, 'rejected')}
                    className="bg-red-600 hover:bg-red-700 text-white text-sm px-4 py-2 rounded-lg transition"
                  >
                    Recusar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <h3 className="text-xl font-bold text-stone-800 mb-4 border-b pb-2">Acessos Atuais</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          {otherUsers.map(user => (
            <div key={user.id} className="flex items-center justify-between bg-stone-50 p-4 rounded-xl border border-stone-200">
              <div>
                <p className="font-bold text-stone-800">{user.name}</p>
                <p className={`text-xs font-semibold ${user.status === 'approved' ? 'text-green-600' : 'text-red-600'}`}>
                  {user.status === 'approved' ? 'Ativo' : 'Recusado'}
                </p>
              </div>
              <div className="flex gap-2">
                {user.status === 'approved' ? (
                  <button 
                    onClick={() => updateStatus(user.id, 'rejected')}
                    className="text-red-600 hover:text-red-800 text-sm font-semibold transition bg-white px-3 py-1 rounded-lg border"
                  >
                    Suspender
                  </button>
                ) : (
                  <button 
                    onClick={() => updateStatus(user.id, 'approved')}
                    className="text-green-600 hover:text-green-800 text-sm font-semibold transition bg-white px-3 py-1 rounded-lg border"
                  >
                    Ativar
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AdminArea;
