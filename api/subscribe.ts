import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createHash } from 'node:crypto';

const MC_API_KEY  = process.env.MAILCHIMP_API_KEY;
const MC_LIST_ID  = "588e741926";
const MC_DC       = "us21";  // datacenter from API key suffix
const MC_BASE     = `https://${MC_DC}.api.mailchimp.com/3.0/lists/${MC_LIST_ID}`;

// Keep in step with EMAIL_PATTERN in src/pages/ReclaimYourTime.tsx, so an
// address that passes in the browser also passes here. Mailchimp may still
// reject an address as invalid; that is returned as a 400 too.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Responses the page relies on:
//   200 { success: true, status: "subscribed" }  signed up (or already signed up), tag applied
//   200 { success: true, status: "pending" }     Mailchimp has sent its confirmation email
//   400 { error: "email" }                       the email address is missing or invalid
//   500 / 502 { error: "server" }                our config or Mailchimp failed; only ever after the address passed validation
type McResult = { status: number; data: any };

async function mc(path: string, method: string, body?: unknown): Promise<McResult> {
  const response = await fetch(`${MC_BASE}${path}`, {
    method,
    headers: {
      'Authorization': `Basic ${Buffer.from(`anystring:${MC_API_KEY}`).toString('base64')}`,
      'Content-Type': 'application/json',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  // The tags endpoint answers 204 with no body.
  const text = await response.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = null; }
  return { status: response.status, data };
}

const ok = (s: number) => s >= 200 && s < 300;

// Status and error title only: Mailchimp's error detail can contain the email address.
const logMc = (step: string, r: McResult) => console.error(`Mailchimp ${step} failed:`, r.status, r.data?.title ?? 'unknown');

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email: rawEmail, firstName, tags } = req.body ?? {};
  const email = typeof rawEmail === 'string' ? rawEmail.trim() : '';

  // Validate the address first, so a server error can only ever be returned
  // for an address that has passed validation.
  if (!email || !EMAIL_PATTERN.test(email)) {
    return res.status(400).json({ error: 'email' });
  }

  if (!MC_API_KEY) {
    console.error('MAILCHIMP_API_KEY environment variable is not set');
    return res.status(500).json({ error: 'server' });
  }

  const tagList: string[] = (Array.isArray(tags) ? tags : (tags ? [tags] : [])).filter((t: unknown): t is string => typeof t === 'string');
  const mergeFields = { FNAME: typeof firstName === 'string' ? firstName : '' };
  // Mailchimp's subscriber hash: MD5 of the lowercased email address.
  const hash = createHash('md5').update(email.toLowerCase()).digest('hex');

  const applyTags = async (): Promise<boolean> => {
    if (tagList.length === 0) return true;
    const r = await mc(`/members/${hash}/tags`, 'POST', { tags: tagList.map((t) => ({ name: t, status: 'active' })) });
    if (!ok(r.status)) { logMc('tag', r); return false; }
    return true;
  };

  const subscribedOrServerError = async () =>
    (await applyTags())
      ? res.status(200).json({ success: true, status: 'subscribed' })
      : res.status(502).json({ error: 'server' });

  try {
    // 1. New contact: add as subscribed, with the tags.
    const add = await mc('/members', 'POST', { email_address: email, status: 'subscribed', merge_fields: mergeFields, tags: tagList });
    if (ok(add.status)) {
      return res.status(200).json({ success: true, status: 'subscribed' });
    }
    if (add.data?.title === 'Invalid Resource') {
      // Mailchimp rejected the address itself (for example, it looks fake).
      return res.status(400).json({ error: 'email' });
    }
    if (add.data?.title !== 'Member Exists') {
      logMc('add', add);
      return res.status(502).json({ error: 'server' });
    }

    // 2. Existing contact: look them up and branch on their status.
    const member = await mc(`/members/${hash}`, 'GET');
    if (!ok(member.status)) {
      logMc('lookup', member);
      return res.status(502).json({ error: 'server' });
    }
    const current: string | undefined = member.data?.status;

    switch (current) {
      case 'subscribed':
        return subscribedOrServerError();

      case 'archived':
      case 'transactional': {
        // They've just opted in on this form, so add them back as subscribed.
        const r = await mc(`/members/${hash}`, 'PATCH', { status: 'subscribed', merge_fields: mergeFields });
        if (!ok(r.status)) { logMc('resubscribe', r); return res.status(502).json({ error: 'server' }); }
        return subscribedOrServerError();
      }

      case 'unsubscribed':
      case 'cleaned':
      case 'pending': {
        // Mailchimp doesn't let us quietly resubscribe someone who unsubscribed
        // or bounced. Setting "pending" sends Mailchimp's own confirmation email.
        const r = await mc(`/members/${hash}`, 'PATCH', { status: 'pending', merge_fields: mergeFields });
        if (!ok(r.status)) {
          logMc('pending', r);
          // A cleaned (bounced) address can be refused here: that's an address problem.
          if (current === 'cleaned' && r.status === 400) return res.status(400).json({ error: 'email' });
          return res.status(502).json({ error: 'server' });
        }
        // Tag now, so they're in the right segment once they confirm.
        if (!(await applyTags())) return res.status(502).json({ error: 'server' });
        return res.status(200).json({ success: true, status: 'pending' });
      }

      default:
        console.error('Mailchimp lookup returned an unexpected status:', current ?? 'none');
        return res.status(502).json({ error: 'server' });
    }
  } catch (err: any) {
    console.error('Subscribe exception:', err?.message ?? err);
    return res.status(502).json({ error: 'server' });
  }
}
