// The consent notice for the AI companion. DRAFT WORDING: it must be approved by the project's
// lawyer before a real AI provider is switched on (docs/milestone-2/step-5/ai-consent.md).
//
// Its version is AI_CONSENT_VERSION (src/services/companion.ts). When the wording changes, change
// it in all three languages, give it a new version there, deploy the app, then set
// private.ai_settings.consent_version to the same version: every player is asked again.
export default {
  title: 'Before you talk with Rubi',
  intro: 'Please read how talking with Rubi works. Nothing you write is sent until you agree.',
  renew: 'Something has changed since you last agreed. Please read this again.',
  withdrawn: 'You withdrew your consent. To talk with Rubi again, read this and agree.',
  sections: {
    ai: {
      heading: 'Rubi is an AI',
      text: 'Rubi is artificial intelligence, not a person or a player. Its replies are written by a computer, and can be wrong.',
    },
    provider: {
      heading: 'Who writes the replies',
      anthropic:
        'Your messages are sent to Anthropic, PBC, a company in the United States, whose AI, Claude, writes Rubi’s replies. Anthropic doesn’t use them to train its models. It keeps them for up to 30 days, or up to 2 years if they’re flagged for breaking its rules.',
      mock: 'Test environment: the replies are fixed test replies, written by this app. Nothing is sent to an AI service, and agreeing here counts for testing only.',
    },
    sent: {
      heading: 'What is sent',
      text: 'Each message you write, with up to the last 12 messages of the same conversation, and Rubi’s instructions. Never your name, username, email, age, country, profile or account. Messages with personal details are stopped before they’re sent.',
    },
    kept: {
      heading: 'What is kept',
      text: 'Your conversations are stored in this app so you can read them again: up to 20, each deleted a year after its last message. If you report a reply, a copy of it is kept for our moderators.',
    },
    deleting: {
      heading: 'Deleting',
      text: 'You can delete one conversation, or all of them, at any time on this page. Deleting your account deletes them too.',
    },
    rules: {
      heading: 'Rules',
      text: 'For adults only. Up to {perMinute} messages a minute and {perDay} a day, of up to {length} characters each. Nothing sexual, no personal details, and no attempts to change Rubi’s instructions. Rubi can’t help in an emergency, and doesn’t give medical, legal, financial or mental-health advice.',
    },
    withdraw: {
      heading: 'If you change your mind',
      text: 'You can withdraw your consent at any time on this page. Then nothing more is sent, and you can still read and delete your conversations.',
    },
  },
  toProvider: {
    anthropic: 'to Anthropic',
    mock: 'to the test provider',
  },
  statement:
    'By pressing “I agree”, you agree that your messages are sent {toProvider} to write Rubi’s replies, as described above.',
  agree: 'I agree',
  notNow: 'Not now',
  outdatedApp:
    'This version of the app can’t show the current terms for talking with Rubi. Update the app to carry on.',
  withdrawAction: {
    label: 'Withdraw my consent',
    question:
      'Stop sending your messages {toProvider}? You can still read and delete your conversations.',
    confirm: 'Withdraw',
    done: 'Consent withdrawn. Nothing more is sent.',
  },
}
