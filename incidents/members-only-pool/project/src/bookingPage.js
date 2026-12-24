/** The text at the top of the booking page. */
export function welcome({ poolName, waterTemperature }) {
  return `Book a lane at ${poolName}. The water is ${waterTemperature} °C today.`;
}
