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

## Validation status

Backend integration tests, the clean administrator login flow and Flutter tests
were exercised during preparation. Flutter analysis has no errors; inherited
style/unused-code warnings remain. A local release web compilation is blocked
by the development environment denying the Flutter Web SDK download from
`storage.googleapis.com`. The GitHub web job must pass before deployment.

No live website, cloud database or hosting service has been provisioned yet.

## Separate deployment

1. Use the separate **private** repository: https://github.com/wajisumiliya/albaik.
2. Create a new Neon project/database for AL BAIK only.
3. Connect this repository to separate Render services using `render.yaml`.
4. Enter the new database URL, unique secrets, administrator settings, the new
   frontend URL (`FRONTEND_URL`) and backend URL (`API_BASE_URL`) in Render.
5. Deploy the backend first. Its startup initializes/verifies the company schema.
6. Build/deploy the frontend against that new backend. Check login, permissions,
   payroll calculations, exports and backups before entering live payroll.

For a local release build in PowerShell:

```powershell
flutter pub get --enforce-lockfile
flutter build web --release --no-pub --dart-define=API_BASE_URL=https://YOUR-ALBAIK-BACKEND
```

`build/` is ignored: deploy generated files through the new hosting service.
No workflow in this repository deploys or writes to the source company's services.
