export const loadRazorpay = () => new Promise((ok, no) => {
  if (typeof window !== "undefined" && window.Razorpay) return ok();
  const s = document.createElement("script");
  s.src = "https://checkout.razorpay.com/v1/checkout.js";
  s.onload = ok;
  s.onerror = () => { s.remove(); no(new Error("Could not load the payment window. Check your connection and try again.")); };
  document.body.appendChild(s);
});
