# Rural Emergency Response & Alert System

## Current State
New project — no existing code.

## Requested Changes (Diff)

### Add
- Login page with split layout (illustration left, form right), role-based auth (Admin, Authority Officer, Volunteer)
- Admin Dashboard with sidebar navigation, top navbar, stat cards
- Emergency Reports page with table (type, location, description, status, time, actions)
- Alert Management page (send SMS/voice/push, Tamil/English language select)
- Map Monitoring page with Leaflet map and color-coded markers (red=emergency, blue=volunteer, green=shelter)
- Volunteer Management page with list/table and assign capability
- Dark mode toggle
- Tamil language label support
- Notification system UI
- Emergency severity indicators
- Role-based routing: Admin → Admin Dashboard, Volunteer → Volunteer Dashboard

### Modify
- N/A

### Remove
- N/A

## Implementation Plan
1. Backend: Auth endpoints (login, role), emergencies CRUD, volunteers CRUD, alerts
2. Frontend: Login page, sidebar layout shell, 6 dashboard pages, dark mode context, Tamil label toggle
