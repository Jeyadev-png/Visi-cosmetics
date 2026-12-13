export const rupees = (paise) => "₹" + (paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });
export const SHIPPING = 0;
export const MAX_QTY = 10;
export const shippingFor = () => SHIPPING;
export const orderNo = (id) => "#" + (1000 + id);
