import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  AlertChannel,
  EmergencyStatus,
  Language,
  Severity,
  VolunteerStatus,
} from "../backend.d";
import { useActor } from "./useActor";

export function useStats() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["stats"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getDashboardStats();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30000,
  });
}

export function useEmergencies() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["emergencies"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listEmergencies();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 15000,
  });
}

export function useVolunteers() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["volunteers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listVolunteers();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 20000,
  });
}

export function useAlerts() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["alerts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listAlerts();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 20000,
  });
}

export function useSmsLogs() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["smsLogs"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listSmsLogs();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30000,
  });
}

export function useUserProfile() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["userProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateEmergency() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: {
      emergencyType: string;
      location: string;
      description: string;
      severity: Severity;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createEmergency(
        args.emergencyType,
        args.location,
        args.description,
        args.severity,
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["emergencies"] }),
  });
}

export function useUpdateEmergencyStatus() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: { id: bigint; status: EmergencyStatus }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateEmergencyStatus(args.id, args.status);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["emergencies"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}

export function useCreateAlert() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: {
      alertType: string;
      location: string;
      message: string;
      language: Language;
      channel: AlertChannel;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createAlert(
        args.alertType,
        args.location,
        args.message,
        args.language,
        args.channel,
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["alerts"] }),
  });
}

export function useUpdateVolunteerStatus() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: { id: bigint; status: VolunteerStatus }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateVolunteerStatus(args.id, args.status);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["volunteers"] }),
  });
}

export function useAssignVolunteer() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: { volunteerId: bigint; emergencyId: bigint }) => {
      if (!actor) throw new Error("Not connected");
      return actor.assignVolunteerToEmergency(
        args.volunteerId,
        args.emergencyId,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["volunteers"] });
      qc.invalidateQueries({ queryKey: ["emergencies"] });
    },
  });
}

export function useSaveProfile() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (profile: {
      name: string;
      email: string;
      phone: string;
      location: string;
      appRole: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["userProfile"] }),
  });
}

export function useRegisterVolunteer() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: { phone: string; location: string }) => {
      if (!actor) throw new Error("Not connected");
      return actor.registerVolunteer(args.phone, args.location);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["volunteers"] }),
  });
}

export function useLogin() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async (args: { email: string; password: string }) => {
      if (!actor) throw new Error("Not connected");
      const token = await actor.login(args.email, args.password);
      const role = await actor.getCallerUserRole();
      const profile = await actor.getCallerUserProfile();
      return { token, role, profile };
    },
  });
}
