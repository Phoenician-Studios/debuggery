const DEFAULT_SETTINGS = {
  theme: 'light',
  notifications: { email: true, sms: false },
  quietHours: { start: '22:00', end: '07:00' },
};

/** Settings for a newly created account, starting from the defaults. */
export function newAccountSettings() {
  const settings = { ...DEFAULT_SETTINGS }; // @fault
  // @probe shared "same notifications object as the defaults?": settings.notifications === DEFAULT_SETTINGS.notifications
  // @probe email-default "email setting in the defaults": DEFAULT_SETTINGS.notifications.email
  return settings;
}

export function turnOffEmail(settings) {
  settings.notifications.email = false;
}

export function setQuietHours(settings, start, end) {
  settings.quietHours.start = start;
  settings.quietHours.end = end;
}
