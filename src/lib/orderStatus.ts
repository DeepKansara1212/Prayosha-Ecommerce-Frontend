import type { Order } from "@/api/orders.api";

const IN_TRANSIT_SHIPPING_STATUSES = new Set([
  "intransit",
  "outfordelivery",
  "attemptfail",
]);

export function isOrderInTransit(
  order: Pick<Order, "status" | "shippingStatus">,
): boolean {
  const normalizedShippingStatus = order.shippingStatus
    ?.replace(/[^a-z]/gi, "")
    .toLowerCase();

  return (
    order.status === "shipped" ||
    IN_TRANSIT_SHIPPING_STATUSES.has(normalizedShippingStatus ?? "")
  );
}
