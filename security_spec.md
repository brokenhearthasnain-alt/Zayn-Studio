# Security Specification: Ali's Hair Saloon Firestore Rules

## 1. Data Invariants
1. **PII Isolation**: Customer names, phone numbers, and booking notes reside strictly in `/appointments/{appointmentId}`. Unauthenticated users and non-admin signed-in users can NEVER read (`get` or `list`), update, or delete `/appointments`.
2. **Atomic Double-Booking Prevention**: Every appointment creation must atomically reserve its corresponding PII-free `/slots/{slotId}` document (`existsAfter`) in the same Firestore batch. Duplicate reservations fail because `/slots/{slotId}` denies updates by non-admins.
3. **Server Timestamp Enforcement**: `createdAt` on `/slots` and `/appointments` and `updatedAt` on `/appointments` must strictly equal `request.time`.
4. **Verified Admin RBAC**: Only verified Google-authenticated admins (`request.auth.token.email_verified == true` and owner email or `/admins/{uid}` record) may manage services, barbers, hairstyles, gallery items, business settings, or appointments.
5. **Initial State Integrity**: Customer-created appointments must start with `status == 'Pending'` and cannot self-approve (`Confirmed` / `Completed`).

## 2. Dirty Dozen Attack Payloads (All Must Yield PERMISSION_DENIED)
1. **Shadow Field Injection on Appointment**: Creating `/appointments/a1` with extra key `isVip: true` -> blocked by `hasOnly`.
2. **Self-Approved Appointment**: Creating `/appointments/a2` with `status: 'Confirmed'` -> blocked by `status == 'Pending'`.
3. **Forged Timestamp on Appointment**: Creating `/appointments/a3` with `createdAt` in the past -> blocked by `createdAt == request.time`.
4. **Orphaned Appointment Without Slot**: Creating `/appointments/a4` without creating `/slots/{slotId}` in the same batch -> blocked by `existsAfter`.
5. **Oversized ID Poisoning**: Creating `/slots/<200-char-id>` -> blocked by `isValidId`.
6. **PII Scraping List Query**: Unauthenticated or non-admin `list` on `/appointments` -> blocked by `isAdmin()`.
7. **PII Single Doc Read**: Non-admin `get` on `/appointments/a1` -> blocked by `isAdmin()`.
8. **Unverified Admin Email Spoof**: User with `email_verified: false` writing `/services/s1` -> blocked by `email_verified == true`.
9. **Unauthorized Price Tampering**: Non-admin updating `/services/regular-haircut` price to `1` -> blocked by `isAdmin()`.
10. **Settings Overwrite by Guest**: Non-admin writing `/settings/business` -> blocked by `isAdmin()`.
11. **Unbounded Array Injection**: Admin or attacker writing `serviceIds` with 15 entries on appointment -> blocked by `size() <= 10`.
12. **Client-Side Slot Stealing**: Non-admin attempting `update` or `delete` on `/slots/{slotId}` -> blocked by `allow update, delete: if isAdmin()`.
