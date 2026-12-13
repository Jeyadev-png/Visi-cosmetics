import { SITE } from "@/lib/content";

export const metadata = { title: "Privacy Policy" };

const h = "font-display text-lg font-semibold text-[#0A0A0A]";

export default function Privacy() {
  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-8">
      <div className="space-y-3 border-b border-neutral-200 pb-6">
        <h1 className="font-display text-3xl sm:text-5xl font-semibold">Privacy Policy</h1>
        <p className="text-xs text-neutral-500">{SITE.city}</p>
      </div>

      <div className="space-y-6 text-sm text-neutral-700 leading-relaxed">
        <div className="space-y-2">
          <h2 className={h}>1. Information Collected During Purchases</h2>
          <p>When you place an order or contact VISI Cosmetics, we collect contact and shipping information including your full name, mobile number, email address, and delivery address (house/building/street, area/locality, city, state, PIN code, and optional landmark) to process and deliver your order.</p>
        </div>
        <div className="space-y-2" id="cookies">
          <h2 className={h}>Cookies &amp; Login</h2>
          <p>We use only essential cookies. A secure session cookie keeps you logged in after you log in with your email or Google, and your bag is saved in your browser so it is still there when you return. We do not use advertising or tracking cookies. If you create an account with email, we store your name, email and a securely hashed password. If you log in with Google, we receive your name and email from Google. Log out at any time from the Account page.</p>
        </div>
        <div className="space-y-2">
          <h2 className={h}>2. Payments</h2>
          <p>Payments on our website are processed through Razorpay. Available payment methods may include UPI and other payment options enabled by our payment provider. Payment information is processed securely by the payment provider under its applicable terms and privacy policy. VISI Cosmetics receives payment status information to process and manage customer orders.</p>
        </div>
        <div className="space-y-2">
          <h2 className={h}>3. Order Updates, Delivery Partners &amp; Service Providers</h2>
          <p>We use your contact details to send order confirmations and customer support updates from {SITE.email}. Necessary shipping details are shared with delivery partners and service providers strictly to fulfill and ship your orders.</p>
        </div>
        <div className="space-y-2">
          <h2 className={h}>4. Cookies, Marketing &amp; Data Security</h2>
          <p>Essential browser storage may be used to preserve your shopping bag items during your session. Marketing communications are sent only with customer consent. We take reasonable measures to protect customer records stored for order fulfillment and accounting compliance.</p>
        </div>
        <div className="space-y-2">
          <h2 className={h}>5. Your Privacy Rights &amp; Contact</h2>
          <p>For questions about this Privacy Policy or requests concerning your personal information, please contact us at <a href={`mailto:${SITE.email}`} className="font-semibold text-[#0A0A0A] underline">{SITE.email}</a>.</p>
        </div>
      </div>
    </section>
  );
}
