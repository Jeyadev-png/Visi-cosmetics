import { Fail } from "./http";
import { smsProvider } from "./settings";

export async function sendSms(phone, code) {
  const provider = smsProvider();
  if (provider === "console" && process.env.NODE_ENV !== "production") {
    console.log(`[otp] ${phone} -> ${code}`);
    return;
  }
  let res = null;
  if (provider === "msg91") {
    const url = new URL("https://control.msg91.com/api/v5/otp");
    url.searchParams.set("template_id", process.env.MSG91_TEMPLATE_ID || "");
    url.searchParams.set("mobile", "91" + phone);
    url.searchParams.set("otp", code);
    url.searchParams.set("otp_expiry", "5");
    res = await fetch(url, { method: "POST", headers: { authkey: process.env.MSG91_AUTH_KEY || "", "content-type": "application/json" }, body: "{}", signal: AbortSignal.timeout(10000) }).catch(() => null);
    if (res?.ok) {
      const body = await res.json().catch(() => ({}));
      if (body.type && body.type !== "success") res = null;
    }
  } else if (provider === "twilio") {
    const sid = process.env.TWILIO_ACCOUNT_SID || "";
    const auth = Buffer.from(`${sid}:${process.env.TWILIO_AUTH_TOKEN || ""}`).toString("base64");
    res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: "POST",
      headers: { authorization: `Basic ${auth}`, "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ To: "+91" + phone, From: process.env.TWILIO_FROM || "", Body: `Your Visi Cosmetics code is ${code}. Valid for 5 minutes.` }),
      signal: AbortSignal.timeout(10000),
    }).catch(() => null);
  }
  if (!res?.ok) throw new Fail("Could not send the code. Please try again.", 502);
}
