import { prisma } from './prisma';

export interface PriceDropEmailOptions {
  to: string;
  userName?: string;
  productTitle: string;
  productImage: string;
  productBrand?: string;
  oldPrice: number;
  newPrice: number;
  currency?: string;
  storeName: string;
  storeLogo?: string;
  affiliateBuyUrl: string;
  compareUrl: string;
}

export interface EmailPayload {
  to: string;
  subject: string;
  title: string;
  body: string;
  html?: string;
  ctaText?: string;
  ctaLink?: string;
  metadata?: Record<string, any>;
}

/**
 * Generates responsive, high-converting HTML email template for Price Drop alerts
 */
export function generatePriceDropEmailHtml(options: PriceDropEmailOptions): { subject: string; html: string } {
  const {
    userName = 'Shopper',
    productTitle,
    productImage,
    productBrand,
    oldPrice,
    newPrice,
    currency = 'INR',
    storeName,
    storeLogo,
    affiliateBuyUrl,
    compareUrl,
  } = options;

  const savingsAmount = Math.max(0, oldPrice - newPrice);
  const discountPercent = oldPrice > 0 ? Math.round((savingsAmount / oldPrice) * 100) : 0;
  const currSymbol = currency === 'INR' ? '₹' : '$';
  const formattedOldPrice = `${currSymbol}${oldPrice.toLocaleString('en-IN')}`;
  const formattedNewPrice = `${currSymbol}${newPrice.toLocaleString('en-IN')}`;
  const formattedSavings = `${currSymbol}${savingsAmount.toLocaleString('en-IN')}`;

  const subject = `🔥 Price Drop Alert: ${productTitle.substring(0, 45)} is now ${formattedNewPrice} on ${storeName}!`;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #030712; color: #f8fafc; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 0 auto; background-color: #0f172a; border: 1px solid #1e293b; border-radius: 20px; overflow: hidden; }
    .header { background: linear-gradient(135deg, #022c22 0%, #0f172a 100%); padding: 32px 24px; text-align: center; border-bottom: 1px solid #1e293b; }
    .badge { display: inline-block; background-color: rgba(16, 185, 129, 0.2); color: #34d399; font-size: 12px; font-weight: 700; padding: 4px 12px; border-radius: 9999px; text-transform: uppercase; letter-spacing: 0.5px; border: 1px solid rgba(16, 185, 129, 0.4); }
    .content { padding: 32px 24px; }
    .product-card { background-color: #1e293b; border-radius: 16px; border: 1px solid #334155; padding: 24px; margin: 20px 0; text-align: center; }
    .product-image { max-width: 240px; max-height: 240px; object-fit: contain; border-radius: 12px; margin: 0 auto 16px auto; display: block; }
    .price-box { background: #0b1329; border: 1px solid #10b981; border-radius: 14px; padding: 18px; margin: 20px 0; text-align: center; }
    .new-price { font-size: 32px; font-weight: 900; color: #34d399; }
    .old-price { font-size: 16px; color: #94a3b8; text-decoration: line-through; margin-right: 8px; }
    .discount-pill { background-color: #10b981; color: #022c22; font-size: 13px; font-weight: 800; padding: 2px 8px; border-radius: 6px; }
    .btn-buy { display: block; background: #10b981; color: #030712 !important; font-size: 16px; font-weight: 800; text-decoration: none; text-align: center; padding: 16px 28px; border-radius: 12px; margin: 24px 0 12px 0; box-shadow: 0 4px 14px rgba(16, 185, 129, 0.4); text-transform: uppercase; letter-spacing: 0.5px; }
    .btn-compare { display: block; background: transparent; color: #cbd5e1 !important; font-size: 13px; font-weight: 600; text-decoration: none; text-align: center; padding: 10px; border: 1px solid #475569; border-radius: 10px; }
    .footer { background-color: #090d16; padding: 24px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #1e293b; }
    .affiliate-note { font-size: 11px; color: #64748b; margin-top: 16px; line-height: 1.4; }
  </style>
</head>
<body>
  <div style="padding: 24px 12px;">
    <div class="container">
      <!-- Top Header -->
      <div class="header">
        <div class="badge">🔥 Price Drop Confirmed</div>
        <h1 style="color: #ffffff; font-size: 22px; font-weight: 900; margin: 12px 0 4px 0;">PriceDrop Alert</h1>
        <p style="color: #94a3b8; font-size: 13px; margin: 0;">Verified retailer price reduction tracked for your watchlist</p>
      </div>

      <!-- Main Body -->
      <div class="content">
        <p style="font-size: 15px; color: #e2e8f0; margin-top: 0;">
          Hi <strong>${userName}</strong>,
        </p>
        <p style="font-size: 14px; color: #cbd5e1; line-height: 1.5;">
          Great news! A product you're tracking on PriceDrop just dropped in price on <strong>${storeName}</strong>.
        </p>

        <!-- Product Showcase Box -->
        <div class="product-card">
          <img src="${productImage}" alt="${productTitle}" class="product-image" />
          ${productBrand ? `<span style="font-size: 11px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px;">${productBrand}</span>` : ''}
          <h2 style="color: #ffffff; font-size: 16px; font-weight: 700; margin: 6px 0 12px 0; line-height: 1.4;">${productTitle}</h2>
          
          <!-- Pricing Block -->
          <div class="price-box">
            <div style="font-size: 12px; color: #94a3b8; text-transform: uppercase; font-weight: 600; margin-bottom: 4px;">Verified Lowest Price on ${storeName}</div>
            <div>
              <span class="old-price">${formattedOldPrice}</span>
              <span class="new-price">${formattedNewPrice}</span>
              ${discountPercent > 0 ? `<span class="discount-pill">${discountPercent}% OFF</span>` : ''}
            </div>
            ${savingsAmount > 0 ? `<div style="font-size: 13px; color: #34d399; font-weight: 700; margin-top: 6px;">You Save ${formattedSavings}!</div>` : ''}
          </div>

          <!-- Direct Affiliate Buy Button -->
          <a href="${affiliateBuyUrl}" class="btn-buy" target="_blank" rel="noopener noreferrer">
            BUY NOW ON ${storeName.toUpperCase()} →
          </a>

          <!-- Compare Alternative Stores -->
          <a href="${compareUrl}" class="btn-compare" target="_blank">
            Compare All Other Stores on PriceDrop
          </a>
        </div>

        <p style="font-size: 12px; color: #94a3b8; line-height: 1.4; text-align: center; margin-bottom: 0;">
          ⚡ <em>Prices on merchant stores can change frequently. Buy now to secure this verified price.</em>
        </p>
      </div>

      <!-- Footer & Affiliate Compliance -->
      <div class="footer">
        <p style="margin: 0 0 6px 0;"><strong>PriceDrop Inc.</strong> • Smart Price Comparison & Tracking Platform</p>
        <p style="margin: 0;">You received this alert because you tracked this item on PriceDrop.</p>
        
        <div class="affiliate-note">
          <strong>Affiliate Disclosure:</strong> When you purchase using the &quot;BUY NOW&quot; button above, PriceDrop may earn an affiliate commission from ${storeName} at zero extra cost to you.
        </div>
      </div>
    </div>
  </div>
</body>
</html>
  `;

  return { subject, html };
}

/**
 * Generates responsive, high-converting HTML email template for Account & Email Verification OTP
 */
export function generateVerificationEmailHtml(options: {
  to: string;
  userName?: string;
  code: string;
  verifyUrl: string;
  expiresMinutes?: number;
}): { subject: string; html: string } {
  const { userName = 'Shopper', code, verifyUrl, expiresMinutes = 15 } = options;
  const subject = `🔐 PriceDrop Verification Code: ${code} (Expires in ${expiresMinutes} mins)`;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #030712; color: #f8fafc; margin: 0; padding: 0; }
    .container { max-width: 580px; margin: 0 auto; background-color: #0f172a; border: 1px solid #1e293b; border-radius: 20px; overflow: hidden; }
    .header { background: linear-gradient(135deg, #064e3b 0%, #0f172a 100%); padding: 32px 24px; text-align: center; border-bottom: 1px solid #1e293b; }
    .badge { display: inline-block; background-color: rgba(16, 185, 129, 0.2); color: #34d399; font-size: 11px; font-weight: 800; padding: 4px 14px; border-radius: 9999px; text-transform: uppercase; letter-spacing: 0.8px; border: 1px solid rgba(16, 185, 129, 0.4); }
    .content { padding: 32px 24px; }
    .otp-box { background: #020617; border: 2px dashed #10b981; border-radius: 16px; padding: 24px 16px; margin: 24px 0; text-align: center; }
    .otp-code { font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace; font-size: 38px; font-weight: 900; letter-spacing: 12px; color: #34d399; margin: 8px 0; text-indent: 12px; }
    .btn-verify { display: block; background: #10b981; color: #022c22 !important; font-size: 15px; font-weight: 800; text-decoration: none; text-align: center; padding: 15px 28px; border-radius: 12px; margin: 20px 0 10px 0; box-shadow: 0 4px 14px rgba(16, 185, 129, 0.35); text-transform: uppercase; letter-spacing: 0.5px; }
    .footer { background-color: #090d16; padding: 20px 24px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #1e293b; }
    .security-note { font-size: 12px; color: #94a3b8; line-height: 1.5; margin-top: 20px; padding: 12px; background: rgba(30, 41, 59, 0.5); border-radius: 10px; border-left: 3px solid #38bdf8; }
  </style>
</head>
<body>
  <div style="padding: 24px 12px;">
    <div class="container">
      <div class="header">
        <div class="badge">🛡️ Security Verification</div>
        <h1 style="color: #ffffff; font-size: 22px; font-weight: 900; margin: 12px 0 4px 0;">Verify Your PriceDrop Account</h1>
        <p style="color: #94a3b8; font-size: 13px; margin: 0;">Confirm your email to activate price drop alerts &amp; tracking</p>
      </div>

      <div class="content">
        <p style="font-size: 15px; color: #e2e8f0; margin-top: 0;">
          Hi <strong>${userName}</strong>,
        </p>
        <p style="font-size: 14px; color: #cbd5e1; line-height: 1.5;">
          Thank you for joining PriceDrop! Use the 6-digit verification code below to verify your email address. This code is valid for <strong>${expiresMinutes} minutes</strong>.
        </p>

        <!-- OTP Code Highlight Box -->
        <div class="otp-box">
          <div style="font-size: 11px; color: #94a3b8; text-transform: uppercase; font-weight: 700; letter-spacing: 1px;">Your 6-Digit Verification Code</div>
          <div class="otp-code">${code}</div>
          <div style="font-size: 12px; color: #64748b;">Expires in ${expiresMinutes} minutes • Do not share this code</div>
        </div>

        <p style="font-size: 14px; color: #cbd5e1; text-align: center; margin: 16px 0 8px 0;">
          Or click the direct 1-click verification link below:
        </p>

        <!-- 1-Click Verification Action Button -->
        <a href="${verifyUrl}" class="btn-verify" target="_blank" rel="noopener noreferrer">
          Verify Email in 1-Click →
        </a>

        <div class="security-note">
          <strong>Security Notice:</strong> If you did not create a PriceDrop account, please disregard this email. No changes will be made to your account.
        </div>
      </div>

      <div class="footer">
        <p style="margin: 0 0 4px 0;"><strong>PriceDrop Inc.</strong> • Automated Security Notification</p>
        <p style="margin: 0;">This email was sent to ${options.to}.</p>
      </div>
    </div>
  </div>
</body>
</html>
  `;

  return { subject, html };
}

/**
 * Generates responsive HTML email template for Password Reset OTP
 */
export function generatePasswordResetEmailHtml(options: {
  to: string;
  userName?: string;
  code: string;
  resetUrl: string;
  expiresMinutes?: number;
}): { subject: string; html: string } {
  const { userName = 'Shopper', code, resetUrl, expiresMinutes = 15 } = options;
  const subject = `🔑 PriceDrop Password Reset Code: ${code}`;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #030712; color: #f8fafc; margin: 0; padding: 0; }
    .container { max-width: 580px; margin: 0 auto; background-color: #0f172a; border: 1px solid #1e293b; border-radius: 20px; overflow: hidden; }
    .header { background: linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%); padding: 32px 24px; text-align: center; border-bottom: 1px solid #1e293b; }
    .badge { display: inline-block; background-color: rgba(99, 102, 241, 0.2); color: #818cf8; font-size: 11px; font-weight: 800; padding: 4px 14px; border-radius: 9999px; text-transform: uppercase; letter-spacing: 0.8px; border: 1px solid rgba(99, 102, 241, 0.4); }
    .content { padding: 32px 24px; }
    .otp-box { background: #020617; border: 2px dashed #6366f1; border-radius: 16px; padding: 24px 16px; margin: 24px 0; text-align: center; }
    .otp-code { font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace; font-size: 38px; font-weight: 900; letter-spacing: 12px; color: #818cf8; margin: 8px 0; text-indent: 12px; }
    .btn-reset { display: block; background: #6366f1; color: #ffffff !important; font-size: 15px; font-weight: 800; text-decoration: none; text-align: center; padding: 15px 28px; border-radius: 12px; margin: 20px 0 10px 0; box-shadow: 0 4px 14px rgba(99, 102, 241, 0.35); text-transform: uppercase; letter-spacing: 0.5px; }
    .footer { background-color: #090d16; padding: 20px 24px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #1e293b; }
    .security-note { font-size: 12px; color: #fca5a5; line-height: 1.5; margin-top: 20px; padding: 12px; background: rgba(239, 68, 68, 0.1); border-radius: 10px; border-left: 3px solid #ef4444; }
  </style>
</head>
<body>
  <div style="padding: 24px 12px;">
    <div class="container">
      <div class="header">
        <div class="badge">🔑 Password Recovery</div>
        <h1 style="color: #ffffff; font-size: 22px; font-weight: 900; margin: 12px 0 4px 0;">Reset Your Password</h1>
        <p style="color: #94a3b8; font-size: 13px; margin: 0;">Identity verification for your PriceDrop account</p>
      </div>

      <div class="content">
        <p style="font-size: 15px; color: #e2e8f0; margin-top: 0;">
          Hi <strong>${userName}</strong>,
        </p>
        <p style="font-size: 14px; color: #cbd5e1; line-height: 1.5;">
          We received a request to reset your PriceDrop account password. Enter this verification code to proceed with creating your new password:
        </p>

        <!-- OTP Code Box -->
        <div class="otp-box">
          <div style="font-size: 11px; color: #94a3b8; text-transform: uppercase; font-weight: 700; letter-spacing: 1px;">Password Reset Code</div>
          <div class="otp-code">${code}</div>
          <div style="font-size: 12px; color: #64748b;">Expires in ${expiresMinutes} minutes</div>
        </div>

        <div class="security-note">
          <strong>Never share this code:</strong> If you did not request a password reset, please ignore this email or change your password immediately.
        </div>
      </div>

      <div class="footer">
        <p style="margin: 0 0 4px 0;"><strong>PriceDrop Security Team</strong></p>
        <p style="margin: 0;">Sent to ${options.to}</p>
      </div>
    </div>
  </div>
</body>
</html>
  `;

  return { subject, html };
}

/**
 * Dispatches an email via Resend API (if API key is supplied) or records in SystemLog
 */
export async function sendEmail(payload: EmailPayload): Promise<{ success: boolean; id?: string; provider?: string }> {
  const { to, subject, title, body, html, ctaText, ctaLink, metadata } = payload;
  const resendKey = process.env.RESEND_API_KEY;
  const fromAddress = process.env.EMAIL_FROM || 'PriceDrop <notifications@pricedrop.app>';

  let providerUsed = 'system-log-mock';
  let messageId = `email_${Date.now()}`;

  // If Resend API Key is supplied by the user
  if (resendKey && resendKey.startsWith('re_')) {
    try {
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [to],
          subject,
          html: html || `<p>${body}</p>`,
          text: body,
        }),
      });

      if (resendRes.ok) {
        const resendData = await resendRes.json();
        messageId = resendData.id || messageId;
        providerUsed = 'resend';
      } else {
        const errText = await resendRes.text();
        console.warn('⚠️ [EmailService] Resend API returned error, falling back to audit log:', errText);
      }
    } catch (apiErr: any) {
      console.warn('⚠️ [EmailService] Resend dispatch error:', apiErr.message);
    }
  }

  try {
    // Record in SystemLog for audit and development visibility
    await prisma.systemLog.create({
      data: {
        level: 'INFO',
        source: 'email-service',
        message: `[${providerUsed.toUpperCase()}] Dispatched email to ${to}: "${subject}"`,
        context: JSON.stringify({
          to,
          subject,
          title,
          provider: providerUsed,
          body: body.substring(0, 300),
          htmlPreview: html ? html.substring(0, 200) + '...' : undefined,
          ctaText,
          ctaLink,
          metadata,
          timestamp: new Date().toISOString(),
        }),
      },
    });

    console.log(`📧 [EmailService:${providerUsed}] Sent to: ${to} | Subject: ${subject} | Link: ${ctaLink || 'N/A'}`);
    return { success: true, id: messageId, provider: providerUsed };
  } catch (err) {
    console.error('Failed to persist email log:', err);
    return { success: true, id: messageId, provider: providerUsed };
  }
}

