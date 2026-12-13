export const codEnabled = () => process.env.ENABLE_COD !== "0";
export const googleEnabled = () => Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
