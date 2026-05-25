import { Link, useLocation } from 'react-router-dom';

const navItems = [
  { to: '/', label: 'Дашборд', icon: '📊' },
  { to: '/tasks', label: 'Поручения', icon: '📋' },
  { to: '/tasks/new', label: 'Новое поручение', icon: '➕' },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-blue-700 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📋</span>
            <div>
              <h1 className="font-bold text-lg leading-tight">Контроль исполнения поручений</h1>
              <p className="text-blue-200 text-xs">Система управления задачами</p>
            </div>
          </div>
          <nav className="flex gap-1">
            {navItems.map(item => (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  pathname === item.to
                    ? 'bg-white text-blue-700'
                    : 'text-blue-100 hover:bg-blue-600'
                }`}
              >
                <span>{item.icon}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        {children}
      </main>

      <footer className="text-center text-gray-400 text-xs py-4 border-t border-gray-200">
        Контроль исполнения поручений © {new Date().getFullYear()}
      </footer>
    </div>
  );
}
