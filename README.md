# Kaamnama local quick start

Open the repository root in VS Code. Use Node.js 22.12 or later in the 22.x series, or Node.js 24. Start MongoDB locally or use a development database URI.

## 1. Configure the API

For a fresh checkout, copy `apps/.env.example` to `apps/.env`. If you already have an `apps/.env`, keep your settings. Set `MONGODB_URI` and give `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` separate random values. Run this command twice to generate them.

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Use `OTP_PROVIDER=console` for local development. Login and receipt codes appear in the API terminal. The frontend defaults to `/api/v1` and proxies to port 5000. If you have a local override, set `VITE_API_URL=/api/v1` in `web/.env`.

## 2. Start two VS Code terminals at the repository root

| API terminal | Web terminal |
| --- | --- |
| `cd apps` | `cd web` |
| `npm ci` | `npm ci` |
| `npm run seed` (populate categories on first setup) | |
| `npm run dev` | `npm run dev` |

Check [database readiness](http://localhost:5000/health/ready) for `"db":"up"`. Open [Kaamnama](http://localhost:5173/login) and enter your phone number. For a new number, verify one code and then enter your name and role within five minutes.

## 3. Check the phone-sized receipt journey

Sign in as a worker, tap **Create receipt**, and enter a category, job title, amount and customer phone. Open the resulting confirmation link in a separate private browser session. Check the job details, tap **Send OTP to confirm**, and submit the customer code. Refresh the worker receipt and look for **Verified by customer**.

## 4. Run automated checks

Run `npm test` in `apps` for the API suite. In `web`, run the commands below after installing dependencies in both folders.

```powershell
npx playwright install chromium
npm run test:browser
```

The browser check builds the frontend, launches an isolated API and temporary MongoDB, and uses two mobile browser sessions. It covers first-time registration, returning login, refresh, and customer receipt confirmation. To use installed Google Chrome on Windows, set `$env:PLAYWRIGHT_CHANNEL="chrome"` in place of installing Chromium.
