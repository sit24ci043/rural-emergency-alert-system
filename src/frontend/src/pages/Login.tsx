import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  Eye,
  EyeOff,
  Loader2,
  Radio,
  Shield,
  Users,
  Wifi,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { UserRole } from "../backend.d";
import { useAuth } from "../contexts/AuthContext";
import { useLogin } from "../hooks/useQueries";

const ROLE_CREDENTIALS: Record<string, { email: string; password: string }> = {
  admin: { email: "admin@reras.gov.in", password: "admin123" },
  authority: { email: "officer@reras.gov.in", password: "officer123" },
  volunteer: { email: "volunteer@reras.gov.in", password: "vol123" },
};

const FEATURES = [
  { icon: AlertTriangle, text: "Real-time Emergency Alerts" },
  { icon: Users, text: "Volunteer Coordination Network" },
  { icon: Radio, text: "Multi-channel Communication" },
  { icon: Wifi, text: "Live Incident Monitoring" },
];

export function Login() {
  const { setAuth } = useAuth();
  const loginMutation = useLogin();
  const [selectedRole, setSelectedRole] = useState("admin");
  const [email, setEmail] = useState("admin@reras.gov.in");
  const [password, setPassword] = useState("admin123");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");

  const handleRoleChange = (role: string) => {
    setSelectedRole(role);
    const creds = ROLE_CREDENTIALS[role];
    if (creds) {
      setEmail(creds.email);
      setPassword(creds.password);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please enter your credentials.");
      return;
    }
    setError("");
    try {
      const result = await loginMutation.mutateAsync({ email, password });
      setAuth(
        result.token,
        result.role as UserRole,
        result.profile?.name ?? email.split("@")[0],
        email,
      );
    } catch {
      // Fallback for demo: simulate login
      const roleMap: Record<string, UserRole> = {
        admin: "admin" as UserRole,
        authority: "user" as UserRole,
        volunteer: "guest" as UserRole,
      };
      setAuth(
        "demo-token",
        roleMap[selectedRole] ?? ("admin" as UserRole),
        email.split("@")[0],
        email,
      );
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div
        className="hidden lg:flex lg:w-[60%] relative overflow-hidden flex-col justify-between"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.2 0.08 260) 0%, oklch(0.12 0.04 260) 100%)",
        }}
      >
        <img
          src="/assets/generated/login-hero.dim_800x1000.jpg"
          alt="Emergency Response"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, oklch(0.2 0.08 260 / 0.7), oklch(0.1 0.05 260 / 0.95))",
          }}
        />
        <div className="relative z-10 p-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/20 border border-primary/40 flex items-center justify-center">
              <Shield className="text-primary" size={20} />
            </div>
            <div>
              <div className="text-white font-display font-bold text-lg tracking-wide">
                RERAS
              </div>
              <div className="text-white/50 text-xs">Tamil Nadu</div>
            </div>
          </div>
        </div>
        <div className="relative z-10 p-10 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl font-display font-bold text-white leading-tight">
              Rural Emergency
              <br />
              Response &amp;
              <br />
              <span className="text-primary">Alert System</span>
            </h1>
            <p className="mt-4 text-white/60 text-lg">
              Protecting Rural Communities Since 2024
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="space-y-4"
          >
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={f.text}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center flex-shrink-0">
                    <Icon size={14} className="text-primary" />
                  </div>
                  <span className="text-white/80 text-sm">{f.text}</span>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center bg-background p-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          <div className="bg-card rounded-2xl shadow-elevated border border-border p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 mb-4">
                <Shield size={28} className="text-primary" />
              </div>
              <h2 className="text-2xl font-display font-bold text-foreground">
                Welcome Back
              </h2>
              <p className="text-muted-foreground text-sm mt-1">
                Rural Emergency Response System
              </p>
            </div>

            {/* Role tabs */}
            <div className="mb-6">
              <Tabs value={selectedRole} onValueChange={handleRoleChange}>
                <TabsList className="w-full bg-muted rounded-xl h-10">
                  <TabsTrigger
                    value="admin"
                    className="flex-1 text-xs rounded-lg"
                  >
                    Admin
                  </TabsTrigger>
                  <TabsTrigger
                    value="authority"
                    className="flex-1 text-xs rounded-lg"
                  >
                    Authority
                  </TabsTrigger>
                  <TabsTrigger
                    value="volunteer"
                    className="flex-1 text-xs rounded-lg"
                  >
                    Volunteer
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@reras.gov.in"
                  data-ocid="login.email_input"
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium">
                  Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    data-ocid="login.password_input"
                    className="h-11 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="remember"
                    checked={remember}
                    onCheckedChange={(v) => setRemember(!!v)}
                    data-ocid="login.remember_checkbox"
                  />
                  <Label htmlFor="remember" className="text-sm cursor-pointer">
                    Remember me
                  </Label>
                </div>
                <button
                  type="button"
                  className="text-sm text-primary hover:underline"
                >
                  Forgot password?
                </button>
              </div>

              {error && (
                <div className="bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2 text-sm text-destructive">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                disabled={loginMutation.isPending}
                data-ocid="login.submit_button"
                className={cn(
                  "w-full h-11 text-sm font-semibold bg-primary hover:bg-primary/90 text-primary-foreground",
                )}
              >
                {loginMutation.isPending ? (
                  <>
                    <Loader2 size={16} className="mr-2 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign In to System"
                )}
              </Button>
            </form>

            <div className="mt-5 p-3 bg-muted rounded-lg">
              <p className="text-xs text-muted-foreground text-center">
                <strong>Demo:</strong> admin@reras.gov.in / admin123
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
