import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface SmsLog {
    id: bigint;
    status: string;
    recipient: string;
    message: string;
    timestamp: bigint;
}
export interface Stats {
    available_volunteers: bigint;
    active_emergencies: bigint;
    resolved_emergencies: bigint;
    total_emergencies: bigint;
}
export interface Emergency {
    id: bigint;
    status: EmergencyStatus;
    createdBy: Principal;
    description: string;
    timestamp: bigint;
    severity: Severity;
    emergencyType: string;
    location: string;
}
export type Password = string;
export type Token = string;
export interface Volunteer {
    id: bigint;
    status: VolunteerStatus;
    userPrincipal: Principal;
    phone: string;
    location: string;
    assignedEmergency?: bigint;
}
export interface Alert {
    id: bigint;
    alertType: string;
    createdBy: Principal;
    language: Language;
    message: string;
    timestamp: bigint;
    channel: AlertChannel;
    location: string;
}
export type Email = string;
export interface UserProfile {
    appRole: string;
    name: string;
    email: string;
    phone: string;
    location: string;
}
export enum AlertChannel {
    sms = "sms",
    voice = "voice",
    push = "push"
}
export enum EmergencyStatus {
    resolved = "resolved",
    active = "active"
}
export enum Language {
    tamil = "tamil",
    english = "english"
}
export enum Severity {
    low = "low",
    high = "high",
    critical = "critical",
    medium = "medium"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum VolunteerStatus {
    busy = "busy",
    available = "available",
    unavailable = "unavailable"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    assignVolunteerToEmergency(volunteerId: bigint, emergencyId: bigint): Promise<void>;
    createAlert(alertType: string, location: string, message: string, language: Language, channel: AlertChannel): Promise<bigint>;
    createEmergency(emergencyType: string, location: string, description: string, severity: Severity): Promise<bigint>;
    createSmsLog(recipient: string, message: string, status: string): Promise<bigint>;
    getAlert(id: bigint): Promise<Alert | null>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDashboardStats(): Promise<Stats>;
    getEmergency(id: bigint): Promise<Emergency | null>;
    getSmsLog(id: bigint): Promise<SmsLog | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getVolunteer(id: bigint): Promise<Volunteer | null>;
    isCallerAdmin(): Promise<boolean>;
    listAlerts(): Promise<Array<Alert>>;
    listEmergencies(): Promise<Array<Emergency>>;
    listSmsLogs(): Promise<Array<SmsLog>>;
    listVolunteers(): Promise<Array<Volunteer>>;
    login(email: Email, password: Password): Promise<Token>;
    registerVolunteer(phone: string, location: string): Promise<bigint>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateEmergencyStatus(id: bigint, status: EmergencyStatus): Promise<void>;
    updateVolunteerStatus(id: bigint, status: VolunteerStatus): Promise<void>;
}
