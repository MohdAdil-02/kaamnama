# Kaamnama · कामनामा

Kaamnama helps independent workers build a work history they can share with their next customer. An electrician who repairs a switchboard can record the job, share a receipt by link or QR code, and ask the customer to confirm it with a one-time password (OTP). The confirmed job becomes part of the worker’s record.

## How it works

1. **Record a job.** The worker signs in by phone and enters the category, job description, amount, work date, and customer’s phone number. They can also attach photos.
2. **Get confirmation.** The customer opens the shared receipt in a browser, checks the details, and enters the code sent to their phone. They can also report a problem.
3. **Share a work history.** The worker can share a public profile with verified jobs, ratings, and repeat customers. The directory helps prospective customers find workers and review their records.

To explore the interface before signing up, switch between **Profile** and **Receipt** on the homepage. Both show sample data.

## Run locally

Use Node.js 22.12 or later in the 22.x series, or Node.js 24, and a running MongoDB instance. The commands below use PowerShell. After cloning, run them from the repository root.

### 1. Clone and install

```powershell
git clone https://github.com/MohdAdil-02/kaamnama.git
cd kaamnama
npm --prefix apps ci
npm --prefix web ci
```

### 2. Configure the API

On a fresh checkout, copy the example configuration.

```powershell
Copy-Item apps/.env.example apps/.env
```

Edit `apps/.env`. Set `MONGODB_URI` to your development database. The example uses `mongodb://127.0.0.1:27017/kaamnama`. Generate two independent secrets with the command below. Paste the first line into `JWT_ACCESS_SECRET` and the second into `JWT_REFRESH_SECRET`.

```powershell
node -e "const { randomBytes } = require('node:crypto'); for (let i = 0; i < 2; i++) console.log(randomBytes(32).toString('hex'))"
```

Keep `OTP_PROVIDER=console` for local development. Login and receipt confirmation codes appear in the API terminal. Keep `apps/.env` private.

### 3. Start the API and frontend

Open two terminals at the repository root. In the first, seed the job categories on initial setup, then start the API.

```powershell
npm --prefix apps run seed
npm --prefix apps run dev
```

In the second, start the web app.

```powershell
npm --prefix web run dev
```

Open the local URL printed by Vite, normally [localhost:5173](http://localhost:5173). To check database connectivity, look for `"db":"up"` in the [API readiness response](http://localhost:5000/health/ready).

### 4. Try a complete receipt

Sign in with a new phone number, verify the OTP, and finish registration as a worker within five minutes. Choose **Create receipt**, fill in a job, and open its confirmation link in a private browser window to try the customer view. Use the customer code from the API terminal, then refresh the worker’s receipt. Its status should change from **Waiting for customer** to **Verified by customer**.

## Tests

| Check | Command from the repository root |
| --- | --- |
| API unit and integration tests | `npm --prefix apps test` |
| Frontend unit tests | `npm --prefix web test` |
| Production frontend build | `npm --prefix web run build` |
| Mobile browser journey | `npm --prefix web run test:browser` |

For the browser test, install Chromium once from the web package.

```powershell
Push-Location web
npx playwright install chromium
Pop-Location
npm --prefix web run test:browser
```

If Google Chrome is already installed, set `$env:PLAYWRIGHT_CHANNEL = "chrome"` in PowerShell and run the browser test directly. It starts an isolated API and temporary MongoDB database, then checks registration, returning login, session persistence after refresh, receipt confirmation in a separate customer session, and logout.

## Project layout

| Directory | Contents |
| --- | --- |
| [apps/src](apps/src/) | Express API, Mongoose models, OTP handling, receipts, and scheduled jobs |
| [apps/tests](apps/tests/) | Vitest unit tests and Supertest API integration tests |
| [web/src](web/src/) | React interface built with Vite, Tailwind CSS, React Router, and Zustand |
| [web/e2e](web/e2e/) | Playwright browser journey for the worker and customer flows |

## Common setup issues

- **OTP requests return 404.** The API prefix is `/api/v1`. If you set `VITE_API_URL` in `web/.env`, use `VITE_API_URL=/api/v1` and restart Vite.
- **The category list is empty.** Run `npm --prefix apps run seed` with the same database configuration as the running API.
- **npm reports a missing script.** The frontend and API each have a package manifest. From the repository root, use `--prefix web` or `--prefix apps` as shown above.
