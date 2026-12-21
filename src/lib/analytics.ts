export function trackStoreEvent(
  eventName: "view_item" | "add_to_cart" | "begin_checkout" | "purchase",
  payload: Record<string, unknown>
) {
  if (typeof window === "undefined") return;
  const w = window as unknown as {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  };
  if (typeof w.gtag === "function") {
    w.gtag("event", eventName, payload);
  }
  if (typeof w.fbq === "function") {
    const fbMap: Record<string, string> = {
      view_item: "ViewContent",
      add_to_cart: "AddToCart",
      begin_checkout: "InitiateCheckout",
      purchase: "Purchase",
    };
    w.fbq("track", fbMap[eventName] || eventName, payload);
  }
}
