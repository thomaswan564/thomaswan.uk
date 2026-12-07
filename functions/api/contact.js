/**
 * /api/contact
 *    POST → Turnstile 驗證 → Resend 寄信 → 回傳追蹤編號與投遞狀態
 *    GET  → 自我診斷（環境變數是否齊全、寄件網域驗證狀態）
 *
 * 環境變數（Cloudflare Pages → Settings → Variables and Secrets）：
 *   TURNSTILE_SECRET_KEY   Turnstile 密鑰（必填）
 *   RESEND_API_KEY         Resend API Key（必填，Secret）
 *   CONTACT_TO_EMAIL       收件信箱（必填）
 *   CONTACT_FROM_EMAIL     寄件人（選填，需為 Resend 已驗證網域）
 */

const MAX = { name: 80, email: 254, message: 5000 };

/* ============================ POST ============================ */

export async function onRequestPost(context) {
  const { request, env } = context;

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: '請求格式無效' }, 400);
  }

  const name = str(body.name);
  const email = str(body.email);
  const message = str(body.message);
  const captchaToken = str(body.captchaToken);
  const honeypot = str(body.website);

  if (honeypot) return json({ error: '送出失敗，請稍後再試' }, 400);

  if (!name || name.length > MAX.name) return json({ error: '請填寫姓名（最多 80 字）' }, 400);
  if (!isEmail(email) || email.length > MAX.email) return json({ error: '請填寫有效的 Email' }, 400);
  if (!message || message.length > MAX.message) return json({ error: '請填寫訊息內容（最多 5000 字）' }, 400);
  if (!captchaToken) return json({ error: '請完成人機驗證' }, 400);

  const missing = ['TURNSTILE_SECRET_KEY', 'RESEND_API_KEY', 'CONTACT_TO_EMAIL'].filter((k) => !env[k]);
  if (missing.length) {
    console.error('[contact] missing env:', missing.join(', '));
    return json({ error: '郵件服務尚未完成設定', missing }, 500);
  }

  // ---------- Turnstile ----------
  let captcha;
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        secret: env.TURNSTILE_SECRET_KEY,
        response: captchaToken,
        remoteip: request.headers.get('CF-Connecting-IP') || undefined
      })
    });
    captcha = await res.json();
  } catch (e) {
    console.error('[contact] turnstile request failed:', e && e.message);
    return json({ error: '人機驗證暫時無法使用，請稍後再試' }, 502);
  }

  if (!captcha || !captcha.success) {
    return json({ error: '人機驗證已失效，請重新驗證' }, 400);
  }

  // ---------- 寄信 ----------
  const to = env.CONTACT_TO_EMAIL;
  const from = env.CONTACT_FROM_EMAIL || '網站聯絡表單 <onboarding@resend.dev>';
  const subject = `【網站聯絡】${name}`;
  const ip = request.headers.get('CF-Connecting-IP') || '未知';
  const ua = (request.headers.get('User-Agent') || '').slice(0, 200);
  const time = new Date().toLocaleString('zh-HK', { timeZone: 'Asia/Hong_Kong' });

  const text = [`姓名：${name}`, `Email：${email}`, `時間：${time}`, `IP：${ip}`, '', '訊息內容：', message].join('\n');

  const html = `<!doctype html>
<html lang="zh-Hant"><body style="margin:0;padding:24px;background:#f5f5f7;font-family:-apple-system,'Segoe UI','PingFang TC','Microsoft JhengHei',sans-serif;color:#1d1d1f">
  <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:16px;padding:24px;border:1px solid #e5e5ea">
    <h2 style="margin:0 0 16px;font-size:18px">網站聯絡表單</h2>
    <table style="width:100%;font-size:14px;line-height:1.7;border-collapse:collapse">
      <tr><td style="color:#6e6e73;width:72px;padding:4px 0">姓名</td><td style="padding:4px 0">${esc(name)}</td></tr>
      <tr><td style="color:#6e6e73;padding:4px 0">Email</td><td style="padding:4px 0"><a href="mailto:${esc(email)}" style="color:#0071e3">${esc(email)}</a></td></tr>
      <tr><td style="color:#6e6e73;padding:4px 0">時間</td><td style="padding:4px 0">${esc(time)}</td></tr>
      <tr><td style="color:#6e6e73;padding:4px 0">IP</td><td style="padding:4px 0">${esc(ip)}</td></tr>
    </table>
    <hr style="border:0;border-top:1px solid #e5e5ea;margin:16px 0" />
    <div style="font-size:15px;line-height:1.75;white-space:pre-wrap">${esc(message)}</div>
    <p style="margin:20px 0 0;font-size:12px;color:#86868b">由 thomaswan.uk 聯絡表單送出 · ${esc(ua)}</p>
  </div>
</body></html>`;

  let resend;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ from, to: [to], reply_to: email, subject, text, html })
    });

    const raw = await res.text();
    if (!res.ok) {
      console.error('[contact] resend failed', res.status, raw.slice(0, 500));
      let hint = '郵件發送失敗，請稍後再試';
      if (res.status === 401 || res.status === 403) hint = '郵件服務憑證無效，請聯絡站長';
      if (res.status === 422 || res.status === 400) hint = '寄件人或收件人設定有誤，請聯絡站長';
      return json({ error: hint, resendStatus: res.status }, 502);
    }

    resend = JSON.parse(raw || '{}');
  } catch (e) {
    console.error('[contact] resend request error:', e && e.message);
    return json({ error: '郵件服務暫時無法使用，請稍後再試' }, 502);
  }

  // ---------- 投遞狀態 ----------
  const id = resend && resend.id ? resend.id : null;
  let delivery = null;

  if (id) {
    try {
      const st = await fetch('https://api.resend.com/emails/' + id, {
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY}` }
      });
      if (st.ok) {
        const info = await st.json();
        delivery = info.last_event || info.status || null;
      }
    } catch (e) {
      console.error('[contact] fetch delivery status failed:', e && e.message);
    }
  }

  console.log('[contact] sent', JSON.stringify({ id, delivery, to }));

  if (delivery === 'bounced' || delivery === 'failed' || delivery === 'complained') {
    return json(
      { error: '郵件被退信或投遞失敗，請確認收件信箱是否正確（追蹤編號 ' + id + '）', id, delivery },
      502
    );
  }

  return json({ ok: true, id, delivery, from, to });
}

/* ============================ GET：診斷 ============================ */

export async function onRequestGet(context) {
  const env = (context && context.env) || {};
  const out = {
    ok: true,
    vars: {
      TURNSTILE_SECRET_KEY: Boolean(env.TURNSTILE_SECRET_KEY),
      RESEND_API_KEY: Boolean(env.RESEND_API_KEY),
      CONTACT_TO_EMAIL: Boolean(env.CONTACT_TO_EMAIL),
      CONTACT_FROM_EMAIL: Boolean(env.CONTACT_FROM_EMAIL)
    }
  };

  const fromAddr = env.CONTACT_FROM_EMAIL || 'onboarding@resend.dev';
  if (env.CONTACT_TO_EMAIL) out.to = maskEmail(env.CONTACT_TO_EMAIL);
  out.from = maskEmail(fromAddr);

  if (!env.RESEND_API_KEY) return json(out);

  try {
    const res = await fetch('https://api.resend.com/domains', {
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}` }
    });

    if (!res.ok) {
      out.domain = { error: 'Resend HTTP ' + res.status };
      return json(out);
    }

    const data = await res.json();
    const dom = domainOf(fromAddr);
    const hit = (data.data || []).find((d) => d.name === dom);

    out.domain = hit ? { name: dom, status: hit.status, region: hit.region || null } : { name: dom, status: 'not_found' };
    out.domains = (data.data || []).map((d) => ({ name: d.name, status: d.status }));
  } catch (e) {
    out.domain = { error: (e && e.message) || 'unknown' };
  }

  return json(out);
}

/* ============================ helpers ============================ */

function str(v) {
  return typeof v === 'string' ? v.trim() : '';
}

function isEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
}

function esc(v) {
  return String(v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function maskEmail(addr) {
  const s = String(addr || '');
  const m = s.match(/<([^>]+)>/);
  const target = m ? m[1] : s;
  const at = target.lastIndexOf('@');
  if (at < 1) return '(invalid)';
  return target.charAt(0) + '***@' + target.slice(at + 1);
}

function domainOf(addr) {
  const s = String(addr || '');
  const m = s.match(/<([^>]+)>/);
  const target = m ? m[1] : s;
  const at = target.lastIndexOf('@');
  return at >= 0 ? target.slice(at + 1).trim() : '';
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}
