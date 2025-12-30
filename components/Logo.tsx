
import React from 'react';

interface LogoProps {
  className?: string;
  showText?: boolean;
}

const Logo: React.FC<LogoProps> = ({ className = "w-20 h-20", showText = true }) => {
  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div className="relative flex items-center justify-center">
        {/* Círculo com gradiente similar à imagem (Instagram-like) */}
        <div className="absolute inset-0 rounded-full border-2 border-transparent bg-gradient-to-tr from-yellow-400 via-pink-600 to-purple-600 p-[2px]">
           <div className="h-full w-full rounded-full bg-white"></div>
        </div>
        
        {/* Silhueta Simplificada (Placeholder de Ícone Elegante) */}
        <div className="relative z-10 p-4">
          <svg className="w-full h-full text-stone-800" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12,2C10.89,2 10,2.89 10,4C10,5.11 10.89,6 12,6C13.11,6 14,5.11 14,4C14,2.89 13.11,2 12,2M13,7H11C8.79,7 7,8.79 7,11V15H9V22H11V18H13V22H15V15H17V11C17,8.79 15.21,7 13,7Z" />
          </svg>
        </div>
      </div>
      {showText && (
        <div className="mt-2 text-center">
          <h2 className="text-lg font-bold tracking-[0.2em] text-stone-800 uppercase leading-tight">Cheias de Charme</h2>
          <p className="text-[10px] tracking-[0.4em] text-stone-500 uppercase font-light">Rouparia</p>
        </div>
      )}
    </div>
  );
};

export default Logo;
