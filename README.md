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

## Local development and tests

Use Node.js 22 and serve the repository over HTTP (opening `index.html` as a
file does not provide normal service-worker behavior):

```bash
python3 -m http.server 8000
# Open http://localhost:8000/ and choose the offline option for local use.
node --test tests/*.test.cjs
```

### Browser tests

Install Chromium or Chrome and the pinned Playwright client in an isolated
directory, then set the executable path. The Python PDF dependency is needed
by print-related suites. CI uses the same versions.

```bash
npm install --prefix /tmp/pondo-browser playwright-core@1.51.1 axe-core@4.10.3 --no-audit --no-fund
python3 -m pip install --target /tmp/pondo-python pypdf==7.3.1
export NODE_PATH=/tmp/pondo-browser/node_modules
export PYTHONPATH=/tmp/pondo-python
export AXE_PATH=/tmp/pondo-browser/node_modules/axe-core/axe.min.js
export CHROMIUM_PATH="$(command -v google-chrome || command -v chromium-browser || command -v chromium)"
test -n "$CHROMIUM_PATH"
node tests/member-account.browser.cjs
# Run all browser suites, as CI does:
for test_file in tests/*.browser.cjs; do node "$test_file" || exit 1; done
```

### Security emulators

The security suites require Java 21 and the Firebase emulator dependencies.
They use the fixed `demo-pondo-security` project and loopback emulators, not a
production project. The Storage rules are a prototype and are not configured
for deployment by `firebase.json`.

```bash
npm ci --prefix emulator-tests --ignore-scripts --no-audit --no-fund
npm --prefix emulator-tests run test:firestore
npm --prefix emulator-tests run test:payment-channels
npm --prefix emulator-tests run test:payment-channels-inline
```

For Firebase project configuration and deployment precautions, see
[Firebase project switch](docs/firebase-project-switch.md). Public reports and
Storage-based attachment sync are incomplete; see
[public reports](public-report/README.md) and
[receipt cloud sync](docs/receipt-cloud-sync.md) before considering deployment.

---

## Security & Trust Boundary

- Official workspace balances are never altered by unconfirmed member payment claims or refund requests.
- Shared workspace snapshots are readable by workspace members; UI filtering is for presentation, while Firestore security rules enforce write permissions.

- Refund requests and receipt images can currently be read by other workspace members, not only the submitter and approvers.
- Authorized editors can replace the shared financial snapshot; revision checks guard cooperative clients, not malicious editor changes.
- Team refund images use a separate Firestore workflow; other expense attachments, including PDFs, remain on the device where they were added. Do not assume they are synced or available on another device. See [receipt cloud sync](docs/receipt-cloud-sync.md).
