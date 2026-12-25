export default {
  title: 'Notifications',
  description:
    'On your phone, when there’s a new match, invitation or message. They never say who or what: only that there’s something new.',
  loadFailed: 'We couldn’t load your notifications. {reason}',
  phone: {
    web: 'Notifications come in the Android and iPhone apps. The choices below are for them.',
    notInThisBuild: 'This version of the app can’t receive notifications yet.',
    checking: 'Checking this phone…',
    on: 'On for this phone.',
    off: 'Off for this phone.',
    blocked:
      'This app’s notifications are blocked in the phone’s settings. To get them, allow the app’s notifications there.',
    turnOn: 'Turn on for this phone',
    turningOn: 'Turning on…',
    turnOff: 'Turn off for this phone',
    turningOff: 'Turning off…',
    failed: 'We couldn’t turn on notifications for this phone. Try again.',
    devices: {
      zero: 'No phone gets your notifications.',
      one: '{count} phone gets your notifications.',
      other: '{count} phones get your notifications.',
    },
  },
  kinds: {
    label: 'What to tell you about',
    hint: 'For every phone you turned them on for.',
    matches: 'New matches',
    invitations: 'Invitations: interactions, games and Modo Casal',
    messages: 'Messages',
  },
}
