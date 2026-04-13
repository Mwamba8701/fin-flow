import { Navigate, Route, Routes } from "react-router-dom";
import { Sidebar } from "./components/Sidebar";
import { ToastViewport } from "./components/ToastViewport";
import { Topbar } from "./components/Topbar";
import { MerchantsPage } from "./pages/MerchantsPage";
import { OverviewPage } from "./pages/OverviewPage";
import { SettlementsPage } from "./pages/SettlementsPage";
import { TransactionsPage } from "./pages/TransactionsPage";

export default function App() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-grid bg-[size:38px_38px]">
      <div className="mx-auto flex min-h-screen w-full max-w-[1600px] flex-col gap-6 px-4 py-4 xl:flex-row xl:px-6 xl:py-6">
        <Sidebar />

        <main className="flex-1 space-y-6">
          <Topbar />
          <Routes>
            <Route path="/" element={<OverviewPage />} />
            <Route path="/transactions" element={<TransactionsPage />} />
            <Route path="/merchants" element={<MerchantsPage />} />
            <Route path="/settlements" element={<SettlementsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
      <ToastViewport />
    </div>
  );
}
