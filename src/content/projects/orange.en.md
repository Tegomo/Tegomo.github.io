---
lang: en
project: orange
order: 4
published: true
featured: false
title: Orange Ready Party
tagline: Registration, unique-QR invitation tickets, and door check-in, delivered on cPanel hosting with zero external dependencies.
client: Orange Cameroon — delivered by McCANN
year: "2026"
role: "Design and development, from analysis to delivery"
team: "Sole developer"
duration: "One day"
problem: >-
  Orange Cameroon needed to handle registrations for a brand activation night,
  send every registrant a personalized invitation, and control entry on the
  night itself. The binding constraint wasn't functional but operational: the
  available hosting was a shared cPanel account — no Node, no containers, no
  third-party service cleared for use — and the door had to keep working even
  if the venue's Wi-Fi dropped. A modern stack was off the table.
result: >-
  A guest registers and immediately receives a personalized, brand-styled
  ticket carrying a unique QR code, shown on screen and downloadable. Entry
  control runs off a scan, and the organizer dashboard tracks confirmations,
  attendance, attendance rate, and arrivals per hour, with CSV export.
decisions:
  - title: Pure PHP on cPanel, zero external dependencies
    chosen: "PHP 8, MySQL and Apache only"
    rejected: "Any component needing shell access"
    body: >-
      The whole system runs on PHP 8, MySQL, and Apache, with no library to
      install and no third-party service called during registration. This
      wasn't a comfort choice: the client provided shared cPanel hosting, and
      any component needing shell access or an external subscription would have
      turned a one-hour deployment into a multi-week negotiation. Operational
      constraints first, technical preferences second.
  - title: Idempotency enforced by the database, not application code
    chosen: "A unique index on event/phone"
    rejected: "Check-then-insert from PHP"
    body: >-
      A unique index on the event/phone pair blocks duplicates at the engine
      level, and resubmitting the same number reuses the ticket already issued
      instead of minting a second one. Checking for existence then inserting
      from PHP would have let duplicates through on a double-click or on
      concurrent submissions — exactly what happens when several hundred people
      register within the same half hour.
  - title: Opaque QR, no personal data encoded
    chosen: "A meaningless UUID"
    rejected: "Name and phone encoded in the QR"
    body: >-
      The QR carries nothing but a meaningless UUID; the mapping to the guest
      stays in the database. Encoding the name and phone number would have been
      simpler and would have allowed offline validation, but a ticket
      circulates: it gets photographed, shared, posted to social media. A QR
      readable by any phone would have exposed the contact details of every
      guest at a brand event.
  - title: Portable rendering, from image engine to UUID format
    chosen: "Imagick with GD fallback, UUIDs in PHP"
    rejected: "Relying on one extension or a SQL function"
    body: >-
      Ticket generation uses Imagick where available and falls back to GD
      otherwise, and UUIDs are produced by PHP rather than a SQL function. On
      shared hosting you control neither the enabled extensions nor the engine
      variant — MySQL 8 or MariaDB. Writing for both cases cost a few dozen
      lines; discovering the difference the day before the event would have
      cost the event.
architecture:
  rows:
    - mode: chain
      nodes:
        - name: "landing"
          role: "Guest registration"
        - name: "api/rsvp.php"
          role: "Idempotent insert"
    - mode: chain
      nodes:
        - name: "scanner"
          role: "Staff phone camera, at the door"
        - name: "api/checkin.php"
          role: "Attendance marking"
    - mode: chain
      nodes:
        - name: "unique index"
          role: "event + phone — the duplicate is refused by the engine"
          kind: guard
        - name: "invitation.php"
          role: "Imagick, GD fallback"
        - name: "ticket png"
          role: "Opaque QR, no personal data"
          kind: term
  caption: >-
    Two entry points converge on the same guard. That is what holds when
    several hundred people register within the same half hour.
stack:
  - group: Backend
    items: ["PHP 8", "PDO", "Apache"]
  - group: Storage
    items: ["MySQL 8", "MariaDB"]
  - group: Rendering
    items: ["Imagick", "GD"]
  - group: Front-end
    items: ["HTML", "CSS", "JavaScript"]
  - group: Hosting
    items: ["cPanel", "AutoSSL"]
---

The system reads as a single chain, from registration to the door.

The **landing page** collects the registration and posts to `api/rsvp.php`.
That endpoint inserts the invitation idempotently, triggers ticket generation,
and returns its URL, which the page displays immediately alongside a download
button. The ticket URL is derived from the request host, which sidesteps the
single most commonly forgotten piece of environment configuration between local
and production.

**Ticket generation** composes the brand visual, overlays the guest's name and
the QR code, then writes a PNG served directly by Apache. The Arimo fonts are
vendored in the repository rather than loaded from a font service — same reason
as everywhere else: nothing may depend on a third party at the moment a guest
is waiting for their ticket.

**Entry control** runs through a scanner page that uses the staff phone's
camera and calls `api/checkin.php`, protected by a PIN. Marking attendance is
idempotent too: rescanning an already-validated ticket flags the duplicate
rather than counting it twice.

The **organizer dashboard** queries `api/admin.php` for the night's metrics —
confirmations, attendance, attendance rate, breakdown by city, arrivals per
hour — with a filterable list and CSV export. Access PINs stay on the API side
and are never stored in the database.
