
import React, { useState } from 'react';
import { User } from '../types';

interface AdminAreaProps {
  users: User[];
  whatsapp: string;
  onUpdateUsers: (users: User[]) => void;
  onUpdateWhatsApp: (num: string) => void;
  onDeleteUser: (id: string) => void;
}

const AdminArea: React.FC<AdminAreaProps> = ({ users, whatsapp, onUpdateUsers, onUpdateWhatsApp, onDeleteUser }) => {
  const [tempWhatsApp, setTempWhatsApp] = useState(whatsapp);

  const updateStatus = (userId: string, status: User['status']) => {
    const newUsers = users.map(u => u.id === userId ? { ...u, status } : u);
    onUpdateUsers(newUsers);
  };

  const saveWhatsApp = () => {
    onUpdateWhatsApp(tempWhatsApp);
    alert("WhatsApp do administrador salvo com sucesso!");
  };

  const handleDelete = (user: User) => {
    if (confirm(`Tem certeza que deseja excluir permanentemente o usuário "${user.name}"?`)) {
      onDeleteUser(user.id);
    }
  };

  const pendingUsers = users.filter(u => u.status === 'pending');
  const otherUsers = users.filter(u => u.status !== 'pending' && u.role !== 'admin');
  
  const appUrl = "https://ai.studio/apps/drive/1yK9RIgYl90zqNY2OUmrR26PVwJURlW-c?fullscreenApplet=true";
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(appUrl)}`;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-12 pb-24">
      <h2 className="text-3xl font-bold text-stone-800 border-b border-pink-100 pb-4">Painel do Administrador</h2>

      <div className="grid md:grid-cols-2 gap-8">
        {/* WhatsApp Configuration */}
        <section className="bg-white p-6 rounded-3xl shadow-sm border border-pink-100">
          <h3 className="text-xl font-bold text-stone-800 mb-4 flex items-center gap-2">
            <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 24 24"><path d="M12.031 2c-5.511 0-9.997 4.486-9.997 9.998 0 1.763.459 3.419 1.261 4.862L2 22l5.304-1.393c1.402.76 2.99 1.191 4.678 1.191 5.511 0 9.997-4.486 9.997-9.998 0-5.512-4.486-9.998-9.997-9.998zm5.992 14.16c-.255.717-1.472 1.309-2.023 1.391-.508.076-1.17.14-3.344-.754-2.774-1.139-4.544-3.95-4.683-4.136-.139-.186-1.138-1.513-1.138-2.887 0-1.373.719-2.046 1.011-2.325.21-.2-.454-.251.611-.251.15 0 .285.002.394.007.319.014.524.032.754.58.286.68.979 2.391 1.063 2.563.084.173.14.374.024.596-.115.222-.173.383-.346.58-.173.198-.363.444-.519.596-.173.173-.355.361-.153.703.202.342.9 1.48 1.931 2.4.872.779 1.61.1.021 2.112 1.354.303.186.501.031.657-.156.155-.187.683-.804.866-1.082.183-.278.366-.231.61-.14.244.09 1.545.728 1.81.859.264.131.441.196.506.307.065.111.065.642-.19 1.36z"/></svg>
            Configuração WhatsApp
          </h3>
          <p className="text-stone-500 text-sm mb-6">Cadastre o número para receber os pedidos.</p>
          <div className="flex flex-col gap-3">
            <input 
              type="text" 
              value={tempWhatsApp}
              onChange={(e) => setTempWhatsApp(e.target.value)}
              placeholder="Ex: 5511999999999"
              className="w-full px-4 py-3 bg-pink-50/30 border border-pink-100 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none transition"
            />
            <button 
              onClick={saveWhatsApp}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold px-6 py-3 rounded-xl transition shadow-md"
            >
              Salvar WhatsApp
            </button>
          </div>
        </section>

        {/* Share QR Code */}
        <section className="bg-white p-6 rounded-3xl shadow-sm border border-pink-100 flex flex-col items-center">
          <h3 className="text-xl font-bold text-stone-800 mb-4 w-full text-left">Compartilhar Boutique</h3>
          <div className="bg-pink-50/50 p-6 rounded-2xl border border-pink-100 mb-4 group relative cursor-pointer" onClick={() => window.open(qrCodeUrl, '_blank')}>
            <img src={qrCodeUrl} alt="QR Code do App" className="w-48 h-48 mix-blend-multiply" />
            <div className="absolute inset-0 bg-pink-600/10 opacity-0 group-hover:opacity-100 flex items-center justify-center transition rounded-2xl">
              <span className="bg-white px-3 py-1 rounded-full text-xs font-bold shadow-sm">Ver em tamanho real</span>
            </div>
          </div>
          <div className="flex flex-col w-full gap-2">
            <button 
              onClick={() => {
                navigator.clipboard.writeText(appUrl);
                alert("Endereço copiado para a área de transferência!");
              }}
              className="w-full py-2 bg-pink-50 text-pink-700 font-bold text-sm rounded-xl hover:bg-pink-100 transition"
            >
              Copiar Endereço do App
            </button>
          </div>
        </section>
      </div>

      {/* User Management */}
      <section className="space-y-10">
        <h3 className="text-xl font-bold text-stone-800 mb-4 border-b border-pink-100 pb-2">Solicitações Pendentes</h3>
        {pendingUsers.length === 0 ? (
          <p className="text-stone-400 italic">Nenhuma solicitação pendente no momento.</p>
        ) : (
          <div className="space-y-4">
            {pendingUsers.map(user => (
              <div key={user.id} className="flex items-center justify-between bg-white p-4 rounded-xl border border-pink-100 shadow-sm">
                <div>
                  <p className="font-bold text-stone-800">{user.name}</p>
                  <p className="text-xs text-stone-500 italic">Aguardando aprovação</p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => updateStatus(user.id, 'approved')}
                    className="bg-green-600 hover:bg-green-700 text-white text-sm font-bold px-4 py-2 rounded-lg transition"
                  >
                    Aprovar
                  </button>
                  <button 
                    onClick={() => handleDelete(user)}
                    className="bg-red-50 text-red-600 hover:bg-red-600 hover:text-white text-sm font-bold px-4 py-2 rounded-lg transition border border-red-200"
                  >
                    Excluir
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <h3 className="text-xl font-bold text-stone-800 mb-4 border-b border-pink-100 pb-2">Gerenciar Clientes</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          {otherUsers.map(user => (
            <div key={user.id} className="flex items-center justify-between bg-white p-4 rounded-xl border border-pink-100 shadow-sm">
              <div>
                <p className="font-bold text-stone-800">{user.name}</p>
                <p className={`text-[10px] font-semibold uppercase tracking-widest ${user.status === 'approved' ? 'text-green-600' : 'text-red-400'}`}>
                  {user.status === 'approved' ? 'Acesso Ativo' : 'Acesso Suspenso'}
                </p>
              </div>
              <div className="flex gap-2 items-center">
                <button 
                  onClick={() => updateStatus(user.id, user.status === 'approved' ? 'rejected' : 'approved')}
                  className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition ${user.status === 'approved' ? 'text-stone-500 border-stone-100 hover:bg-stone-50' : 'text-green-600 border-green-100 hover:bg-green-50'}`}
                >
                  {user.status === 'approved' ? 'Suspender' : 'Ativar'}
                </button>
                <button 
                  onClick={() => handleDelete(user)}
                  className="p-2 text-red-300 hover:text-red-600 transition bg-red-50/50 rounded-lg"
                  title="Excluir Usuário"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AdminArea;
