import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { formatTimestamp } from "@/lib/utils";
import { AlertTriangle, Loader2, Plus } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Emergency, Severity } from "../backend.d";
import { SeverityBadge } from "../components/SeverityBadge";
import { StatusBadge } from "../components/StatusBadge";
import {
  useCreateEmergency,
  useEmergencies,
  useUpdateEmergencyStatus,
} from "../hooks/useQueries";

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
    description: "Industrial fire spreading to residential",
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

export function Emergencies() {
  const { data: emergencies, isLoading } = useEmergencies();
  const createEmergency = useCreateEmergency();
  const updateStatus = useUpdateEmergencyStatus();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [showNew, setShowNew] = useState(false);
  const [newType, setNewType] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newSeverity, setNewSeverity] = useState<Severity>(
    "medium" as Severity,
  );

  const display = (
    emergencies && emergencies.length > 0 ? emergencies : MOCK_EMERGENCIES
  ).filter((e) => {
    if (statusFilter !== "all" && e.status !== statusFilter) return false;
    if (severityFilter !== "all" && e.severity !== severityFilter) return false;
    const q = search.toLowerCase();
    return (
      !q ||
      e.emergencyType.toLowerCase().includes(q) ||
      e.location.toLowerCase().includes(q)
    );
  });

  const handleCreate = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!newType || !newLocation) {
      toast.error("Fill in required fields");
      return;
    }
    try {
      await createEmergency.mutateAsync({
        emergencyType: newType,
        location: newLocation,
        description: newDesc,
        severity: newSeverity,
      });
      toast.success("Emergency reported successfully");
      setShowNew(false);
      setNewType("");
      setNewLocation("");
      setNewDesc("");
    } catch {
      toast.error("Failed to create emergency");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Emergency Reports
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            அவசர தகவல் — {display.length} incidents
          </p>
        </div>
        <Button
          onClick={() => setShowNew(true)}
          data-ocid="emergencies.new_button"
          className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
        >
          <Plus size={16} /> New Report
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <Input
          placeholder="Search emergencies..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          data-ocid="emergencies.search_input"
          className="w-64"
        />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger data-ocid="emergencies.status_select" className="w-36">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
          </SelectContent>
        </Select>
        <Select value={severityFilter} onValueChange={setSeverityFilter}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Severity" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Severity</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-10" />
            ))}
          </div>
        ) : display.length === 0 ? (
          <div
            data-ocid="emergencies.empty_state"
            className="text-center py-16"
          >
            <AlertTriangle
              size={40}
              className="text-muted-foreground mx-auto mb-3"
            />
            <p className="text-muted-foreground">No emergencies found</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead>Type</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {display.map((em, idx) => (
                <motion.tr
                  key={String(em.id)}
                  data-ocid={`emergencies.row.${idx + 1}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: idx * 0.04 }}
                  className="border-b border-border hover:bg-muted/30 transition-colors"
                >
                  <TableCell className="font-medium py-3">
                    <span className="flex items-center gap-1.5">
                      <AlertTriangle
                        size={14}
                        className="text-primary flex-shrink-0"
                      />
                      {em.emergencyType}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm py-3">
                    {em.location}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground py-3 max-w-[180px]">
                    <span className="line-clamp-2">{em.description}</span>
                  </TableCell>
                  <TableCell className="py-3">
                    <SeverityBadge severity={em.severity} />
                  </TableCell>
                  <TableCell className="py-3">
                    <StatusBadge status={em.status} />
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground py-3">
                    {formatTimestamp(em.timestamp)}
                  </TableCell>
                  <TableCell className="py-3">
                    <div className="flex gap-1.5">
                      {em.status === "active" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs"
                          onClick={async () => {
                            try {
                              await updateStatus.mutateAsync({
                                id: em.id,
                                status: "resolved" as any,
                              });
                              toast.success("Marked as resolved");
                            } catch {
                              toast.error("Update failed");
                            }
                          }}
                        >
                          Resolve
                        </Button>
                      )}
                      <Button size="sm" variant="ghost" className="h-7 text-xs">
                        View
                      </Button>
                    </div>
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {/* New Emergency Dialog */}
      <Dialog open={showNew} onOpenChange={setShowNew}>
        <DialogContent data-ocid="emergencies.dialog" className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Report New Emergency</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <Label>Emergency Type *</Label>
              <Select value={newType} onValueChange={setNewType}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {[
                    "Flood",
                    "Fire",
                    "Cyclone",
                    "Earthquake",
                    "Medical",
                    "Landslide",
                    "Drought",
                  ].map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Location *</Label>
              <Input
                className="mt-1"
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                placeholder="District / Village"
              />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                className="mt-1"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                rows={3}
                placeholder="Describe the emergency..."
              />
            </div>
            <div>
              <Label>Severity</Label>
              <Select
                value={newSeverity}
                onValueChange={(v) => setNewSeverity(v as Severity)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowNew(false)}
                data-ocid="emergencies.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createEmergency.isPending}
                data-ocid="emergencies.submit_button"
                className="bg-primary text-primary-foreground"
              >
                {createEmergency.isPending ? (
                  <Loader2 size={14} className="animate-spin mr-2" />
                ) : null}
                Submit Report
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
