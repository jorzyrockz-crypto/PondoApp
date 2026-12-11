# PondoApp

**PondoApp** is a lightweight, offline-first financial & contribution tracker built for schools, organizations, and community treasurers. It supports both a private offline tracker and real-time shared team workspaces powered by Firebase.

---

## Features

- **Fund & Expense Tracking** — Manage multiple funds, opening balances, income/expense transactions, and project allocations with date-ordered balance guards.
- **Contributions & Member Accounts** — Track member obligations, personal/fund-backed/raised payments, and let members view their **My Account** summary, print statements, and report already-made payments with receipt previews.
- **Death Aid & Other Funds** — Dedicated registers separate from spendable fund cash, with BaPSTEA handover tracking, printable acknowledgment receipts, and customizable signatories.
- **Refund Requests** — Submit, review, approve, reject, or settle itemized refund requests with receipt attachments and non-cash credit support.
- **Role-Based Team Workspaces** — Supports **Owner**, **Administrative Officer (`disbursing`)**, **Project Manager**, **Reviewer**, and **Member** roles with server-confirmed identity linking and audit history.
- **Offline-First PWA** — Works offline with a service worker, local caching, JSON backup/restore, and printable PDF-ready financial reports.
- **Customizable Appearance** — Light mode, Dark mode, True Black (OLED) mode, custom accent colors, and optional Pondo Artwork backgrounds.

---

## Project Structure

```text
PondoApp/
├── index.html                  # Main application shell, styles, and core UI logic
├── sw.js                       # Service worker for offline PWA support
├── member-account-ui.js        # My Account, Members Record, and School Fund Overview UI
├── member-payment-claims.mjs   # Member payment claim transactions & receipt handling
├── member-refund-service.mjs   # Member refund request listener & submission service
├── identity-links.mjs          # Identity source & link helpers
├── refund-receipt-sync.mjs     # Receipt image preparation & digest verification
├── docs/                       # Architecture & feature documentation
└── tests/                      # Unit tests (*.test.cjs) and Playwright browser suites (*.browser.cjs)
```

---

## Running Tests

### Unit Tests
```bash
node --test tests/*.test.cjs
```

### Browser Tests (Playwright)
```bash
node tests/member-account.browser.cjs
```

---

## Security & Trust Boundary

- Official workspace balances are never altered by unconfirmed member payment claims or refund requests.
- Shared workspace snapshots are readable by workspace members; UI filtering is for presentation, while Firestore security rules enforce write permissions.
