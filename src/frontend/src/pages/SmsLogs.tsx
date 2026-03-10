import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn, formatTimestamp } from "@/lib/utils";
import { MessageSquare } from "lucide-react";
import { motion } from "motion/react";
import type { SmsLog } from "../backend.d";
import { useSmsLogs } from "../hooks/useQueries";

const MOCK_LOGS: SmsLog[] = [
  {
    id: 1n,
    recipient: "+91 98765 43210",
    message:
      "FLOOD ALERT: Evacuate Thanjavur low areas. Move to shelter immediately.",
    status: "sent",
    timestamp: BigInt(Date.now() - 3600000) * 1_000_000n,
  },
  {
    id: 2n,
    recipient: "+91 87654 32109",
    message: "சுழல் எச்சரிக்கை: கடலோரப் பகுதி விலகுக்கவும்.",
    status: "sent",
    timestamp: BigInt(Date.now() - 7200000) * 1_000_000n,
  },
  {
    id: 3n,
    recipient: "+91 76543 21098",
    message: "MEDICAL EMERGENCY: Blood donors required at Trichy GH",
    status: "failed",
    timestamp: BigInt(Date.now() - 14400000) * 1_000_000n,
  },
  {
    id: 4n,
    recipient: "+91 65432 10987",
    message:
      "FIRE ALERT: Industrial area Madurai. Emergency response deployed.",
    status: "sent",
    timestamp: BigInt(Date.now() - 21600000) * 1_000_000n,
  },
  {
    id: 5n,
    recipient: "+91 54321 09876",
    message: "EARTHQUAKE: 4.2 magnitude recorded near Coimbatore. Stay safe.",
    status: "pending",
    timestamp: BigInt(Date.now() - 1800000) * 1_000_000n,
  },
];

function StatusChip({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold",
        status === "sent"
          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
          : status === "failed"
            ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
            : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
      )}
    >
      <span
        className={cn(
          "w-1.5 h-1.5 rounded-full",
          status === "sent"
            ? "bg-green-500"
            : status === "failed"
              ? "bg-red-500"
              : "bg-yellow-500 animate-pulse",
        )}
      />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

export function SmsLogs() {
  const { data: logs, isLoading } = useSmsLogs();
  const display = logs && logs.length > 0 ? logs : MOCK_LOGS;

  const sent = display.filter((l) => l.status === "sent").length;
  const failed = display.filter((l) => l.status === "failed").length;
  const pending = display.filter((l) => l.status === "pending").length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">
          SMS Logs
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          SMS பதிவுகள் — Message delivery records
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          {
            label: "Sent",
            value: sent,
            color: "text-green-600",
            bg: "bg-green-50 dark:bg-green-900/10",
          },
          {
            label: "Failed",
            value: failed,
            color: "text-red-600",
            bg: "bg-red-50 dark:bg-red-900/10",
          },
          {
            label: "Pending",
            value: pending,
            color: "text-yellow-600",
            bg: "bg-yellow-50 dark:bg-yellow-900/10",
          },
        ].map((s) => (
          <div
            key={s.label}
            className={`${s.bg} rounded-xl p-4 text-center border border-border`}
          >
            <p className={`text-2xl font-display font-bold ${s.color}`}>
              {s.value}
            </p>
            <p className="text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-10" />
            ))}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead className="w-12">#</TableHead>
                <TableHead>Recipient</TableHead>
                <TableHead>Message</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {display.map((log, idx) => (
                <motion.tr
                  key={String(log.id)}
                  data-ocid={`sms.row.${idx + 1}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: idx * 0.04 }}
                  className="border-b border-border hover:bg-muted/30 transition-colors"
                >
                  <TableCell className="py-3 font-mono text-xs text-muted-foreground">
                    {idx + 1}
                  </TableCell>
                  <TableCell className="py-3 font-medium text-sm">
                    {log.recipient}
                  </TableCell>
                  <TableCell className="py-3 text-sm text-muted-foreground max-w-[300px]">
                    <span className="line-clamp-2">{log.message}</span>
                  </TableCell>
                  <TableCell className="py-3">
                    <StatusChip status={log.status} />
                  </TableCell>
                  <TableCell className="py-3 text-xs text-muted-foreground">
                    {formatTimestamp(log.timestamp)}
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
