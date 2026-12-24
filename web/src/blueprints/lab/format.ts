const wholeNumber = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

export function count(value: number): string {
  return wholeNumber.format(value);
}

/**
 * Small shares keep a decimal and round up, so one just over a limit never reads as the limit
 * itself, and one that isn't zero never reads as zero.
 */
export function percent(share: number): string {
  if (share > 0 && share < 0.01) return 'under 1%';
  if (share < 0.1) return `${Math.ceil(Number((share * 1000).toFixed(6))) / 10}%`;
  return `${Math.round(share * 100)}%`;
}

/** `0.09 s` and `3.4 s`: two digits are as many as anyone compares. */
export function seconds(value: number): string {
  return `${Number(value.toFixed(value < 1 ? 2 : 1))} s`;
}

/** `19:06:12`, from seconds after a start on the hour. */
export function clockTime(startHour: number, seconds: number): string {
  const time = startHour * 3600 + Math.floor(seconds);
  return [time / 3600, (time / 60) % 60, time % 60]
    .map((part) => String(Math.floor(part)).padStart(2, '0'))
    .join(':');
}
