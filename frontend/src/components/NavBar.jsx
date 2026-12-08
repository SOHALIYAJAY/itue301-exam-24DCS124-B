import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Package,
  PackagePlus,
  ClipboardList,
  Truck,
  LogOut,
  Menu,
  X,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, role, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAgent = role === 'agent';

  const navItems = [
    { to: '/book', label: 'Book Parcel', icon: PackagePlus },
    { to: '/my-parcels', label: 'My Parcels', icon: ClipboardList },
    ...(isAgent ? [{ to: '/agent', label: 'Agent Panel', icon: Truck }] : []),
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#E6A23C]/15 text-[#E6A23C] border border-[#E6A23C]/30'
        : 'text-[#A5A9AC] hover:bg-[#222629] hover:text-[#F5F2EB] border border-transparent'
    }`;

  return (
    <>
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#2E3338] bg-[#191C1F] px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E6A23C] text-[#111315]">
            <Package className="h-4 w-4" />
          </div>
          <span className="text-base font-bold tracking-tight text-[#F5F2EB]">
            SwiftParcel
          </span>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="rounded-lg border border-[#2E3338] p-2 text-[#F5F2EB] hover:bg-[#222629]"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-b border-[#2E3338] bg-[#191C1F] px-4 py-4 lg:hidden">
          <nav className="space-y-1.5">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={linkClass}
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-4 flex items-center justify-between border-t border-[#2E3338] pt-4">
            <div className="flex items-center gap-2.5">
              <User className="h-4 w-4 text-[#A5A9AC]" />
              <div>
                <p className="text-sm font-medium text-[#F5F2EB]">
                  {customer?.name}
                </p>
                <p className="text-xs capitalize text-[#A5A9AC]">{role}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded-lg border border-[#2E3338] px-3 py-1.5 text-xs font-medium text-[#E05B5B] hover:bg-[#E05B5B]/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-[#2E3338] lg:bg-[#191C1F]">
        <div className="flex items-center gap-3 border-b border-[#2E3338] px-6 py-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E6A23C] text-[#111315]">
            <Package className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-[#F5F2EB]">
              SwiftParcel
            </h1>
            <p className="text-xs text-[#A5A9AC]">Logistics Console</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 px-4 py-6">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={linkClass}>
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-[#2E3338] p-4">
          <div className="mb-3 flex items-center gap-3 rounded-lg bg-[#222629] px-3 py-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111315] text-[#E6A23C]">
              <User className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-[#F5F2EB]">
                {customer?.name}
              </p>
              <p className="text-xs capitalize text-[#A5A9AC]">{role}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#2E3338] bg-[#111315] px-3 py-2 text-sm font-medium text-[#A5A9AC] transition-colors hover:border-[#E05B5B]/40 hover:text-[#E05B5B]"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
