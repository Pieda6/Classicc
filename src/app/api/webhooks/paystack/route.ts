import { NextResponse } from "next/server";
import { isValidSigningSecretSignature, isValidWebhookSignature } from "@/lib/paystack";
import { markOrderPaid } from "@/lib/orders";

// Configure in Paystack dashboard → Developers → API configuration:
//   Live webhook URL: https://YOUR-DOMAIN/api/webhooks/paystack
//
// A webhook is trusted if either signature checks out:
//   Paystack-Signature, with PAYSTACK_WEBHOOK_SECRET (the whsec_... signing secret; a second,
//     comma-separated secret can be listed while rotating), or
//   X-Paystack-Signature (deprecated by Paystack), with PAYSTACK_SECRET_KEY.
// Even then an order is only marked paid if the amount covers its total (see markOrderPaid).
export async function POST(req: Request) {
  const signingSecrets = (process.env.PAYSTACK_WEBHOOK_SECRET ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (signingSecrets.length === 0 && !secretKey) return NextResponse.json({ error: "Not configured" }, { status: 503 });

  const raw = Buffer.from(await req.arrayBuffer()); // the exact bytes Paystack signed
  const genuine =
    isValidSigningSecretSignature(raw, req.headers.get("paystack-signature"), signingSecrets) ||
    (secretKey ? isValidWebhookSignature(raw, req.headers.get("x-paystack-signature"), secretKey) : false);
  if (!genuine) return NextResponse.json({ error: "Invalid signature" }, { status: 401 });

  let event: { event?: string; data?: { reference?: string; amount?: number; status?: string; channel?: string } };
  try {
    event = JSON.parse(raw.toString("utf8"));
  } catch {
    return NextResponse.json({ error: "Bad payload" }, { status: 400 });
  }

  if (event.event === "charge.success" && event.data?.reference && event.data.status === "success") {
    await markOrderPaid(event.data.reference, Number(event.data.amount ?? 0), event.data.channel);
  }
  return NextResponse.json({ received: true });
}
