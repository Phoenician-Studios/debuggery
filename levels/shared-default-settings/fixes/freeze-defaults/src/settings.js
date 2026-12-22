const DEFAULT_SETTINGS = Object.freeze({
  theme: 'light',
  notifications: { email: true, sms: false },
  quietHours: { start: '22:00', end: '07:00' },
});

/** Settings for a newly created account, starting from the defaults. */
export function newAccountSettings() {
  return { ...DEFAULT_SETTINGS };
}

export function turnOffEmail(settings) {
  settings.notifications.email = false;
}

export function setQuietHours(settings, start, end) {
  settings.quietHours.start = start;
  settings.quietHours.end = end;
}
