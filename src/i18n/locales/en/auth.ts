export default {
  email: 'Email',
  password: 'Password',
  passwordMissing: 'Enter your password.',
  checkEmail: 'Check your email',
  haveAccount: 'Already have an account? <link>Log in</link>',
  login: {
    title: 'Log in',
    description: 'Good to see you again. Your seat’s still warm.',
    accountDeleted: 'Your account has been deleted.',
    accountGone: 'This account has been deleted, so you’ve been logged out on this device.',
    newHere: 'First time here? <link>Create an account</link>',
    linkFailed:
      'That confirmation link has expired or has already been used. Try logging in. If your email still needs confirming, you can ask for a new link here.',
    forgotPassword: 'Forgotten your password?',
    submit: 'Log in',
    submitting: 'Logging in…',
  },
  register: {
    documentTitle: 'Create account',
    title: 'Create your account',
    description: 'To play, you must be {age} or over.',
    confirmation: 'Password confirmation',
    dateOfBirth: 'Date of birth',
    dateOfBirthHint:
      'We only use this for a self-declared age check. It isn’t an identity check, and we don’t keep your date of birth.',
    ageConfirmed: 'I confirm that I’m at least {age} years old.',
    ageNotConfirmed: 'Confirm that you’re at least {age} to create an account.',
    submit: 'Create account',
    submitting: 'Creating account…',
  },
  confirmationSent: {
    description: 'Just one more step and you can play.',
    openLink:
      'Find the email we sent to <email>{email}</email> and open its link to finish creating your account.',
    notFound:
      'If you can’t find it, look in your spam folder. If you already have an account with that email, we didn’t send anything: log in or reset your password.',
    invitationWaiting:
      'Your invitation will wait in this tab. If it gets lost, open the invitation link again after logging in.',
    resetPassword: 'Reset password',
  },
  resendConfirmation: {
    sent: 'If your email still needs confirming, a new link is on its way. Only the latest one works.',
    send: 'Send a new link',
    wait: {
      one: 'You can ask for another in {count} second.',
      other: 'You can ask for another in {count} seconds.',
    },
  },
  forgotPassword: {
    documentTitle: 'Forgotten password',
    title: 'Forgotten your password?',
    description: 'Enter your email and we’ll send you a link to choose a new one.',
    submit: 'Send link',
    submitting: 'Sending…',
    backToLogin: 'Back to login',
    sentDescription: 'The link to create a new password is on its way.',
    sent: 'If there’s an account with <email>{email}</email>, we’ve sent a link to choose a new password. If you can’t find it, look in your spam folder.',
  },
  resetPassword: {
    documentTitle: 'Reset password',
    title: 'Choose a new password',
    description: 'You’ll use it the next time you log in.',
    newPassword: 'New password',
    confirmation: 'New password confirmation',
    submit: 'Save new password',
    cancel: 'Cancel and log out',
    changed: {
      title: 'Password changed',
      description: 'All good.',
      body: 'Your new password has been saved, and you’re now logged in to your account.',
      goToPlay: 'Go to Play',
    },
    linkFailed: {
      title: 'This link doesn’t work',
      description: 'Your password hasn’t been changed. You can ask for a new link.',
      explanation:
        'Password reset links expire after a while and only work once. Open the most recent one we sent, or ask for another.',
      otherAccount: 'If the link is for another account, log out before opening it.',
      requestNew: 'Ask for a new link',
    },
  },
  deleteAccount: {
    delete: 'Delete account',
    deleting: 'Deleting…',
    keep: 'Keep account',
    title: 'Delete your account?',
    warning:
      'This permanently erases your profile, your invitations, your rooms and your games. The people you play with lose the rooms they share with you.',
    password: 'Your password',
    passwordHint: 'So we know it’s you.',
    wrongPassword: 'That password isn’t right. Try again.',
  },
  setupNeeded: {
    documentTitle: 'Unavailable',
    devTitle: 'Setup needed',
    title: 'We’ll be right back',
    description: 'The game isn’t available right now. Try again later.',
  },
}
