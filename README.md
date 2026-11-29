# AL BAIK SPEED MART Payroll

A separate, private web payroll project for **AL BAIK SPEED MART**.

This project uses its own Git history, database, backend, website and credentials.
No employee records, payroll history, passwords, database URLs, bank details,
old web builds, original company logos, branch stamps or release credentials are
included. Sample IDs in automated tests are synthetic fixtures, not imported data.

## Local development

Use Flutter **3.44.0**, Node.js **22 or 24**, npm and PostgreSQL **17**.

```powershell
npm ci --prefix backend
Copy-Item backend/.env.example backend/.env
# Edit backend/.env: NEW DATABASE_URL, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD.
# JWT_SECRET must be at least 32 characters; admin password at least 12.
npm --prefix backend run db:init
npm --prefix backend run dev
```

In another terminal:

```powershell
flutter pub get --enforce-lockfile
flutter run -d chrome --dart-define=API_BASE_URL=http://127.0.0.1:5101
```

Initialization refuses an existing unmarked database. Backend startup requires
`company_installation.company_slug = 'albaik-speed-mart'`. Never reuse another
company's database or secrets. Initialization creates no payroll or employee data.
An ADMIN account is created only when the administrator settings are supplied.

## Company-specific rules

No employee ID has special EPF additions, SOCSO deductions, OT exclusions, unpaid
leave exemptions or working-hour targets. In particular, matching an ID from the
source application must never activate an inherited exception. No branch list,
login-code mapping or historical branch assignment is inherited.

Current general payroll formulas are a development baseline, not a confirmation
of AL BAIK's employment policies. Confirm working hours, OT, unpaid leave,
allowances and statutory categories against one approved payroll month before
using the system for live payments. Record new exceptions only when AL BAIK
provides them and add regression tests for each one.

## Branding and optional services

The included wordmark is a text-only placeholder. Replace it with the approved
company logo before launch. Address, registration and contact details are blank
until supplied. Payslips accept `--dart-define=COMPANY_ADDRESS=...`.

Firebase push is disabled by default. In-app notifications remain available.
Configure this company's own Firebase project and regenerate
`lib/firebase_options.dart` before enabling `ENABLE_FIREBASE=true`. SMTP and
public privacy/contact information also require company configuration.

## Checks

```powershell
npm --prefix backend test
flutter test
flutter analyze --no-fatal-warnings --no-fatal-infos
```

Database integration tests require a disposable `albaik_bootstrap_test` database
and `BOOTSTRAP_TEST_DATABASE_URL`. Never point fixture tests at a live database.
GitHub Actions includes a PostgreSQL test service and a web build check.

## Production deployment

See [the Render and Neon deployment guide](DEPLOYMENT.md) and
[release checklist](DEPLOYMENT_CHECKLIST.md). Deploy with
`scripts/render-build-web.sh`, which uses Flutter 3.44.0 and requires a public
HTTPS `API_BASE_URL`. The local development flow above uses a loopback API.
