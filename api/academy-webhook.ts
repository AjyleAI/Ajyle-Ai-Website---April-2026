import type { VercelRequest, VercelResponse } from '@vercel/node';
import crypto from 'crypto';

// ============================================================
// Solopreneurs AI Academy — Stripe → Mailchimp webhook
// ============================================================
// Triggered by Stripe on invoice.payment_succeeded.
// Only acts on the FIRST payment of a subscription
// (billing_reason: 'subscription_create'), not renewals.
// Filters by Academy Price ID (not amount — referral discount
// codes mean the same plan can be invoiced at more than one
// amount), verifies Stripe signature, then adds subscriber to
// Mailchimp with tag.
//
// Env vars required (set in Vercel):
//   MAILCHIMP_API_KEY               (already set)
//   MAILCHIMP_ACADEMY_LIST_ID       (AI Bootcamp 101 audience ID)
//   STRIPE_ACADEMY_WEBHOOK_SECRET   (from Stripe webhook page)
// ============================================================

const MC_API_KEY = process.env.MAILCHIMP_API_KEY!;
const MC_LIST_ID = process.env.MAILCHIMP_ACADEMY_LIST_ID!;
const MC_DC = 'us21';
const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_ACADEMY_WEBHOOK_SECRET!;

const ACADEMY_TAG = 'Solo Academy';

// Price IDs, not amounts. Membership.io syncs its own Stripe
// Price objects per plan; the legacy ones stay here so any
// in-flight subscription created before the price change still
// tags correctly. Referral discount codes change amount_paid but
// never change price.id, which is why we match on this instead.
const ACADEMY_MONTHLY_PRICE_IDS = [
  'price_1TtbUYBsDetLDRwC2waL0kAi', // legacy £69/mo
  'price_1U3XY3BsDetLDRwCsMzWvmiz', // current £79/mo
];
const ACADEMY_ANNUAL_PRICE_IDS = [
  'price_1TtbUZBsDetLDRwCbvCtl6UO', // legacy £662/yr
  'price_1U3XY3BsDetLDRwCh72SRkHG', // current £758/yr
];
const ACADEMY_PRICE_IDS = [...ACADEMY_MONTHLY_PRICE_IDS, ...ACADEMY_ANNUAL_PRICE_IDS];

export const config = {
  api: { bodyParser: false },
};

async function readRawBody(req: VercelRequest): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : (chunk as Buffer));
  }
  return Buffer.concat(chunks);
}

function verifyStripeSignature(payload: Buffer, sigHeader: string, secret: string): boolean {
  const elements = sigHeader.split(',');
  const parts: Record<string, string> = {};
  for (const el of elements) {
    const [k, v] = el.split('=');
    if (k && v) parts[k] = v;
  }
  const timestamp = parts['t'];
  if (!timestamp) return false;

  const age = Math.floor(Date.now() / 1000) - parseInt(timestamp, 10);
  if (isNaN(age) || Math.abs(age) > 300) return false;

  const signedPayload = `${timestamp}.${payload.toString('utf8')}`;
  const expected = crypto.createHmac('sha256', secret).update(signedPayload).digest('hex');

  const v1Sigs = elements
    .filter(e => e.startsWith('v1='))
    .map(e => e.substring(3));

  return v1Sigs.some(sig => {
    try {
      const a = Buffer.from(sig, 'hex');
      const b = Buffer.from(expected, 'hex');
      return a.length === b.length && crypto.timingSafeEqual(a, b);
    } catch {
      return false;
    }
  });
}

async function mailchimpUpsertMember(email: string, firstName: string): Promise<boolean> {
  const md5 = crypto.createHash('md5').update(email.toLowerCase()).digest('hex');
  const url = `https://${MC_DC}.api.mailchimp.com/3.0/lists/${MC_LIST_ID}/members/${md5}`;
  const auth = `Basic ${Buffer.from(`anystring:${MC_API_KEY}`).toString('base64')}`;

  const res = await fetch(url, {
    method: 'PUT',
    headers: { Authorization: auth, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email_address: email,
      status_if_new: 'subscribed',
      merge_fields: { FNAME: firstName },
    }),
  });

  if (!res.ok) {
    // Status only: Mailchimp's error body can contain the subscriber's email address.
    console.error('Mailchimp upsert failed:', res.status);
    return false;
  }
  return true;
}

async function mailchimpAddTags(email: string, tags: string[]): Promise<boolean> {
  const md5 = crypto.createHash('md5').update(email.toLowerCase()).digest('hex');
  const url = `https://${MC_DC}.api.mailchimp.com/3.0/lists/${MC_LIST_ID}/members/${md5}/tags`;
  const auth = `Basic ${Buffer.from(`anystring:${MC_API_KEY}`).toString('base64')}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: auth, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      tags: tags.map(name => ({ name, status: 'active' })),
    }),
  });

  if (!res.ok) {
    console.error('Mailchimp tag failed:', res.status);
    return false;
  }
  return true;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!MC_API_KEY || !MC_LIST_ID || !STRIPE_WEBHOOK_SECRET) {
    console.error('Missing env vars:', {
      MC_API_KEY: !!MC_API_KEY,
      MC_LIST_ID: !!MC_LIST_ID,
      STRIPE_WEBHOOK_SECRET: !!STRIPE_WEBHOOK_SECRET,
    });
    return res.status(500).json({ error: 'Webhook not configured' });
  }

  const sig = req.headers['stripe-signature'] as string | undefined;
  if (!sig) {
    return res.status(400).json({ error: 'Missing stripe-signature header' });
  }

  const rawBody = await readRawBody(req);
  if (!verifyStripeSignature(rawBody, sig, STRIPE_WEBHOOK_SECRET)) {
    console.error('Signature verification failed');
    return res.status(400).json({ error: 'Invalid signature' });
  }

  let event: any;
  try {
    event = JSON.parse(rawBody.toString('utf8'));
  } catch {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }

  // We only handle invoice.payment_succeeded
  if (event.type !== 'invoice.payment_succeeded') {
    return res.status(200).json({ received: true, ignored: event.type });
  }

  const invoice = event.data?.object ?? {};
  const amount: number = invoice.amount_paid ?? 0;
  const priceId: string | undefined = invoice.lines?.data?.[0]?.price?.id;
  const email: string | undefined = invoice.customer_email;
  const fullName: string = invoice.customer_name ?? '';
  const billingReason: string = invoice.billing_reason ?? '';

  // Only fire on first subscription payment, not renewals
  if (billingReason !== 'subscription_create') {
    console.log(`Ignoring invoice, billing_reason=${billingReason}`);
    return res.status(200).json({ received: true, ignored: `billing_reason: ${billingReason}` });
  }

  // Only Academy prices, matched by Price ID (amount varies with
  // referral discount codes, so we can't match on amount anymore)
  if (!priceId || !ACADEMY_PRICE_IDS.includes(priceId)) {
    console.log(`Ignoring non-Academy invoice, price=${priceId}, amount=${amount}`);
    return res.status(200).json({ received: true, ignored: 'non-academy price' });
  }

  if (!email) {
    console.error('No customer_email on invoice');
    return res.status(400).json({ error: 'No email on invoice' });
  }

  const firstName = fullName.split(' ')[0] ?? '';

  const upserted = await mailchimpUpsertMember(email, firstName);
  if (!upserted) {
    return res.status(500).json({ error: 'Failed to add subscriber to Mailchimp' });
  }

  const tagged = await mailchimpAddTags(email, [ACADEMY_TAG]);
  if (!tagged) {
    return res.status(500).json({ error: 'Failed to tag subscriber in Mailchimp' });
  }

  console.log(`Academy signup recorded (price=${priceId}, amount=${amount})`);
  return res.status(200).json({
    success: true,
    email,
    tag: ACADEMY_TAG,
  });
}
