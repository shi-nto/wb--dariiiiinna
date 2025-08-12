import React, { ReactNode } from 'react';

const PublicLayout: React.FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <div className="dark:bg-boxdark-2 dark:text-bodydark min-h-screen flex items-center justify-center py-6 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-boxdark dark:to-boxdark-2">
      <div className="w-full max-w-xl px-4">
        <div className="relative bg-white dark:bg-boxdark rounded-2xl shadow-2xl border border-stroke/10 dark:border-strokedark/10 backdrop-blur-sm">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-primary/10 rounded-2xl pointer-events-none"></div>
          {children}
        </div>
      </div>
    </div>
  );
};

export default PublicLayout; 