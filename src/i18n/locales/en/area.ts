// The 18+ area and its themed experiences. The guidelines and the consent wording are drafts,
// to be reviewed before the area is switched on (docs/milestone-2/step-6).
export default {
  title: '18+ area',
  tagline: 'Private themed experiences for verified adults',
  intro:
    'Choose a theme and invite a match to a private space for the two of you. Nothing explicit: just a nicer setting to get to know each other. Every experience needs a yes from both of you.',
  link: {
    title: '18+ area',
    description: 'Private themed experiences with your matches.',
    waiting: { one: '{count} invitation for you', other: '{count} invitations for you' },
  },
  back: 'Back to matches',
  loadFailed: 'We couldn’t load the 18+ area. {reason}',
  status: {
    profile_incomplete: {
      title: 'Finish your profile first',
      text: 'Choose a username and an avatar, then come back.',
      action: 'Finish your profile',
    },
    unavailable: {
      title: 'Not open right now',
      text: 'The 18+ area isn’t available at the moment. Everything else in the game works as usual.',
    },
    restricted: {
      title: 'Not available on your account',
      text: 'Your account can’t use the 18+ area right now.',
    },
    verification_needed: {
      title: 'Your age needs to be confirmed',
      text: 'To enter, a trusted age-verification service must confirm that you’re 18 or over, with a strong check. The date of birth you gave, or a valid CPF on its own, isn’t enough, and nobody can confirm it for themselves.',
      notYet:
        'Age verification isn’t available in the app yet. When it is, you’ll be able to start it here.',
      lapsed: 'A confirmation counts for a limited time, so it may need to be renewed.',
    },
    agreement_needed: {
      title: 'Read the guidelines',
      text: 'Your age is confirmed. Read the guidelines, and agree to follow them, to enter.',
      renew: 'The guidelines have changed since you agreed. Read them again to carry on.',
      withdrawn: 'You left the 18+ area. You can come back by agreeing to the guidelines again.',
    },
  },
  eligibility: {
    title: 'Who can enter',
    items: {
      adult: 'Adults whose age has been confirmed by a trusted service, with a strong check',
      agreed: 'Who have agreed to the guidelines',
      standing: 'Whose account isn’t suspended',
    },
  },
  verified: {
    until: 'Age confirmed until {date}',
    always: 'Age confirmed',
  },
  guidelines: {
    title: 'Guidelines',
    items: {
      adults:
        'Everyone here is an adult and chose to be here. If someone seems to be under 18, report them straight away.',
      consent:
        'Each experience needs a yes from both of you, every time. A match, or an earlier yes, isn’t a yes now.',
      stop: 'Either of you can stop at any time, without giving a reason. Stopping ends it for both of you straight away.',
      kind: 'Keep it kind and non-explicit. Messages come from a set list, and nothing explicit is allowed.',
      pressure: 'Never pressure anyone, and don’t ask again after a no.',
      report: 'Report anything that worries you. Reports are private.',
    },
    version: 'Version {version}',
    agree: 'I’ve read the guidelines and agree to follow them.',
    agreeNeeded: 'Agree to the guidelines to enter.',
    enter: 'Enter the 18+ area',
  },
  privacy: {
    title: 'Your privacy',
    items: {
      preferences:
        'Your preferences are private. A match sees a theme only when you’ve both chosen it and can both enter.',
      ageCheck:
        'The app keeps the result of an age check (who did it, how, and until when), never your documents.',
      consent:
        'For each experience, the app keeps only who agreed, to which version of the notice, and when.',
      retention:
        'Experiences and their messages are deleted 90 days after they end, unless they’re part of a report.',
      leaving: 'Leaving the area ends your experiences straight away and deletes your preferences.',
    },
  },
  preferences: {
    title: 'Your preferences',
    description: 'Only you see these.',
    open: 'Open to invitations to experiences',
    openHint: 'Matches who are also in the area can invite you to the themes you choose.',
    themes: 'Themes you’d enjoy',
    save: 'Save preferences',
    saved: 'Your preferences have been saved.',
    noThemes: 'Choose at least one theme, or turn off invitations.',
  },
  themes: {
    title: 'Themes',
    activities: {
      conversation: 'Conversation',
      gestures: 'Flirt',
      cards: 'Card game',
      tic_tac_toe: 'Tic-tac-toe',
    },
    off: 'No longer offered',
  },
  experiences: {
    title: 'Your experiences',
    none: 'No experiences yet. When a match invites you, or you invite one, it appears here.',
    with: '{theme} with {username}',
    open: 'Open',
    unknownPlayer: 'A match',
    unknownTheme: 'Experience',
    loadFailed: 'We couldn’t load your experiences. {reason}',
  },
  howItWorks: {
    title: 'How it works',
    steps: {
      choose: {
        title: 'Choose your themes',
        text: 'Under “Your preferences”, tick “Open to invitations to experiences”, choose the themes you’d enjoy and save. Only you see them.',
      },
      invite: {
        title: 'Invite a match',
        text: 'Matches who are in the area too, and chose one of your themes, appear under “Matches you can invite”.',
      },
      agree: {
        title: 'Start together',
        text: 'Once you’ve both agreed, a private space opens for the two of you. Invitations to you appear under “Your experiences”.',
      },
    },
  },
  invites: {
    title: 'Matches you can invite',
    description: 'Each with the themes you’ve both chosen.',
    themes: 'Themes you’ve both chosen',
    invite: 'Invite',
    checking: 'Checking your matches…',
    checkAgain: 'Check again',
    noMatches:
      'You don’t have any matches yet. Once you match with someone, you can invite them from here.',
    notOpen:
      'First save your preferences: tick “Open to invitations to experiences” and choose at least one theme. Then the matches you can invite appear here.',
    none: 'None of your matches can be invited right now. A match appears here when they’re in the 18+ area too, open to invitations, and have chosen one of your themes.',
    more: 'Only your {count} newest matches are checked here. To invite someone else, open their page from your matches.',
    loadFailed: 'We couldn’t load your matches. {reason}',
    checkFailed: 'We couldn’t check every match. {reason}',
  },
  leave: {
    label: 'Leave the 18+ area',
    question:
      'Leave the 18+ area? Your experiences end now, invitations are withdrawn, and your preferences are deleted. You can come back later.',
    confirm: 'Leave',
    keep: 'Stay',
    done: 'You left the 18+ area.',
  },
  option: {
    name: 'Themed experience',
    description: 'A private space for the two of you in the 18+ area, with a theme you both chose.',
    choose: 'Choose a theme',
    none: 'There’s no theme you can invite {username} to right now. You both need to be open to invitations, and to have chosen the same theme.',
    consentTitle: 'Before you agree',
    consent: {
      only: 'You’re agreeing to this experience only, with {username}.',
      both: '{username} has to agree too. Nothing starts until you both have.',
      leave:
        'Either of you can leave at any time, without giving a reason. Leaving ends it for both of you straight away.',
      report: 'Messages come from a set list. Report anything that makes you uncomfortable.',
    },
    agree: 'I agree to this experience with {username}.',
    agreeNeeded: 'Tick the box to agree first.',
    invite: 'Invite {username}',
    waiting: 'Waiting for {username} to answer. The invitation expires {time}.',
    withdrawRequest: 'Withdraw invitation',
    incoming: '{username} invited you to “{theme}”.',
    accept: 'Agree and start',
    decline: 'Not now',
    started: 'Your experience “{theme}” is on.',
    enter: 'Open the experience',
    leave: 'Leave the experience',
    leaveQuestion:
      'Leave this experience? It ends for both of you straight away. You don’t need to give a reason.',
    confirmLeave: 'Leave',
    keep: 'Stay',
  },
  experience: {
    title: '{theme} with {username}',
    back: 'Back to the 18+ area',
    you: 'You',
    pending: 'Waiting for {username} to agree.',
    incoming: '{username} invited you. Read below and agree to start.',
    on: 'You’re both here. Either of you can leave at any time.',
    over: 'This experience has ended.',
    gone: 'We couldn’t find this experience. It may have ended more than a day ago.',
    unavailable: 'The 18+ area isn’t available on your account right now.',
    play: 'Play together',
    safety: 'Safety',
    left: 'You left the experience. It has ended for both of you.',
  },
}
