# Handover guide: school website and management system

This is the single document to give a school (or its IT person) when the system is handed over. It says what is delivered, what must be transferred, what to do on day one, who looks after what, and what is **not** finished. Technical detail lives in the other documents listed in section 10.

Fill in the blanks marked `______` at handover time. **Never write passwords or keys in this file.** Hand those over through a password manager.

---

## 1. What is being handed over
| Item | Where it is |
|---|---|
| Complete source code (website, family portal, staff portal, server) | Git repository `viralwechaar-creator/manifest-app` |
| Database structure and automatic upgrades | `server/migrations/` (applied automatically at start) |
| Public website, Hindi/English, SEO files | `web/`, `server/src/modules/seo.ts` |
| Family portal (parents/students) | `/family` |
| Staff portal (admin, teachers, accounts, HR, transport, library, safety) | `/portal` |
| Server setup (Docker, HTTPS, backups, restore) | `docker-compose.yml`, `deploy/`, `scripts/` |
| Documents | `docs/` and `README.md` |
| Automated tests (116) | `server/test/` — run with `npm test` |

## 2. What the system does (by person)
- **Public visitors:** website pages, news, events, gallery, faculty, online admission enquiry and application.
- **Parents and students:** attendance, results and report cards, homework (with hand-in), timetable, fees and payment reports, receipts, messages, concerns, leave requests, transport, library, meetings, safety and pickup details, notification preferences, data download.
- **Teachers:** attendance, marks, homework, lesson plans, learning materials, student notes and activities, messages, incident reporting.
- **Office and accounts:** admissions and waitlist, student records, fee setup, collecting and confirming payments, refunds, late fees, receipts, payroll approval.
- **Admin:** users, roles and permissions, site settings, grading rules (percent/letters, CBSE 9-point, grade points), reports, delivery status of messages, audit log, two-step verification.
- **Safety:** gate log, authorised pickups, incidents.

## 3. Ownership transfer checklist
Tick each line when done. The seller should lose access only after the buyer has confirmed everything works.

| Account | Action | Done |
|---|---|---|
| Source code (GitHub) | Transfer the repository to the school's organisation, or give them a full copy | ☐ |
| Hosting (server or Vercel) | Move billing and ownership to the school's account | ☐ |
| Database (Supabase or server PostgreSQL) | Same; confirm the school holds the owner login | ☐ |
| Domain name | Transfer registrant to the school; confirm renewal date ______ | ☐ |
| Email / SMS / WhatsApp provider | School creates its own account and keys (see `NOTIFICATIONS.md`) | ☐ |
| Uptime monitor | Alerts go to the school's IT person | ☐ |
| Backups | Confirm a nightly backup exists **and a restore has been practised** | ☐ |

## 4. Secrets and passwords: rotate everything at handover
Every value below must be **new**, created by the school, and stored in a password manager. None may be reused from the build or trial period.

- `APP_SECRET` (64 hex characters; `openssl rand -hex 32`). Losing it means staff must set up two-step verification again.
- `DB_PASSWORD` / `DATABASE_URL`.
- `NOTIFY_WEBHOOK_SECRET` (only if message delivery is turned on).
- **Administrator password** (at least 10 characters). Create the school's own admin with `create-admin`, sign in, then disable or delete the builder's admin account.
- **Demo and trial accounts:** delete all demo students, teachers and shared demo passwords. Set `ALLOW_DEMO_DATA` to off or remove it. The "Load demo school" button must not exist on the live site.
- GitHub, hosting and database owner passwords, with two-step verification on.

## 5. Day-one tasks for the school
1. Sign in as admin and turn on **two-step verification** (My account).
2. Fill in **Site settings**: school name, logo, address, phone, hero photos, grading board.
3. Create users and give each the correct role; give nobody more access than their job needs.
4. Enter classes, sections, academic year, fee structure and timetable.
5. Import or register students and link parents.
6. Publish the privacy policy and terms the school's lawyer has approved (see section 8).
7. Run a full test with one teacher and one parent before announcing it.

## 6. Running it
- **Real server (recommended):** follow `DEPLOYMENT.md` (Docker Compose, automatic HTTPS, nightly backup with `scripts/backup.sh`, restore with `scripts/restore.sh`).
- **Updating:** take a backup, `git pull`, `docker compose up -d --build`. The database upgrades itself.
- **Health check:** `https://<domain>/api/ready` answers only if the app and database both work. Point an uptime monitor at it.
- **Logs:** `docker compose logs -f app`. Alert on error/fatal levels.
- **Routine care:** monthly server security updates and rebuild; watch disk space; test a restore every quarter.

## 7. Who looks after what
| Task | Owner | Notes |
|---|---|---|
| Daily use, adding users, resetting passwords | School office | Reset passwords from the Users page |
| Server, backups, updates, monitoring | School IT person or a support contract | Section 6 |
| Bugs and new features | Developer or support contract | Agree response times in writing |
| Data protection questions and breaches | School principal / data contact ______ | Keep the audit log |

Support contract (if any): provider ______, contact ______, response time ______, yearly fee ______.

## 8. What is NOT finished or has not been verified
Be honest with the buyer about these. They are also tracked in `AUDIT.md`.

1. **SMS, WhatsApp and email delivery has never been tested against a live provider.** The delivery code, retries and webhook signing are tested only with a stand-in. Test with real numbers before relying on it.
2. **No online payment gateway.** Parents report payments and the office confirms them.
3. **No legal review.** Privacy policy, terms, parental consent wording and India's data-protection law (DPDP Act) compliance need a lawyer.
4. **No independent security review.** Internal checks are strong (access rules, tests, scans) but a third-party review is advised for a system holding children's data.
5. **Trial limits if still on Vercel:** uploaded files are not kept, uploads over 4.5 MB fail, and daily background jobs do not run. Move to the real server before launch.
6. Not built yet: room allocation, transport boarding attendance, transfer certificate generation, GST invoices, exam reminders, bank reconciliation, student voice/career modules, more languages, GPS tracking.
7. A reported phone problem (typing one letter and the field losing focus) could not be reproduced; ask users to report the screen if it appears.

## 9. Intellectual property and licence
State here, and have both sides sign: who owns the code after sale; whether the seller may reuse it for other schools; whether open-source libraries are covered (all dependencies are listed in `package-lock.json`); and whether any warranty is given.

Ownership: ______  Reuse allowed: ______  Warranty period: ______

## 10. Where to read more
- `README.md` – quick start for developers
- `docs/ARCHITECTURE.md` – how the pieces fit together
- `docs/DEPLOYMENT.md` – server, HTTPS, backups, monitoring
- `docs/LAUNCH_CHECKLIST.md` – final checks before opening to families
- `docs/NOTIFICATIONS.md` – SMS/WhatsApp/email setup
- `docs/AUDIT.md` – what was checked, what is missing
- `docs/REQUIREMENTS.md` – original requirements

## 11. Acceptance sign-off
The school confirms it has received the items in section 1, the transfers in section 3 are complete, the secrets in section 4 have been changed, and it understands the limits in section 8.

School: ______________________  Name: ______________  Date: ________

Seller / developer: ______________  Name: ______________  Date: ________
