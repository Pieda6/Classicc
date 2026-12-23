import "server-only";
import nodemailer from "nodemailer";
import { site } from "./site";
import { formatMoney } from "./money";
import { STATUS_LABEL } from "./constants";

type Mail = { to: string; subject: string; html: string; text: string; replyTo?: string };

let transporter: nodemailer.Transporter | null = null;

function getTransporter() {
  if (!emailConfigured()) return null;
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT || 587);
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER!, pass: (process.env.SMTP_PASS ?? "").replace(/\s+/g, "") },
    });
  }
  return transporter;
}

export async function sendMail(mail: Mail) {
  const t = getTransporter();
  if (!t) {
    console.info(`\n[email] (SMTP not configured — printing instead)\nTo: ${mail.to}\nSubject: ${mail.subject}\n\n${mail.text}\n`);
    return;
  }
  try {
    await t.sendMail({
      from: process.env.EMAIL_FROM || `${site.name} <${site.email}>`,
      ...mail,
    });
  } catch (err) {
    // Never let an email failure break checkout or auth flows.
    console.error("[email] failed to send", err);
  }
}

function escape(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#EEEBE3;font-family:Helvetica,Arial,sans-serif;color:#111">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
  <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FAF8F0;border-radius:24px;overflow:hidden">
    <tr><td style="background:#0E0E0E;color:#FAF8F0;padding:24px 32px;font-size:22px;letter-spacing:6px;font-weight:700">${site.name}</td></tr>
    <tr><td style="padding:32px">
      <h1 style="font-size:22px;margin:0 0 16px">${escape(title)}</h1>
      ${body}
    </td></tr>
    <tr><td style="padding:20px 32px;border-top:1px solid #DAD6CC;font-size:12px;color:#6B6862">
      ${[site.name, site.address, site.email].filter(Boolean).map(escape).join(" · ")}
    </td></tr>
  </table></td></tr></table></body></html>`;
}

function button(href: string, label: string) {
  return `<a href="${href}" style="display:inline-block;background:#0E0E0E;color:#FAF8F0;text-decoration:none;padding:14px 28px;border-radius:999px;font-weight:600;font-size:14px">${escape(label)}</a>`;
}

type OrderForEmail = {
  orderNumber: string;
  reference: string;
  fullName: string;
  email: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  phone: string;
  deliveryZone: string;
  subtotal: number;
  discount?: number;
  deliveryFee: number;
  total: number;
  items: { name: string; size: string; color: string; quantity: number; unitPrice: number }[];
};

export async function sendOrderConfirmation(order: OrderForEmail) {
  const rows = order.items
    .map(
      (i) => `<tr>
        <td style="padding:10px 0;border-bottom:1px solid #DAD6CC">${escape(i.name)}<br><span style="color:#6B6862;font-size:12px">${escape(i.color)} · ${escape(i.size)} · Qty ${i.quantity}</span></td>
        <td align="right" style="padding:10px 0;border-bottom:1px solid #DAD6CC">${formatMoney(i.unitPrice * i.quantity)}</td>
      </tr>`,
    )
    .join("");
  const html = layout(
    `Thank you, ${order.fullName.split(" ")[0]}! Your order is confirmed.`,
    `<p style="color:#6B6862;margin:0 0 20px">Order <strong style="color:#111">${order.orderNumber}</strong> has been paid and is now being prepared.</p>
     <table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px">${rows}
       <tr><td style="padding:8px 0;color:#6B6862">Subtotal</td><td align="right">${formatMoney(order.subtotal)}</td></tr>
       ${order.discount ? `<tr><td style="padding:8px 0;color:#6B6862">Discount</td><td align="right">−${formatMoney(order.discount)}</td></tr>` : ""}
       <tr><td style="padding:8px 0;color:#6B6862">Delivery (${escape(order.deliveryZone)})</td><td align="right">${order.deliveryFee ? formatMoney(order.deliveryFee) : "Free"}</td></tr>
       <tr><td style="padding:8px 0;font-weight:700">Total paid</td><td align="right" style="font-weight:700">${formatMoney(order.total)}</td></tr>
     </table>
     <p style="margin:24px 0 8px;font-weight:700">Delivering to</p>
     <p style="margin:0 0 24px;color:#6B6862">${escape(order.fullName)}<br>${escape(order.line1)}${order.line2 ? "<br>" + escape(order.line2) : ""}<br>${escape(order.city)}, ${escape(order.state)}<br>${escape(order.phone)}</p>
     ${button(`${site.url}/checkout/verify?reference=${encodeURIComponent(order.reference)}`, "View your order")}`,
  );
  const text = [
    `Thank you for your order ${order.orderNumber}.`,
    ...order.items.map((i) => `- ${i.name} (${i.color}, ${i.size}) x${i.quantity}: ${formatMoney(i.unitPrice * i.quantity)}`),
    `Subtotal: ${formatMoney(order.subtotal)}`,
    ...(order.discount ? [`Discount: −${formatMoney(order.discount)}`] : []),
    `Delivery: ${order.deliveryFee ? formatMoney(order.deliveryFee) : "Free"}`,
    `Total paid: ${formatMoney(order.total)}`,
    `Delivering to: ${order.fullName}, ${order.line1}, ${order.city}, ${order.state}`,
  ].join("\n");
  await sendMail({ to: order.email, subject: `Order confirmed — ${order.orderNumber}`, html, text });

  await sendPaymentAlert(order);
}

/** Who gets told about each confirmed payment: STORE_NOTIFY_EMAIL (comma-separated) or the store email. */
export function paymentAlertRecipients() {
  return (process.env.STORE_NOTIFY_EMAIL || site.email)
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);
}

/** Email sends only once the server, the account and its password (a Gmail app password) are all set. */
export function emailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

/** Sent to the store only after Paystack has confirmed the money was received. */
async function sendPaymentAlert(order: OrderForEmail & { paymentChannel?: string | null }) {
  const to = paymentAlertRecipients();
  if (to.length === 0) return;
  const items = order.items
    .map((i) => `<li style="margin:0 0 6px">${escape(i.name)} <span style="color:#6B6862">(${escape(i.color)}, ${escape(i.size)}) × ${i.quantity}</span></li>`)
    .join("");
  const html = layout(
    `Payment received: ${formatMoney(order.total)}`,
    `<p style="color:#6B6862;margin:0 0 20px">Paystack has confirmed payment for order <strong style="color:#111">${order.orderNumber}</strong>.</p>
     <p style="margin:0 0 6px;font-weight:700">Items</p>
     <ul style="margin:0 0 20px;padding-left:18px">${items}</ul>
     <p style="margin:0 0 6px;font-weight:700">Customer</p>
     <p style="margin:0 0 20px;color:#6B6862">${escape(order.fullName)}<br>${escape(order.phone)}<br>${escape(order.email)}</p>
     <p style="margin:0 0 6px;font-weight:700">Deliver to</p>
     <p style="margin:0 0 24px;color:#6B6862">${escape(order.line1)}${order.line2 ? "<br>" + escape(order.line2) : ""}<br>${escape(order.city)}, ${escape(order.state)}</p>
     ${button(`${site.url}/admin/payments`, "Open payments")}`,
  );
  const text = [
    `Payment received: ${formatMoney(order.total)} for order ${order.orderNumber} (confirmed by Paystack).`,
    ...order.items.map((i) => `- ${i.name} (${i.color}, ${i.size}) x${i.quantity}`),
    `Customer: ${order.fullName}, ${order.phone}, ${order.email}`,
    `Deliver to: ${order.line1}${order.line2 ? ", " + order.line2 : ""}, ${order.city}, ${order.state}`,
    `${site.url}/admin/payments`,
  ].join("\n");
  await sendMail({ to: to.join(", "), replyTo: order.email, subject: `Paid: ${formatMoney(order.total)} — order ${order.orderNumber}`, html, text });
}

export async function sendOrderStatusUpdate(order: { orderNumber: string; reference: string; email: string; fullName: string; status: string }) {
  const label = STATUS_LABEL[order.status] ?? order.status;
  const messages: Record<string, string> = {
    PROCESSING: "We're preparing your items for dispatch.",
    SHIPPED: "Your order is on its way. Our delivery partner will contact you shortly.",
    DELIVERED: "Your order has been delivered. We hope you love it!",
    CANCELLED: "Your order has been cancelled. If you were charged, a refund will be processed to your original payment method.",
  };
  await sendMail({
    to: order.email,
    subject: `Your order ${order.orderNumber} is ${label.toLowerCase()}`,
    html: layout(`Order ${order.orderNumber}: ${label}`, `<p style="color:#6B6862">${messages[order.status] ?? "Your order status has changed."}</p>${button(`${site.url}/checkout/verify?reference=${encodeURIComponent(order.reference)}`, "Track your order")}`),
    text: `Hi ${order.fullName}, your order ${order.orderNumber} is now: ${label}. ${messages[order.status] ?? ""}`,
  });
}

export async function sendPasswordReset(to: string, name: string, link: string) {
  await sendMail({
    to,
    subject: `Reset your ${site.name} password`,
    html: layout("Reset your password", `<p style="color:#6B6862">Hi ${escape(name)}, we received a request to reset your password. This link expires in 1 hour.</p>${button(link, "Choose a new password")}<p style="color:#6B6862;font-size:12px;margin-top:24px">If you didn't request this, you can ignore this email.</p>`),
    text: `Hi ${name}, reset your password using this link (valid for 1 hour): ${link}`,
  });
}

export async function sendVerificationCode(to: string, name: string, code: string) {
  await sendMail({
    to,
    subject: `${code} is your ${site.name} code`,
    html: layout(
      "Confirm your email",
      `<p style="color:#6B6862">Hi ${escape(name.split(" ")[0])}, enter this code on the ${site.name} website to finish creating your account.</p>
       <p style="font-size:34px;font-weight:700;letter-spacing:10px;margin:24px 0">${code}</p>
       <p style="color:#6B6862;font-size:12px">The code works for 15 minutes. If you didn't sign up, you can ignore this email.</p>`,
    ),
    text: `Hi ${name}, your ${site.name} code is ${code}. It works for 15 minutes. If you didn't sign up, ignore this email.`,
  });
}

export async function sendWelcome(to: string, name: string) {
  await sendMail({
    to,
    subject: `Welcome to ${site.name}`,
    html: layout(`Welcome, ${name.split(" ")[0]}.`, `<p style="color:#6B6862">Your account is ready. Save addresses, check out faster and follow every order from your account.</p>${button(`${site.url}/shop`, "Start shopping")}`),
    text: `Welcome to ${site.name}, ${name}! Start shopping at ${site.url}/shop`,
  });
}

export async function sendContactMessage(input: { name: string; email: string; subject: string; message: string }) {
  const to = process.env.STORE_NOTIFY_EMAIL || site.email;
  await sendMail({
    to,
    replyTo: input.email,
    subject: `[Contact] ${input.subject}`,
    html: layout(`Message from ${input.name}`, `<p style="white-space:pre-wrap">${escape(input.message)}</p><p style="color:#6B6862">${escape(input.email)}</p>`),
    text: `From ${input.name} <${input.email}>\n\n${input.message}`,
  });
}
