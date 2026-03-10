import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  AlertTriangle,
  Bell,
  LayoutDashboard,
  LogOut,
  Map as MapIcon,
  Menu,
  MessageSquare,
  Moon,
  Settings as SettingsIcon,
  Shield,
  Sun,
  Users,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { ThemeProvider, useTheme } from "./contexts/ThemeContext";
import { Dashboard } from "./pages/Dashboard";
import { Emergencies } from "./pages/Emergencies";
import { Login } from "./pages/Login";
import { MapMonitoring } from "./pages/MapMonitoring";
import { SendAlert } from "./pages/SendAlert";
import { Settings } from "./pages/Settings";
import { SmsLogs } from "./pages/SmsLogs";
import { Volunteers } from "./pages/Volunteers";

type Page =
  | "dashboard"
  | "emergencies"
  | "send-alert"
  | "map"
  | "volunteers"
  | "sms-logs"
  | "settings";

const NAV_ITEMS: {
  id: Page;
  label: string;
  tamil: string;
  icon: React.ElementType;
  ocid: string;
}[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    tamil: "இல்லம்",
    icon: LayoutDashboard,
    ocid: "sidebar.dashboard_link",
  },
  {
    id: "emergencies",
    label: "Emergency Reports",
    tamil: "அவசர தகவல்",
    icon: AlertTriangle,
    ocid: "sidebar.emergencies_link",
  },
  {
    id: "send-alert",
    label: "Send Alert",
    tamil: "எச்சரிக்கை அனுப்பு",
    icon: Bell,
    ocid: "sidebar.alert_link",
  },
  {
    id: "map",
    label: "Map Monitoring",
    tamil: "வரைபட கண்காணிப்பு",
    icon: MapIcon,
    ocid: "sidebar.map_link",
  },
  {
    id: "volunteers",
    label: "Volunteers",
    tamil: "தன்னார்வலர்கள்",
    icon: Users,
    ocid: "sidebar.volunteers_link",
  },
  {
    id: "sms-logs",
    label: "SMS Logs",
    tamil: "SMS பதிவுகள்",
    icon: MessageSquare,
    ocid: "sidebar.sms_link",
  },
  {
    id: "settings",
    label: "Settings",
    tamil: "அமைப்புகள்",
    icon: SettingsIcon,
    ocid: "sidebar.settings_link",
  },
];

const PAGE_TITLES: Record<Page, string> = {
  dashboard: "Dashboard",
  emergencies: "Emergency Reports",
  "send-alert": "Send Alert",
  map: "Map Monitoring",
  volunteers: "Volunteers",
  "sms-logs": "SMS Logs",
  settings: "Settings",
};

function PageContent({ page }: { page: Page }) {
  switch (page) {
    case "dashboard":
      return <Dashboard />;
    case "emergencies":
      return <Emergencies />;
    case "send-alert":
      return <SendAlert />;
    case "map":
      return <MapMonitoring />;
    case "volunteers":
      return <Volunteers />;
    case "sms-logs":
      return <SmsLogs />;
    case "settings":
      return <Settings />;
  }
}

function DashboardShell() {
  const { logout, userName, role } = useAuth();
  const { isDark, toggle } = useTheme();
  const [currentPage, setCurrentPage] = useState<Page>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:relative z-50 lg:z-auto
          flex flex-col w-64 h-full
          bg-sidebar
          transition-transform duration-300 ease-in-out
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Sidebar header */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-sidebar-border">
          <div className="w-9 h-9 rounded-xl bg-primary/20 border border-primary/40 flex items-center justify-center flex-shrink-0">
            <Shield size={18} className="text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-display font-bold text-sidebar-foreground tracking-wide">
              RERAS
            </div>
            <div className="text-xs text-sidebar-foreground/50">
              Emergency Response
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-sidebar-foreground/50 hover:text-sidebar-foreground"
          >
            <X size={16} />
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = currentPage === item.id;
            return (
              <button
                type="button"
                key={item.id}
                data-ocid={item.ocid}
                onClick={() => {
                  setCurrentPage(item.id);
                  setSidebarOpen(false);
                }}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm
                  transition-all duration-150 text-left
                  ${
                    active
                      ? "bg-primary text-primary-foreground font-semibold shadow-sm"
                      : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  }
                `}
              >
                <Icon
                  size={16}
                  className={
                    active
                      ? "text-primary-foreground"
                      : "text-sidebar-foreground/60"
                  }
                />
                <div className="min-w-0">
                  <div className="truncate">{item.label}</div>
                  <div
                    className={`text-xs truncate ${active ? "text-primary-foreground/70" : "text-sidebar-foreground/40"}`}
                  >
                    {item.tamil}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        {/* User area */}
        <div className="p-4 border-t border-sidebar-border">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
              <span className="text-primary text-xs font-bold uppercase">
                {(userName || "A")[0]}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-sidebar-foreground truncate">
                {userName || "Admin User"}
              </p>
              <p className="text-xs text-sidebar-foreground/50 capitalize">
                {role ?? "admin"}
              </p>
            </div>
          </div>
          <button
            type="button"
            data-ocid="sidebar.logout_button"
            onClick={logout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-sidebar-foreground/60 hover:text-primary hover:bg-primary/10 transition-colors"
          >
            <LogOut size={13} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top navbar */}
        <header className="flex items-center gap-4 px-5 py-4 bg-card border-b border-border">
          <button
            type="button"
            data-ocid="navbar.menu_button"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-muted-foreground hover:text-foreground"
          >
            <Menu size={20} />
          </button>

          {/* Logo (visible on mobile) */}
          <div className="lg:hidden flex items-center gap-2">
            <Shield size={16} className="text-primary" />
            <span className="font-display font-bold text-sm text-foreground">
              RERAS
            </span>
          </div>

          <div className="hidden lg:block flex-1">
            <h2 className="text-base font-semibold text-foreground">
              {PAGE_TITLES[currentPage]}
            </h2>
          </div>
          <div className="flex-1 lg:hidden" />

          <div className="flex items-center gap-2 ml-auto">
            {/* Dark mode toggle */}
            <button
              type="button"
              data-ocid="navbar.theme_toggle"
              onClick={toggle}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Notification bell */}
            <button
              type="button"
              data-ocid="navbar.notification_button"
              className="relative w-9 h-9 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary" />
            </button>

            {/* User menu */}
            <button
              type="button"
              data-ocid="navbar.user_dropdown"
              onClick={() => setCurrentPage("settings")}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-muted transition-colors"
            >
              <div className="w-7 h-7 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
                <span className="text-primary text-xs font-bold uppercase">
                  {(userName || "A")[0]}
                </span>
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-medium text-foreground leading-none">
                  {userName || "Admin"}
                </p>
                <p className="text-xs text-muted-foreground capitalize mt-0.5">
                  {role ?? "admin"}
                </p>
              </div>
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="h-full"
            >
              <PageContent page={currentPage} />
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Footer */}
        <footer className="px-5 py-3 border-t border-border text-xs text-muted-foreground text-center bg-card">
          &copy; {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </footer>
      </div>
    </div>
  );
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 10000,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

function AppContent() {
  const { isLoggedIn } = useAuth();

  return (
    <>
      <AnimatePresence mode="wait">
        {isLoggedIn ? (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="h-screen"
          >
            <DashboardShell />
          </motion.div>
        ) : (
          <motion.div
            key="login"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Login />
          </motion.div>
        )}
      </AnimatePresence>
      <Toaster position="top-right" richColors />
    </>
  );
}
