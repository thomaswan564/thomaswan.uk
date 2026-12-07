# Contact form email setup

The contact form posts to the Cloudflare Pages Function at `/api/contact`.
The Function verifies the Turnstile token server-side and then sends the
message through Resend.

## Cloudflare Pages variables

Pages project → **Settings → Variables and Secrets**. Add for **Production**
(and Preview if you test there):

| Name | Required | Purpose |
| --- | --- | --- |
| `TURNSTILE_SECRET_KEY` | ✅ | Secret key matching the widget sitekey in `contact/index.html` |
| `RESEND_API_KEY` | ✅ | Resend key with send permission. Store as a **Secret** |
| `CONTACT_TO_EMAIL` | ✅ | Inbox that receives messages, e.g. `report@thomaswan.uk` |
| `CONTACT_FROM_EMAIL` | optional | Verified sender, e.g. `Website <no-reply@thomaswan.uk>`. Defaults to `onboarding@resend.dev` |

Never put any of these values in HTML or client-side JavaScript.

## Resend

1. Add the sending domain (e.g. `thomaswan.uk`) in Resend and finish DNS
   verification (SPF + DKIM).
2. Create an API key and put it in `RESEND_API_KEY` as a Secret.
3. Set `CONTACT_FROM_EMAIL` to an address on that verified domain.
   Using `onboarding@resend.dev` only works for sending to the Resend account
   owner's own address.

## Behaviour

- Honeypot field `website` must be empty (bots fill it → rejected with 400).
- Limits: name ≤ 80 chars, email ≤ 254, message ≤ 5000.
- The email is sent as **HTML + plain text**, `Reply-To` is the visitor's
  address, and the subject is `【網站聯絡】<name>`.
- Success returns `{ "ok": true, "id": "<resend-id>" }`.

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| `郵件服務尚未完成設定` (500) | One of the required variables is missing | Add the variables, then redeploy |
| `人機驗證已失效` (400) | Token expired / wrong sitekey-secret pair | Check that the sitekey and `TURNSTILE_SECRET_KEY` belong to the same widget |
| `郵件服務憑證無效` (502) | Resend rejected the API key (401/403) | Re-issue the key |
| `寄件人或收件人設定有誤` (502) | Sender domain unverified, or invalid address (400/422) | Verify the domain in Resend and match `CONTACT_FROM_EMAIL` |
| Nothing arrives | Check Resend → **Emails** log; also check spam | — |

After changing variables you must redeploy the Pages project for the Function
to pick them up.

## 收不到信？先看這幾項

1. **收件地址是什麼**：GET /api/contact 會回傳遮罩後的信箱（例如 	***@qq.com）。
   確認 CONTACT_TO_EMAIL 就是你想收信的信箱。
2. **垃圾郵件**：QQ／163 等郵箱對陌生寄件人較嚴格，先找垃圾郵件匣並設為白名單。
3. **查 Resend 記錄**：Resend Dashboard → **Emails**，可看到每封信的
   delivered / ounced / complained 狀態。用 **Sending access** 權限的 Key
   無法透過 API 查（會回 401），Dashboard 仍看得到。
4. **SPF**：	homaswan.uk 的 SPF 目前沒有包含 Resend，建議改成：
   `
   v=spf1 include:_spf.mx.cloudflare.net include:_spf.resend.com ~all
   `
   DKIM（esend._domainkey）已存在，補上 SPF 可明顯改善送達率。
5. **DMARC 重複**：_dmarc.thomaswan.uk 有兩筆 TXT，屬於無效設定，建議只保留一筆
   （=DMARC1; p=none; rua=mailto:...）。