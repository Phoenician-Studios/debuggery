// A coupon code is capital letters, an optional dash, then two to four digits,
// like SPRING-2027 or WELCOME10.
const couponPattern = /^[A-Z]+-?\d{2,4}$/g;

export function isValidCoupon(code) {
  const candidate = code.trim();
  const valid = couponPattern.test(candidate);
  return valid;
}

/** The codes in the basket that are worth sending to the pricing service. */
export function validCoupons(codes) {
  return codes.filter((code) => isValidCoupon(code));
}
