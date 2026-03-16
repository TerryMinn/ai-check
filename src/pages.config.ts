import Categories from "./pages/Categories";
import DailyReport from "./pages/DailyReport";
import DailyStockInput from "./pages/DailyStockInput";
import Dashboard from "./pages/Dashboard";
import Inventory from "./pages/Inventory";
import Orders from "./pages/Orders";
import POS from "./pages/POS";
import Production from "./pages/Production";
import Products from "./pages/Products";
import Shops from "./pages/Shops";
import UserManagement from "./pages/UserManagement";
import DailyReconciliation from "./pages/DailyReconciliation";
import ReconciliationDetail from "./pages/ReconciliationDetail";
import Layout from "./Layout";

export const PAGES: Record<string, React.ComponentType> = {
  Categories: Categories,
  DailyReport: DailyReport,
  DailyStockInput: DailyStockInput,
  Dashboard: Dashboard,
  Inventory: Inventory,
  Orders: Orders,
  POS: POS,
  Production: Production,
  Products: Products,
  Shops: Shops,
  UserManagement: UserManagement,
  DailyReconciliation: DailyReconciliation,
  ReconciliationDetail: ReconciliationDetail,
};

export const pagesConfig = {
  mainPage: "POS",
  Pages: PAGES,
  Layout,
};
