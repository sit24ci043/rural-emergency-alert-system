import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Bell, CheckCircle2, Loader2, Mic, Phone, Send } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { AlertChannel, Language } from "../backend.d";
import { useCreateAlert } from "../hooks/useQueries";

const CHANNELS: {
  id: AlertChannel;
  label: string;
  tamil: string;
  icon: React.ElementType;
  desc: string;
}[] = [
  {
    id: "sms" as AlertChannel,
    label: "SMS",
    tamil: "எஸ்எம்எஸ்",
    icon: Phone,
    desc: "Send text message",
  },
  {
    id: "voice" as AlertChannel,
    label: "Voice Call",
    tamil: "குரல் அழைப்பு",
    icon: Mic,
    desc: "Automated voice call",
  },
  {
    id: "push" as AlertChannel,
    label: "Push Notification",
    tamil: "மெழிப்பு அறிவிப்பு",
    icon: Bell,
    desc: "In-app notification",
  },
];

const EMERGENCY_TYPES = [
  "Flood",
  "Fire",
  "Medical",
  "Cyclone",
  "Earthquake",
  "Landslide",
  "Drought",
];

const TAMIL_TEMPLATES: Record<string, string> = {
  Flood: "தாழ்நில பகுதிகளிலிருந்து உடனடி ஒதுகிகொள்ளுங்கள். வெள்ளப்பெருக்கம் அபாயம்.",
  Fire: "தீ விபத்து எச்சரிக்கை. உடனடி கடன்கு விலகுங்கள்.",
  Medical: "மருத்துவ அவசரநிலை. அதிக உதவி 108 அழைக்கவும்.",
  Cyclone: "சுழல் காற்று எச்சரிக்கை. கடலோர பகுதிகளிலிருந்து ஒதுகிகொள்ளுங்கள்.",
  Earthquake: "நிலசலனம் எச்சரிக்கை. கடுமையான கட்டடம் விலகி திறந்த இடத்தில் எழும்.",
};

export function SendAlert() {
  const createAlert = useCreateAlert();
  const [alertType, setAlertType] = useState("");
  const [location, setLocation] = useState("");
  const [message, setMessage] = useState("");
  const [tamilMessage, setTamilMessage] = useState("");
  const [language, setLanguage] = useState<Language>("english" as Language);
  const [channels, setChannels] = useState<Set<AlertChannel>>(
    new Set(["sms" as AlertChannel]),
  );
  const [radius, setRadius] = useState([10]);
  const [success, setSuccess] = useState(false);

  const toggleChannel = (ch: AlertChannel) => {
    setChannels((prev) => {
      const next = new Set(prev);
      if (next.has(ch)) {
        if (next.size > 1) next.delete(ch);
      } else next.add(ch);
      return next;
    });
  };

  const handleTypeChange = (t: string) => {
    setAlertType(t);
    if (language === "tamil" && TAMIL_TEMPLATES[t]) {
      setTamilMessage(TAMIL_TEMPLATES[t]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertType || !location || !message) {
      toast.error("Please fill required fields");
      return;
    }
    const ch = Array.from(channels)[0];
    try {
      await createAlert.mutateAsync({
        alertType,
        location,
        message,
        language,
        channel: ch,
      });
      setSuccess(true);
      toast.success("Alert sent successfully! / எச்சரிக்கை அனுப்பப்பட்டது!");
      setTimeout(() => {
        setSuccess(false);
        setAlertType("");
        setLocation("");
        setMessage("");
        setTamilMessage("");
      }, 3000);
    } catch {
      toast.error("Failed to send alert");
    }
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">
          Send Emergency Alert
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          எச்சரிக்கை அனுப்பு — Multi-channel alert dispatch
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border rounded-2xl shadow-card p-6 space-y-6"
      >
        {success ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center py-10 gap-4"
            data-ocid="alert.success_state"
          >
            <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <CheckCircle2 size={32} className="text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">
              Alert Dispatched!
            </h3>
            <p className="text-muted-foreground text-sm">
              எச்சரிக்கை அனுப்பப்பட்டது!
            </p>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Emergency Type *</Label>
                <Select value={alertType} onValueChange={handleTypeChange}>
                  <SelectTrigger data-ocid="alert.type_select">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {EMERGENCY_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Location *</Label>
                <Input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="District / Village / Area"
                  data-ocid="alert.location_input"
                />
              </div>
            </div>

            {/* Language toggle */}
            <div className="space-y-2">
              <Label>Language / மொழி</Label>
              <div className="flex gap-2" data-ocid="alert.language_toggle">
                {(["english", "tamil"] as Language[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguage(lang)}
                    className={cn(
                      "px-4 py-2 rounded-lg text-sm font-medium border transition-all",
                      language === lang
                        ? "bg-secondary text-secondary-foreground border-secondary"
                        : "bg-background text-foreground border-border hover:border-secondary/50",
                    )}
                  >
                    {lang === "english" ? "English" : "தமிழ்"}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Alert Message * {language === "tamil" && "/ செய்தி"}</Label>
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  language === "tamil"
                    ? "அவசர செய்தி உள்ளிடுக..."
                    : "Enter your alert message..."
                }
                data-ocid="alert.message_textarea"
                rows={4}
              />
            </div>

            {language === "tamil" && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="space-y-2"
              >
                <Label>தமிழ் செய்தி (Tamil Message)</Label>
                <Textarea
                  value={tamilMessage}
                  onChange={(e) => setTamilMessage(e.target.value)}
                  placeholder="தமிழில் செய்தி..."
                  rows={3}
                />
              </motion.div>
            )}

            {/* Channel selection */}
            <div className="space-y-3">
              <Label>Notification Channel / அறிவிப்பு சனல்</Label>
              <div className="grid grid-cols-3 gap-3">
                {CHANNELS.map((ch) => {
                  const Icon = ch.icon;
                  const active = channels.has(ch.id);
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      data-ocid={`alert.${ch.id}_toggle`}
                      onClick={() => toggleChannel(ch.id)}
                      className={cn(
                        "flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all text-center",
                        active
                          ? "border-primary bg-primary/5 text-primary"
                          : "border-border bg-background text-muted-foreground hover:border-primary/50",
                      )}
                    >
                      <Icon size={20} />
                      <div>
                        <div className="text-xs font-semibold">{ch.label}</div>
                        <div className="text-xs opacity-70">{ch.tamil}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Radius */}
            <div className="space-y-3">
              <Label>
                Affected Area Radius:{" "}
                <span className="text-primary font-semibold">
                  {radius[0]} km
                </span>
              </Label>
              <Slider
                value={radius}
                onValueChange={setRadius}
                min={1}
                max={100}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>1 km</span>
                <span>50 km</span>
                <span>100 km</span>
              </div>
            </div>

            <Button
              type="submit"
              disabled={createAlert.isPending}
              data-ocid="alert.submit_button"
              className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold gap-2"
            >
              {createAlert.isPending ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Sending...
                </>
              ) : (
                <>
                  <Send size={16} /> Send Alert / எச்சரிக்கை அனுப்பு
                </>
              )}
            </Button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
