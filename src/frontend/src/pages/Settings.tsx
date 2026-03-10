import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Loader2, Moon, Save, Sun, User } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import { useSaveProfile, useUserProfile } from "../hooks/useQueries";

export function Settings() {
  const { userName, userEmail, role } = useAuth();
  const { isDark, toggle } = useTheme();
  const { data: profile } = useUserProfile();
  const saveProfile = useSaveProfile();

  const [name, setName] = useState(profile?.name ?? userName);
  const [email, setEmail] = useState(profile?.email ?? userEmail);
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [location, setLocation] = useState(profile?.location ?? "");
  const [language, setLanguage] = useState("english");

  const handleSave = async (ev: React.FormEvent) => {
    ev.preventDefault();
    try {
      await saveProfile.mutateAsync({
        name,
        email,
        phone,
        location,
        appRole: role ?? "guest",
      });
      toast.success("Profile saved successfully");
    } catch {
      toast.error("Failed to save profile");
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">
          Settings
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          அமைப்புகள் — Account &amp; Preferences
        </p>
      </div>

      {/* Profile */}
      <div className="bg-card border border-border rounded-2xl shadow-card p-6">
        <h2 className="text-base font-semibold text-foreground flex items-center gap-2 mb-5">
          <User size={16} className="text-primary" /> Profile Information
        </h2>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
              />
            </div>
            <div className="space-y-2">
              <Label>Email Address</Label>
              <Input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                placeholder="email@reras.gov.in"
              />
            </div>
            <div className="space-y-2">
              <Label>Phone Number</Label>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
              />
            </div>
            <div className="space-y-2">
              <Label>Location / District</Label>
              <Input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Chennai, Tamil Nadu"
              />
            </div>
          </div>
          <div className="pt-2">
            <Button
              type="submit"
              disabled={saveProfile.isPending}
              data-ocid="settings.save_button"
              className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
            >
              {saveProfile.isPending ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Save size={14} />
              )}
              Save Profile
            </Button>
          </div>
        </form>
      </div>

      <Separator />

      {/* Appearance */}
      <div className="bg-card border border-border rounded-2xl shadow-card p-6">
        <h2 className="text-base font-semibold text-foreground mb-5">
          ✨ Appearance
        </h2>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {isDark ? (
              <Moon size={18} className="text-primary" />
            ) : (
              <Sun size={18} className="text-yellow-500" />
            )}
            <div>
              <p className="text-sm font-medium">
                {isDark ? "Dark Mode" : "Light Mode"}
              </p>
              <p className="text-xs text-muted-foreground">
                Toggle display theme
              </p>
            </div>
          </div>
          <Switch
            checked={isDark}
            onCheckedChange={toggle}
            data-ocid="settings.dark_mode_switch"
          />
        </div>
      </div>

      {/* Language */}
      <div className="bg-card border border-border rounded-2xl shadow-card p-6">
        <h2 className="text-base font-semibold text-foreground mb-5">
          🌍 Language / மொழி
        </h2>
        <div className="flex gap-3">
          {["english", "tamil"].map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setLanguage(lang)}
              data-ocid={`settings.${lang}_radio`}
              className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${
                language === lang
                  ? "bg-secondary text-secondary-foreground border-secondary"
                  : "border-border bg-background text-foreground hover:border-secondary/50"
              }`}
            >
              {lang === "english" ? "English" : "தமிழ்"}
            </button>
          ))}
        </div>
      </div>

      {/* Account */}
      <div className="bg-card border border-border rounded-2xl shadow-card p-6">
        <h2 className="text-base font-semibold text-foreground mb-3">
          🔐 Account
        </h2>
        <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
          <div>
            <p className="text-sm font-medium">{userName || "Admin User"}</p>
            <p className="text-xs text-muted-foreground capitalize">
              {role ?? "admin"} • {userEmail}
            </p>
          </div>
          <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-semibold capitalize">
            {role ?? "admin"}
          </span>
        </div>
      </div>
    </div>
  );
}
