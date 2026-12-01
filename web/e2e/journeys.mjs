import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { chromium, devices, expect } from '@playwright/test';
import { build } from 'vite';
import viteConfig from '../vite.config.js';

const apiRequire = createRequire(new URL('../../apps/package.json', import.meta.url));
const { MongoMemoryServer } = apiRequire('mongodb-memory-server');
const express = apiRequire('express');
const mongoose = apiRequire('mongoose');

test('mobile worker and customer journeys', async (t) => {
  const dist = await mkdtemp(path.join(tmpdir(), 'kaamnama-web-'));
  t.after(() => rm(dist, { recursive: true, force: true }));
  await build({ ...viteConfig({ mode: 'test' }), mode: 'test', configFile: false,
    define: { 'import.meta.env.VITE_API_URL': JSON.stringify('/api/v1') },
    build: { outDir: dist }, logLevel: 'error' });

  const db = await MongoMemoryServer.create({ binary: { downloadDir: path.resolve('../apps/node_modules/.cache/mongodb-memory-server') } });
  t.after(async () => { await mongoose.disconnect(); await db.stop(); });
  const host = express();
  const server = host.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const origin = 'http://127.0.0.1:' + server.address().port;
  Object.assign(process.env, {
    NODE_ENV: 'test', CLIENT_URL: origin, MONGODB_URI: db.getUri(),
    JWT_ACCESS_SECRET: randomBytes(32).toString('hex'),
    JWT_REFRESH_SECRET: randomBytes(32).toString('hex'),
    OTP_PROVIDER: 'console', OTP_RESEND_COOLDOWN_SECONDS: '0', ENABLE_JOBS: 'false', LOG_LEVEL: 'silent',
  });
  const { default: api } = await import('../../apps/src/app.js');
  await mongoose.connect(db.getUri());
  const { default: Category } = await import('../../apps/src/models/Category.js');
  await Category.create({ name: 'Electrical', slug: 'electrical' });
  host.use('/api', (req, res, next) => { req.url = '/api' + req.url; api(req, res, next); });
  host.use(express.static(dist));
  host.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));

  const messages = new Map();
  const log = console.log;
  console.log = (...args) => {
    const sms = String(args[0]).match(/console provider\] To: \+91(\d{10})\s+Kaamnama: .*?\b(\d{6})\b/);
    if (sms) messages.set(sms[1], [...(messages.get(sms[1]) || []), sms[2]]);
    else log(...args);
  };
  t.after(() => { console.log = log; });
  const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || undefined });
  t.after(() => browser.close());
  const mobile = { ...devices['Pixel 7'], baseURL: origin };
  const worker = await browser.newContext(mobile);
  const page = await worker.newPage();
  const phone = '9876543210';
  async function enterCode(screen, number) {
    const digits = screen.getByLabel('Digit 1', { exact: true });
    await digits.waitFor();
    const code = messages.get(number)?.at(-1);
    assert.ok(code, 'Test SMS received for this number');
    await digits.focus();
    await screen.keyboard.type(code);
  }
  async function login(screen) {
    await screen.goto('/login');
    await screen.getByPlaceholder('Enter phone number').fill(phone);
    await screen.getByRole('button', { name: /send otp/i }).click();
    await enterCode(screen, phone);
    await screen.getByRole('button', { name: /verify and continue/i }).click();
  }

  await login(page);
  await page.getByLabel('Full name').fill('Demo Worker');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Electrical' }).click();
  await page.getByRole('button', { name: 'Save and continue' }).click();
  await expect(page).toHaveURL(/worker\/dashboard$/);
  assert.equal(messages.get(phone).length, 1);

  // A fresh session exercises returning-user login and persistence on refresh.
  await page.getByRole('button', { name: 'Logout', exact: true }).click();
  await expect(page).toHaveURL(/login$/);
  await page.goto('/worker/dashboard');
  await expect(page).toHaveURL(/login$/);
  await worker.close();
  const returning = await browser.newContext(mobile);
  const dashboard = await returning.newPage();
  await login(dashboard);
  await expect(dashboard).toHaveURL(/worker\/dashboard$/);
  await dashboard.reload();
  await expect(dashboard.getByText(/Welcome back.*Demo Worker/i)).toBeVisible();
  await dashboard.getByRole('button', { name: 'Create receipt' }).first().click();
  await dashboard.getByRole('combobox').selectOption({ label: 'Electrical' });
  await dashboard.getByPlaceholder('e.g. Switchboard repair').fill('Switch repair');
  await dashboard.getByRole('spinbutton').fill('450');
  const customerPhone = '8123456789';
  await dashboard.getByPlaceholder('Enter phone number').fill(customerPhone);
  await dashboard.getByRole('button', { name: 'Create receipt' }).click();
  await expect(dashboard.getByText('Waiting for customer')).toBeVisible();
  const url = await dashboard.locator('aside p').filter({ hasText: origin }).innerText();
  const customer = await browser.newContext(mobile);
  const confirmation = await customer.newPage();
  await confirmation.goto(url);
  await expect(confirmation.getByText('Switch repair')).toBeVisible();
  await confirmation.getByRole('button', { name: /send otp to confirm/i }).click();
  await enterCode(confirmation, customerPhone);
  await confirmation.getByRole('button', { name: /confirm job/i }).click();
  await expect(confirmation.getByRole('heading', { name: 'Done' })).toBeVisible();
  await dashboard.reload();
  await expect(dashboard.getByText('Verified by customer', { exact: true })).toBeVisible();
  await dashboard.goto('/worker/settings');
  await dashboard.getByRole('button', { name: 'Log out', exact: true }).click();
  const logoutResponse = dashboard.waitForResponse(res => res.url().endsWith('/auth/logout'));
  await dashboard.getByRole('dialog').getByRole('button', { name: 'Log out' }).click();
  assert.equal((await logoutResponse).status(), 200);
  await expect(dashboard).toHaveURL(/login$/);
  await dashboard.reload();
  await dashboard.goto('/worker/settings');
  await expect(dashboard).toHaveURL(/login$/);
});
