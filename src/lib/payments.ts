import "server-only";
import { prisma } from "./db";
import { getSetting } from "./settings";

/** Paid orders an admin hasn't seen yet in Admin → Payments. Only Paystack-confirmed payments are PAID. */
export async function unseenPaymentCount() {
  const seen = await getSetting("paymentsSeenAt");
  const since = seen ? new Date(seen) : null;
  return prisma.order.count({
    where: { paymentStatus: "PAID", ...(since && !Number.isNaN(since.getTime()) && { paidAt: { gt: since } }) },
  });
}
