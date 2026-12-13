import crypto from "node:crypto";
import { q } from "./db";
import { Fail, limit } from "./http";
import { sendSms } from "./sms";
import { phoneEnabled } from "./settings";

const secret = () => {
  const s = process.env.AUTH_SECRET;
  if (s && s.length >= 24) return s;
  if (process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET must be set (24+ characters)");
  return "dev-only-secret-not-for-production";
};

const digest = (phone, code) => crypto.createHmac("sha256", secret()).update(`${phone}:${code}`).digest("hex");

export async function sendOtp(phone, ipAddr) {
  if (!phoneEnabled()) throw new Fail("Phone login is not available right now", 503);
  await limit("otp-ip:" + ipAddr, 20, 60);
  await limit("otp-phone:" + phone, 5, 60);
  const [recent] = await q("select 1 from otps where phone=$1 and sent_at > now() - interval '30 seconds'", [phone]);
  if (recent) throw new Fail("Please wait 30 seconds before asking for another code", 429);
  const code = String(crypto.randomInt(100000, 1000000));
  await q(
    `insert into otps (phone, code_hash, attempts, expires_at, sent_at) values ($1,$2,0,now()+interval '5 minutes',now())
     on conflict (phone) do update set code_hash=excluded.code_hash, attempts=0, expires_at=excluded.expires_at, sent_at=excluded.sent_at`,
    [phone, digest(phone, code)]
  );
  try {
    await sendSms(phone, code);
  } catch (e) {
    await q("delete from otps where phone=$1", [phone]);
    throw e;
  }
}

export async function checkOtp(phone, code, ipAddr) {
  await limit("otpv-ip:" + ipAddr, 30, 10);
  const [row] = await q(
    "update otps set attempts=attempts+1 where phone=$1 and expires_at > now() and attempts < 5 returning code_hash, attempts",
    [phone]
  );
  if (!row) throw new Fail("That code has expired. Ask for a new one.", 400);
  const a = Buffer.from(row.code_hash);
  const b = Buffer.from(digest(phone, code));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    throw new Fail(row.attempts >= 5 ? "Too many wrong codes. Ask for a new one." : "Wrong code. Try again.", 400);
  }
  const used = await q("delete from otps where phone=$1 and code_hash=$2 returning phone", [phone, row.code_hash]);
  if (!used.length) throw new Fail("That code has already been used.", 400);
}
