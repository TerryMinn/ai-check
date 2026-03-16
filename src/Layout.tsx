import { useState } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { useAuth } from "@/lib/AuthContext";
import {
  LayoutDashboard,
  ShoppingCart,
  Receipt,
  Package,
  Menu,
  X,
  LogOut,
  User,
  ClipboardList,
  Users,
  Settings,
  BarChart3,
  Boxes,
} from "lucide-react";

const navItems = [
  { name: "Dashboard", path: "Dashboard", icon: LayoutDashboard },
  { name: "POS", path: "POS", icon: ShoppingCart },
  { name: "Orders", path: "Orders", icon: Receipt },
  { name: "Products", path: "Products", icon: Package },
  { name: "Inventory", path: "Inventory", icon: Boxes },
  { name: "Daily Stock Input", path: "DailyStockInput", icon: ClipboardList },
  { name: "Reports", path: "DailyReport", icon: BarChart3 },
  { name: "Reconciliation", path: "DailyReconciliation", icon: ClipboardList },
  { name: "User Management", path: "UserManagement", icon: Users },
  { name: "Settings", path: "Shops", icon: Settings },
];

export default function Layout({
  children,
  currentPageName,
}: {
  children: React.ReactNode;
  currentPageName: string;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();

  const fullScreenPages = ["POS"];
  const isFullScreen = fullScreenPages.includes(currentPageName);

  if (isFullScreen) return <>{children}</>;

  const handleLogout = () => {};

  const NavLink = ({
    item,
    onClick,
  }: {
    item: (typeof navItems)[0];
    onClick?: () => void;
  }) => {
    const isActive = currentPageName === item.path;
    const Icon = item.icon;
    return (
      <Link
        to={createPageUrl(item.path)}
        onClick={onClick}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium ${
          isActive
            ? "bg-amber-500 text-white shadow-sm"
            : "text-gray-500 hover:text-gray-900 hover:bg-gray-100"
        }`}
      >
        <Icon className="w-4 h-4 flex-shrink-0" />
        <span>{item.name}</span>
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-56 bg-white border-r border-gray-200 fixed h-full z-30">
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="h-10 w-10 bg-amber-100 rounded-lg flex items-center justify-center">
              <span className="text-amber-600 font-bold text-lg">ရ</span>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-800 leading-tight">
                ရွှေဗလီ
              </p>
              <p className="text-xs text-gray-400">POS & Inventory</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink key={item.path} item={item} />
          ))}
        </nav>

        <div className="p-3 border-t border-gray-100">
          <div className="flex items-center gap-2 px-2 py-2 mb-1">
            <div className="w-7 h-7 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
              <User className="w-3.5 h-3.5 text-amber-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-gray-800 truncate">
                {user?.full_name || "User"}
              </p>
              <p className="text-xs text-gray-400 truncate">
                {user?.role || "staff"}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-3 py-2 text-xs text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-40 h-14">
        <div className="flex items-center justify-between px-4 h-full">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-amber-100 rounded-lg flex items-center justify-center">
              <span className="text-amber-600 font-bold">ရ</span>
            </div>
            <span className="font-semibold text-sm text-gray-800">ရွှေဗလီ</span>
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            {sidebarOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/30"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-white shadow-xl flex flex-col">
            <div className="p-4 border-b flex items-center justify-between">
              <div className="h-9 w-9 bg-amber-100 rounded-lg flex items-center justify-center">
                <span className="text-amber-600 font-bold">ရ</span>
              </div>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
              {navItems.map((item) => (
                <NavLink
                  key={item.path}
                  item={item}
                  onClick={() => setSidebarOpen(false)}
                />
              ))}
            </nav>
            <div className="p-3 border-t">
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main */}
      <main className="flex-1 lg:ml-56 pt-14 lg:pt-0 min-h-screen">
        {children}
      </main>
    </div>
  );
}
