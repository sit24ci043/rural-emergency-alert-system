import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatTimestamp } from "@/lib/utils";
import { AlertTriangle, CheckCircle2, Flame, Users } from "lucide-react";
import { motion } from "motion/react";
import type { Alert, Emergency } from "../backend.d";
import { SeverityBadge } from "../components/SeverityBadge";
import { StatusBadge } from "../components/StatusBadge";
import { useAlerts, useEmergencies, useStats } from "../hooks/useQueries";

const MOCK_EMERGENCIES: Emergency[] = [
  {
    id: 1n,
    emergencyType: "Flood",
    location: "Thanjavur District",
    description: "River overflow affecting 3 villages",
    status: "active" as any,
    severity: "high" as any,
    timestamp: BigInt(Date.now() - 3600000) * 1_000_000n,
    createdBy: "" as any,
  },
  {
    id: 2n,
    emergencyType: "Cyclone",
    location: "Nagapattinam Coast",
    description: "Category 2 cyclone landfall expected",
    status: "active" as any,
    severity: "critical" as any,
    timestamp: BigInt(Date.now() - 7200000) * 1_000_000n,
    createdBy: "" as any,
  },
  {
    id: 3n,
    emergencyType: "Medical",
    location: "Tiruvannamalai",
    description: "Mass casualty incident at highway",
    status: "resolved" as any,
    severity: "medium" as any,
    timestamp: BigInt(Date.now() - 86400000) * 1_000_000n,
    createdBy: "" as any,
  },
  {
    id: 4n,
    emergencyType: "Fire",
    location: "Madurai East Zone",
    description: "Industrial fire spreading to residential area",
    status: "active" as any,
    severity: "high" as any,
    timestamp: BigInt(Date.now() - 1800000) * 1_000_000n,
    createdBy: "" as any,
  },
  {
    id: 5n,
    emergencyType: "Earthquake",
    location: "Coimbatore",
    description: "4.2 magnitude tremors reported",
    status: "resolved" as any,
    severity: "low" as any,
    timestamp: BigInt(Date.now() - 172800000) * 1_000_000n,
    createdBy: "" as any,
  },
];

const MOCK_ALERTS: Alert[] = [
  {
    id: 1n,
    alertType: "Flood Warning",
    location: "Thanjavur",
    message: "Evacuate low-lying areas immediately",
    language: "english" as any,
    channel: "sms" as any,
    timestamp: BigInt(Date.now() - 1800000) * 1_000_000n,
    createdBy: "" as any,
  },
  {
    id: 2n,
    alertType: "Cyclone Alert",
    location: "Nagapattinam",
    message: "சúdúdúdúdúdúdúdúd வேகúdúd údவிúdúdúdúdúdúdúd",
    language: "tamil" as any,
    channel: "voice" as any,
    timestamp: BigInt(Date.now() - 3600000) * 1_000_000n,
    createdBy: "" as any,
  },
  {
    id: 3n,
    alertType: "Medical",
    location: "Trichy",
    message: "Blood donation camp required",
    language: "english" as any,
    channel: "push" as any,
    timestamp: BigInt(Date.now() - 7200000) * 1_000_000n,
    createdBy: "" as any,
  },
];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
};
const itemAnim = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  colorClass,
  bgClass,
  ocid,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  sub?: string;
  colorClass: string;
  bgClass: string;
  ocid: string;
}) {
  return (
    <motion.div variants={itemAnim}>
      <Card
        data-ocid={ocid}
        className="border-border bg-card shadow-card hover:shadow-elevated transition-shadow"
      >
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">
                {label}
              </p>
              <p className={`text-3xl font-display font-bold ${colorClass}`}>
                {value}
              </p>
              {sub && (
                <p className="text-xs text-muted-foreground mt-1">{sub}</p>
              )}
            </div>
            <div
              className={`w-12 h-12 rounded-xl ${bgClass} flex items-center justify-center flex-shrink-0`}
            >
              <Icon size={22} className={colorClass} />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useStats();
  const { data: emergencies, isLoading: emLoading } = useEmergencies();
  const { data: alerts, isLoading: alertLoading } = useAlerts();

  const displayEmergencies = (
    emergencies && emergencies.length > 0 ? emergencies : MOCK_EMERGENCIES
  ).slice(0, 5);
  const displayAlerts = (
    alerts && alerts.length > 0 ? alerts : MOCK_ALERTS
  ).slice(0, 5);

  const total = stats ? Number(stats.total_emergencies) : 12;
  const active = stats ? Number(stats.active_emergencies) : 4;
  const resolved = stats ? Number(stats.resolved_emergencies) : 8;
  const volunteers = stats ? Number(stats.available_volunteers) : 23;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">
          Dashboard
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          இல்லம் — Emergency Operations Overview
        </p>
      </div>

      {/* Stat cards */}
      {statsLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="border-border bg-card shadow-card">
              <CardContent className="p-6">
                <Skeleton className="h-4 w-24 mb-3" />
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <StatCard
            icon={AlertTriangle}
            label="Total Emergencies"
            value={total}
            sub="All time"
            colorClass="text-primary"
            bgClass="bg-primary/10"
            ocid="dashboard.total_card"
          />
          <StatCard
            icon={Flame}
            label="Active Emergencies"
            value={active}
            sub="Requires attention"
            colorClass="text-orange-600"
            bgClass="bg-orange-100 dark:bg-orange-900/20"
            ocid="dashboard.active_card"
          />
          <StatCard
            icon={CheckCircle2}
            label="Resolved"
            value={resolved}
            sub="Successfully closed"
            colorClass="text-green-600"
            bgClass="bg-green-100 dark:bg-green-900/20"
            ocid="dashboard.resolved_card"
          />
          <StatCard
            icon={Users}
            label="Available Volunteers"
            value={volunteers}
            sub="Ready to deploy"
            colorClass="text-blue-600"
            bgClass="bg-blue-100 dark:bg-blue-900/20"
            ocid="dashboard.volunteers_card"
          />
        </motion.div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Emergencies */}
        <Card className="border-border bg-card shadow-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <AlertTriangle size={16} className="text-primary" />
              Recent Emergencies
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {emLoading ? (
              <div className="p-4 space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-8" />
                ))}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">Type</TableHead>
                    <TableHead className="text-xs">Location</TableHead>
                    <TableHead className="text-xs">Severity</TableHead>
                    <TableHead className="text-xs">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {displayEmergencies.map((em) => (
                    <TableRow key={String(em.id)} className="text-sm">
                      <TableCell className="font-medium py-2">
                        {em.emergencyType}
                      </TableCell>
                      <TableCell className="text-muted-foreground py-2 max-w-[120px] truncate">
                        {em.location}
                      </TableCell>
                      <TableCell className="py-2">
                        <SeverityBadge severity={em.severity} />
                      </TableCell>
                      <TableCell className="py-2">
                        <StatusBadge status={em.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Recent Alerts */}
        <Card className="border-border bg-card shadow-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Flame size={16} className="text-orange-500" />
              Recent Alerts Sent
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {alertLoading ? (
              <div className="p-4 space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-8" />
                ))}
              </div>
            ) : (
              <div className="divide-y divide-border">
                {displayAlerts.map((al) => (
                  <div
                    key={String(al.id)}
                    className="px-4 py-3 flex items-start gap-3"
                  >
                    <div className="w-8 h-8 rounded-lg bg-orange-100 dark:bg-orange-900/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Flame size={14} className="text-orange-500" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {al.alertType} — {al.location}
                      </p>
                      <p className="text-xs text-muted-foreground truncate mt-0.5">
                        {al.message}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatTimestamp(al.timestamp)}
                      </p>
                    </div>
                    <span className="text-xs px-1.5 py-0.5 rounded bg-muted text-muted-foreground flex-shrink-0 uppercase">
                      {al.channel}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
