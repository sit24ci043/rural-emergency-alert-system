import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin } from "lucide-react";
import { useState } from "react";
import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import type { Emergency, Volunteer } from "../backend.d";
import { useEmergencies, useVolunteers } from "../hooks/useQueries";

// Fix default marker icon
(L.Icon.Default.prototype as any)._getIconUrl = undefined;
L.Icon.Default.mergeOptions({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const SHELTERS = [
  {
    id: 1,
    name: "Chennai Central Shelter",
    lat: 13.0827,
    lng: 80.2707,
    capacity: 500,
  },
  {
    id: 2,
    name: "Coimbatore Relief Camp",
    lat: 11.0168,
    lng: 76.9558,
    capacity: 300,
  },
  {
    id: 3,
    name: "Madurai Safe House",
    lat: 9.9252,
    lng: 78.1198,
    capacity: 250,
  },
  {
    id: 4,
    name: "Trichy Emergency Shelter",
    lat: 10.7905,
    lng: 78.7047,
    capacity: 400,
  },
  {
    id: 5,
    name: "Salem Evacuation Center",
    lat: 11.6643,
    lng: 78.146,
    capacity: 200,
  },
];

const MOCK_EMERGENCIES: (Emergency & { lat: number; lng: number })[] = [
  {
    id: 1n,
    emergencyType: "Flood",
    location: "Thanjavur",
    description: "River overflow",
    status: "active" as any,
    severity: "high" as any,
    timestamp: BigInt(Date.now()) * 1_000_000n,
    createdBy: "" as any,
    lat: 10.787,
    lng: 79.1378,
  },
  {
    id: 2n,
    emergencyType: "Cyclone",
    location: "Nagapattinam",
    description: "Cyclone warning",
    status: "active" as any,
    severity: "critical" as any,
    timestamp: BigInt(Date.now()) * 1_000_000n,
    createdBy: "" as any,
    lat: 10.7672,
    lng: 79.8444,
  },
  {
    id: 3n,
    emergencyType: "Fire",
    location: "Madurai",
    description: "Industrial fire",
    status: "active" as any,
    severity: "high" as any,
    timestamp: BigInt(Date.now()) * 1_000_000n,
    createdBy: "" as any,
    lat: 9.9252,
    lng: 78.1198,
  },
];

const MOCK_VOLUNTEERS: (Volunteer & { lat: number; lng: number })[] = [
  {
    id: 1n,
    phone: "+91 98765 43210",
    location: "Chennai",
    status: "available" as any,
    userPrincipal: "" as any,
    lat: 13.0827,
    lng: 80.2707,
  },
  {
    id: 2n,
    phone: "+91 87654 32109",
    location: "Coimbatore",
    status: "busy" as any,
    userPrincipal: "" as any,
    lat: 11.0168,
    lng: 76.9558,
  },
  {
    id: 3n,
    phone: "+91 76543 21098",
    location: "Salem",
    status: "available" as any,
    userPrincipal: "" as any,
    lat: 11.6643,
    lng: 78.146,
  },
];

export function MapMonitoring() {
  const { data: emergencies } = useEmergencies();
  const { data: volunteers } = useVolunteers();
  const [showEmergencies, setShowEmergencies] = useState(true);
  const [showVolunteers, setShowVolunteers] = useState(true);
  const [showShelters, setShowShelters] = useState(true);

  const displayEmergencies =
    emergencies && emergencies.length > 0
      ? MOCK_EMERGENCIES // use mock with coordinates
      : MOCK_EMERGENCIES;

  const displayVolunteers =
    volunteers && volunteers.length > 0 ? MOCK_VOLUNTEERS : MOCK_VOLUNTEERS;

  return (
    <div className="space-y-4 h-full">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Map Monitoring
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            வரைபட கண்காணிப்பு — Tamil Nadu Live View
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button
            size="sm"
            variant={showEmergencies ? "default" : "outline"}
            onClick={() => setShowEmergencies(!showEmergencies)}
            className={
              showEmergencies ? "bg-red-600 hover:bg-red-700 text-white" : ""
            }
          >
            ● Emergencies
          </Button>
          <Button
            size="sm"
            variant={showVolunteers ? "default" : "outline"}
            onClick={() => setShowVolunteers(!showVolunteers)}
            className={
              showVolunteers ? "bg-blue-600 hover:bg-blue-700 text-white" : ""
            }
          >
            ● Volunteers
          </Button>
          <Button
            size="sm"
            variant={showShelters ? "default" : "outline"}
            onClick={() => setShowShelters(!showShelters)}
            className={
              showShelters ? "bg-green-600 hover:bg-green-700 text-white" : ""
            }
          >
            ● Shelters
          </Button>
        </div>
      </div>

      <div
        className="relative rounded-2xl overflow-hidden border border-border shadow-elevated"
        style={{ height: "calc(100vh - 260px)", minHeight: "400px" }}
      >
        <div data-ocid="map.canvas_target" className="w-full h-full">
          <MapContainer
            center={[11.1271, 78.6569]}
            zoom={7}
            style={{ width: "100%", height: "100%" }}
            scrollWheelZoom={true}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* Emergency markers - Red */}
            {showEmergencies &&
              displayEmergencies.map((em) => (
                <CircleMarker
                  key={String(em.id)}
                  center={[em.lat, em.lng]}
                  radius={
                    em.severity === "critical"
                      ? 14
                      : em.severity === "high"
                        ? 11
                        : 8
                  }
                  pathOptions={{
                    color: "#dc2626",
                    fillColor: "#dc2626",
                    fillOpacity: 0.7,
                    weight: 2,
                  }}
                >
                  <Popup>
                    <div className="text-sm">
                      <strong className="text-red-600">
                        🚨 {em.emergencyType}
                      </strong>
                      <br />
                      <span>{em.location}</span>
                      <br />
                      <span className="text-gray-500">{em.description}</span>
                      <br />
                      <Badge variant="destructive" className="mt-1 text-xs">
                        {em.severity.toUpperCase()}
                      </Badge>
                    </div>
                  </Popup>
                </CircleMarker>
              ))}

            {/* Volunteer markers - Blue */}
            {showVolunteers &&
              displayVolunteers.map((vol) => (
                <CircleMarker
                  key={String(vol.id)}
                  center={[vol.lat, vol.lng]}
                  radius={8}
                  pathOptions={{
                    color: "#2563eb",
                    fillColor: "#2563eb",
                    fillOpacity: 0.7,
                    weight: 2,
                  }}
                >
                  <Popup>
                    <div className="text-sm">
                      <strong className="text-blue-600">👤 Volunteer</strong>
                      <br />
                      <span>{vol.location}</span>
                      <br />
                      <span className="text-gray-500">{vol.phone}</span>
                      <br />
                      <span
                        className={`text-xs font-semibold ${vol.status === "available" ? "text-green-600" : "text-orange-600"}`}
                      >
                        {vol.status.toUpperCase()}
                      </span>
                    </div>
                  </Popup>
                </CircleMarker>
              ))}

            {/* Shelter markers - Green */}
            {showShelters &&
              SHELTERS.map((shelter) => (
                <CircleMarker
                  key={shelter.id}
                  center={[shelter.lat, shelter.lng]}
                  radius={9}
                  pathOptions={{
                    color: "#16a34a",
                    fillColor: "#16a34a",
                    fillOpacity: 0.7,
                    weight: 2,
                  }}
                >
                  <Popup>
                    <div className="text-sm">
                      <strong className="text-green-600">
                        🛖 {shelter.name}
                      </strong>
                      <br />
                      <span className="text-gray-500">
                        Capacity: {shelter.capacity} persons
                      </span>
                    </div>
                  </Popup>
                </CircleMarker>
              ))}
          </MapContainer>
        </div>

        {/* Legend */}
        <div className="absolute top-3 right-3 z-[1000] bg-card/95 backdrop-blur border border-border rounded-xl p-3 shadow-elevated">
          <p className="text-xs font-semibold text-foreground mb-2 flex items-center gap-1.5">
            <MapPin size={12} /> Legend
          </p>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-foreground">
              <span className="w-3 h-3 rounded-full bg-red-600 flex-shrink-0" />{" "}
              Emergencies ({displayEmergencies.length})
            </div>
            <div className="flex items-center gap-2 text-xs text-foreground">
              <span className="w-3 h-3 rounded-full bg-blue-600 flex-shrink-0" />{" "}
              Volunteers ({displayVolunteers.length})
            </div>
            <div className="flex items-center gap-2 text-xs text-foreground">
              <span className="w-3 h-3 rounded-full bg-green-600 flex-shrink-0" />{" "}
              Shelters ({SHELTERS.length})
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
