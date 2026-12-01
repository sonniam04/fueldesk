import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/login/loginPage/login";

// role pages load on demand so the login screen doesn't ship the charts bundle
const ManagerPage = lazy(() => import("./pages/Manager/ManagerPage/managerPage"));
const CashierPage = lazy(() => import("./pages/Cashier/CashierPage/CashierPage"));

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-gray-400">Loading…</div>}>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/main/Manager" element={<ManagerPage />} />
          <Route path="/main/Cashier" element={<CashierPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
