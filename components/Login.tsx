
import React, { useState } from 'react';
import { User } from '../types';

interface LoginProps {
  users: User[];
  adminWhatsApp: string;
  onLogin: (user: User) => void;
  onRegister: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ users, adminWhatsApp, onLogin, onRegister }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [registeredName, setRegisteredName] = useState('');

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (isRegistering) {
      if (users.find(u => u.name === name)) {
        setError('Usuário já existe.');
        return;
      }
      const newUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        name,
        password,
        role: 'user',
        status: 'pending'
      };
      onRegister(newUser);
      setRegisteredName(name);
      setSuccess('Solicitação de acesso enviada! Agora, você pode notificar o administrador via WhatsApp para agilizar sua aprovação.');
      setIsRegistering(false);
      setName('');
      setPassword('');
    } else {
      const user = users.find(u => u.name === name && u.password === password);
      if (user) {
        if (user.status === 'approved') {
          onLogin(user);
        } else if (user.status === 'pending') {
          setError('Seu acesso ainda está pendente de aprovação.');
        } else {
          setError('Seu acesso foi recusado pelo administrador.');
        }
      } else {
        setError('Credenciais inválidas.');
      }
    }
  };

  const notifyAdmin = () => {
    if (!adminWhatsApp) {
      alert("O número do administrador não está configurado.");
      return;
    }
    const message = `Olá! Acabei de me cadastrar no app Cheias de Charme e gostaria de solicitar meu acesso. Meu nome de usuário é: ${registeredName}`;
    const url = `https://wa.me/${adminWhatsApp}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-stone-100 px-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 border border-stone-200">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-pink-700 tracking-tighter mb-2">CHEIAS DE CHARME</h1>
          <p className="text-stone-500">{isRegistering ? 'Crie sua conta para entrar na boutique' : 'Bem-vinda de volta à sua boutique favorita'}</p>
        </div>

        <form onSubmit={handleAuth} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Nome de Usuário</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Senha</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition"
              required
            />
          </div>

          {error && <p className="text-red-500 text-sm text-center font-medium">{error}</p>}
          {success && (
            <div className="space-y-4 text-center">
              <p className="text-green-600 text-sm font-medium">{success}</p>
              {adminWhatsApp && (
                <button 
                  type="button"
                  onClick={notifyAdmin}
                  className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-xl shadow-md transition flex items-center justify-center gap-2 mx-auto text-sm"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12.031 2c-5.511 0-9.997 4.486-9.997 9.998 0 1.763.459 3.419 1.261 4.862L2 22l5.304-1.393c1.402.76 2.99 1.191 4.678 1.191 5.511 0 9.997-4.486 9.997-9.998 0-5.512-4.486-9.998-9.997-9.998zm5.992 14.16c-.255.717-1.472 1.309-2.023 1.391-.508.076-1.17.14-3.344-.754-2.774-1.139-4.544-3.95-4.683-4.136-.139-.186-1.138-1.513-1.138-2.887 0-1.373.719-2.046 1.011-2.325.21-.2-.454-.251.611-.251.15 0 .285.002.394.007.319.014.524.032.754.58.286.68.979 2.391 1.063 2.563.084.173.14.374.024.596-.115.222-.173.383-.346.58-.173.198-.363.444-.519.596-.173.173-.355.361-.153.703.202.342.9 1.48 1.931 2.4.872.779 1.61.1.021 2.112 1.354.303.186.501.031.657-.156.155-.187.683-.804.866-1.082.183-.278.366-.231.61-.14.244.09 1.545.728 1.81.859.264.131.441.196.506.307.065.111.065.642-.19 1.36z"/></svg>
                  Notificar Administrador
                </button>
              )}
            </div>
          )}

          <button 
            type="submit"
            className="w-full bg-pink-600 hover:bg-pink-700 text-white font-bold py-4 rounded-xl shadow-lg transform transition active:scale-95 text-lg"
          >
            {isRegistering ? 'Solicitar Acesso' : 'Entrar na Boutique'}
          </button>
        </form>

        <div className="mt-8 text-center">
          <button 
            onClick={() => {
              setIsRegistering(!isRegistering);
              setError('');
              setSuccess('');
              setRegisteredName('');
            }}
            className="text-pink-600 hover:text-pink-800 text-sm font-bold transition uppercase tracking-widest"
          >
            {isRegistering ? 'Já tem uma conta? Entrar' : 'Não tem conta? Solicite acesso'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
