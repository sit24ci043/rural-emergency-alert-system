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
import { Loader2, Plus, UserCheck, Users } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Volunteer, VolunteerStatus } from "../backend.d";
import { VolunteerStatusBadge } from "../components/VolunteerStatusBadge";
import {
  useAssignVolunteer,
  useEmergencies,
  useRegisterVolunteer,
  useUpdateVolunteerStatus,
  useVolunteers,
} from "../hooks/useQueries";

const MOCK_VOLUNTEERS: Volunteer[] = [
  {
    id: 1n,
    phone: "+91 98765 43210",
    location: "Chennai, Zone A",
    status: "available" as any,
    userPrincipal: "" as any,
  },
  {
    id: 2n,
    phone: "+91 87654 32109",
    location: "Coimbatore",
    status: "busy" as any,
    userPrincipal: "" as any,
    assignedEmergency: 2n,
  },
  {
    id: 3n,
    phone: "+91 76543 21098",
    location: "Madurai",
    status: "available" as any,
    userPrincipal: "" as any,
  },
  {
    id: 4n,
    phone: "+91 65432 10987",
    location: "Trichy",
    status: "unavailable" as any,
    userPrincipal: "" as any,
  },
  {
    id: 5n,
    phone: "+91 54321 09876",
    location: "Salem",
    status: "available" as any,
    userPrincipal: "" as any,
  },
];

export function Volunteers() {
  const { data: volunteers, isLoading } = useVolunteers();
  const { data: emergencies } = useEmergencies();
  const updateStatus = useUpdateVolunteerStatus();
  const assignVolunteer = useAssignVolunteer();
  const registerVolunteer = useRegisterVolunteer();

  const [showNew, setShowNew] = useState(false);
  const [newPhone, setNewPhone] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [assignDialog, setAssignDialog] = useState<bigint | null>(null);
  const [assignEmId, setAssignEmId] = useState("");

  const display =
    volunteers && volunteers.length > 0 ? volunteers : MOCK_VOLUNTEERS;

  const available = display.filter((v) => v.status === "available").length;
  const busy = display.filter((v) => v.status === "busy").length;
  const unavailable = display.filter((v) => v.status === "unavailable").length;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhone || !newLocation) {
      toast.error("Fill in required fields");
      return;
    }
    try {
      await registerVolunteer.mutateAsync({
        phone: newPhone,
        location: newLocation,
      });
      toast.success("Volunteer registered!");
      setShowNew(false);
      setNewPhone("");
      setNewLocation("");
    } catch {
      toast.error("Registration failed");
    }
  };

  const handleAssign = async () => {
    if (!assignDialog || !assignEmId) return;
    try {
      await assignVolunteer.mutateAsync({
        volunteerId: assignDialog,
        emergencyId: BigInt(assignEmId),
      });
      toast.success("Volunteer assigned!");
      setAssignDialog(null);
      setAssignEmId("");
    } catch {
      toast.error("Assignment failed");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Volunteers
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            தன்னார்வலர்கள் — {display.length} registered
          </p>
        </div>
        <Button
          onClick={() => setShowNew(true)}
          data-ocid="volunteers.new_button"
          className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
        >
          <Plus size={16} /> Register Volunteer
        </Button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          {
            label: "Available",
            value: available,
            color: "text-green-600",
            bg: "bg-green-50 dark:bg-green-900/10",
          },
          {
            label: "Busy",
            value: busy,
            color: "text-orange-600",
            bg: "bg-orange-50 dark:bg-orange-900/10",
          },
          {
            label: "Unavailable",
            value: unavailable,
            color: "text-gray-600",
            bg: "bg-gray-50 dark:bg-gray-800",
          },
        ].map((s) => (
          <div
            key={s.label}
            className={`${s.bg} rounded-xl p-4 text-center border border-border`}
          >
            <p className={`text-2xl font-display font-bold ${s.color}`}>
              {s.value}
            </p>
            <p className="text-sm text-muted-foreground mt-0.5">{s.label}</p>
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
        ) : display.length === 0 ? (
          <div className="text-center py-16">
            <Users size={40} className="text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No volunteers registered</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead>#</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Assigned</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {display.map((vol, idx) => (
                <motion.tr
                  key={String(vol.id)}
                  data-ocid={`volunteers.row.${idx + 1}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: idx * 0.04 }}
                  className="border-b border-border hover:bg-muted/30 transition-colors"
                >
                  <TableCell className="py-3 text-muted-foreground font-mono text-sm">
                    {idx + 1}
                  </TableCell>
                  <TableCell className="py-3 font-medium">
                    {vol.phone}
                  </TableCell>
                  <TableCell className="py-3 text-muted-foreground text-sm">
                    {vol.location}
                  </TableCell>
                  <TableCell className="py-3">
                    <VolunteerStatusBadge status={vol.status} />
                  </TableCell>
                  <TableCell className="py-3 text-sm text-muted-foreground">
                    {vol.assignedEmergency
                      ? `Emergency #${String(vol.assignedEmergency)}`
                      : "—"}
                  </TableCell>
                  <TableCell className="py-3">
                    <div className="flex gap-1.5">
                      <Select
                        value={vol.status}
                        onValueChange={async (v) => {
                          try {
                            await updateStatus.mutateAsync({
                              id: vol.id,
                              status: v as VolunteerStatus,
                            });
                            toast.success("Status updated");
                          } catch {
                            toast.error("Update failed");
                          }
                        }}
                      >
                        <SelectTrigger className="h-7 w-28 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="available">Available</SelectItem>
                          <SelectItem value="busy">Busy</SelectItem>
                          <SelectItem value="unavailable">
                            Unavailable
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs gap-1"
                        onClick={() => setAssignDialog(vol.id)}
                      >
                        <UserCheck size={12} /> Assign
                      </Button>
                    </div>
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Register Dialog */}
      <Dialog open={showNew} onOpenChange={setShowNew}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Register New Volunteer</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <Label>Phone Number *</Label>
              <Input
                className="mt-1"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="+91 98765 43210"
              />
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
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowNew(false)}
                data-ocid="volunteers.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={registerVolunteer.isPending}
                data-ocid="volunteers.submit_button"
                className="bg-primary text-primary-foreground"
              >
                {registerVolunteer.isPending ? (
                  <Loader2 size={14} className="animate-spin mr-2" />
                ) : null}
                Register
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Assign Dialog */}
      <Dialog
        open={!!assignDialog}
        onOpenChange={(o) => {
          if (!o) setAssignDialog(null);
        }}
      >
        <DialogContent
          data-ocid="volunteers.assign_dialog"
          className="sm:max-w-sm"
        >
          <DialogHeader>
            <DialogTitle>Assign to Emergency</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Label>Select Emergency</Label>
            <Select value={assignEmId} onValueChange={setAssignEmId}>
              <SelectTrigger>
                <SelectValue placeholder="Choose emergency" />
              </SelectTrigger>
              <SelectContent>
                {(emergencies ?? []).map((em) => (
                  <SelectItem key={String(em.id)} value={String(em.id)}>
                    #{String(em.id)} — {em.emergencyType} ({em.location})
                  </SelectItem>
                ))}
                <SelectItem value="1">
                  Emergency #1 — Flood (Thanjavur)
                </SelectItem>
                <SelectItem value="2">
                  Emergency #2 — Cyclone (Nagapattinam)
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setAssignDialog(null)}
              data-ocid="volunteers.assign_cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAssign}
              disabled={assignVolunteer.isPending}
              data-ocid="volunteers.assign_confirm_button"
              className="bg-primary text-primary-foreground"
            >
              {assignVolunteer.isPending ? (
                <Loader2 size={14} className="animate-spin mr-2" />
              ) : null}
              Assign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
