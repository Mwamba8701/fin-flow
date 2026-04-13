import { NavLink } from "react-router-dom";

const navigation = [
  { label: "Overview", to: "/" },
  { label: "Transactions", to: "/transactions" },
  { label: "Merchants", to: "/merchants" },
  { label: "Settlements", to: "/settlements" },
];

export function Sidebar() {
  return (
    <aside className="w-full rounded-[28px] border border-white/10 bg-panel/90 p-5 shadow-glow backdrop-blur xl:w-72">
      <div className="mb-10 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accentSoft text-xl font-bold text-accent">
          F
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-muted">
            Fintech Ops
          </p>
          <h1 className="text-xl font-semibold text-white">FinFlow</h1>
        </div>
      </div>

      <nav className="space-y-2">
        {navigation.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              `flex items-center justify-between rounded-2xl px-4 py-3 text-sm transition ${
                isActive
                  ? "bg-white text-slate-950"
                  : "bg-transparent text-slate-300 hover:bg-white/5 hover:text-white"
              }`
            }
          >
            <span>{item.label}</span>
            <span className="text-xs uppercase tracking-[0.2em]">View</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-10 rounded-3xl border border-accent/20 bg-accent/10 p-4">
        <p className="text-xs uppercase tracking-[0.3em] text-accent">
          Live posture
        </p>
        <p className="mt-3 text-2xl font-semibold text-white">Stable</p>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          Merchant onboarding, transaction monitoring, and settlement visibility
          in one control plane.
        </p>
      </div>
    </aside>
  );
}
