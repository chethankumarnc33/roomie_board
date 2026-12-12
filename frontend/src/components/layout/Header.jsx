import { Calendar, ChevronDown, Home, Menu } from 'lucide-react';
import { formatHeaderDate } from '../../utils/dateUtils';
import { HOUSEHOLD_INFO } from '../../utils/householdConfig';

function Header({ title, subtitle, onOpenSidebar }) {
  const formattedDate = formatHeaderDate();

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenSidebar}
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
              {title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
            <Calendar className="h-3.5 w-3.5 text-emerald-600" />
            <span>{formattedDate}</span>
          </div>

          <details className="group relative">
            <summary className="flex cursor-pointer list-none items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white px-3 py-1.5 shadow-2xs hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 [&::-webkit-details-marker]:hidden">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-xs font-semibold text-white">
                {HOUSEHOLD_INFO.initials}
              </div>
              <div className="text-left leading-tight">
                <p className="hidden text-xs font-semibold text-slate-800 sm:block">
                  {HOUSEHOLD_INFO.memberName}
                </p>
                <p className="flex items-center gap-1 text-[11px] text-slate-500">
                  <Home className="h-3 w-3 text-emerald-600" />
                  <span>{HOUSEHOLD_INFO.householdName}</span>
                </p>
              </div>
              <ChevronDown className="h-4 w-4 text-slate-400 transition-transform group-open:rotate-180" />
            </summary>
            <div className="absolute right-0 top-full z-30 mt-2 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
              <div className="border-b border-slate-100 px-4 py-3">
                <p className="text-sm font-semibold text-slate-900">
                  Apartment members
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {HOUSEHOLD_INFO.householdName}
                </p>
              </div>
              <ul
                aria-label={`${HOUSEHOLD_INFO.householdName} members`}
                className="max-h-64 overflow-y-auto p-2"
              >
                {HOUSEHOLD_INFO.members.map((member) => (
                  <li
                    key={member}
                    className="rounded-lg px-3 py-2 text-sm text-slate-700"
                  >
                    {member}
                  </li>
                ))}
              </ul>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

export default Header;
