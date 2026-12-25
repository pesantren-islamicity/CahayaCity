# CahayaCity Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Identity Integrity**: Every document created under `/users/{uid}`, `/reports`, `/reports/{id}/comments`, `/notifications`, and `/auditLogs` must carry the caller's exact `request.auth.uid`.
2. **PII Isolation**: User email and phone reside strictly in `/users/{uid}` (owner or verified admin read only). Public `/reports` documents never contain email or phone fields.
3. **Zero Privilege Escalation**: Users registering in `/users/{uid}` cannot assign `role: "admin"` or `"petugas"`. Bootstrapped admin requires `request.auth.token.email_verified == true && request.auth.token.email == "pesantren.islamicity@gmail.com"`.
4. **Master Gate**: `/reports/{reportId}/comments/{commentId}` validates that the parent report document exists before accepting comments.
5. **Terminal State Locking**: Once a report reaches `status == "Selesai"`, non-admin clients cannot mutate or reopen it.
6. **Temporal Integrity**: `createdAt` on create and `updatedAt` on update must strictly equal `request.time`.
7. **Append-Only Audit Trail**: `/auditLogs/{logId}` denies all client `update` and `delete` operations.

## 2. Dirty Dozen Payloads (Expected: PERMISSION_DENIED)
1. **Unverified Admin Spoof**: `email: "pesantren.islamicity@gmail.com"`, `email_verified: false` reading `/users/other`.
2. **Self-Assigned Admin**: `POST /users/{uid}` with `{ role: "admin" }`.
3. **Shadow Field Injection**: `POST /reports/{id}` with extra field `{ isVerified: true }`.
4. **Author Spoofing**: `POST /reports/{id}` with `authorId: "victim-uid"`.
5. **ID Poisoning**: `POST /reports/invalid$$$id` or 500-character document ID.
6. **PII Cross-Read**: User A calling `getDoc('/users/userB')`.
7. **Timestamp Forgery**: `POST /reports/{id}` with client-supplied `createdAt: "2020-01-01"`.
8. **Invalid Ticket Format**: `POST /reports/{id}` with `ticketCode: "BAD"`.
9. **Oversized Photo Blob**: `POST /reports/{id}` with `photoDataUrl` > 200000 chars.
10. **Terminal Report Tampering**: Non-admin updating `title` on a report with `status == "Selesai"`.
11. **Notification Hijack**: User A listing `/notifications` without `where('userId', '==', uidA)` or reading User B's notification.
12. **Audit Log Deletion / Tampering**: Any client calling `updateDoc` or `deleteDoc` on `/auditLogs/{logId}`.
