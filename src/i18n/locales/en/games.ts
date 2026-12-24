export default {
  inviteSomeone: 'Invite someone',
  received: {
    title: 'You’ve got an invitation',
    description: 'Someone wants to play cards with you.',
  },
  play: {
    description: 'Open a room and deal the first card.',
    gameHeading: 'The game',
    gameDescription: 'A deck just for the two of you.',
  },
  rooms: {
    heading: 'Your rooms',
    description: 'Private rooms, each with one person.',
    loadFailed: 'We couldn’t load your rooms. {reason}',
    empty: 'No open rooms yet. A room opens as soon as someone accepts your invitation.',
    privateRoom: 'Private room',
    ticTacToeRoom: 'Tic-tac-toe room',
    openedAt: 'Opened {date}',
  },
  invitations: {
    title: 'Invitations',
    description: 'Invite someone to a game for two.',
    loadFailed: 'We couldn’t load your invitations. {reason}',
    created: 'Your invitation is ready. Send the link to one person.',
    cancelled: 'The invitation has been cancelled.',
    pendingHeading: 'Pending',
    pendingEmpty: 'Invitations waiting for an answer show up here.',
    pastHeading: 'Earlier',
  },
  create: {
    description:
      'You get a private link to send. It works once and lasts 24 hours. When the other person accepts, a room opens just for the two of you.',
    creating: 'Creating invitation…',
    create: 'Create invitation',
  },
  badge: {
    pending: 'Pending',
    accepted: 'Accepted',
    declined: 'Declined',
    cancelled: 'Cancelled',
    expired: 'Expired',
  },
  pending: {
    expires: 'Expires <strong>{timeLeft}</strong> ({date})',
    linkHidden:
      'To keep your invitation private, the link only shows in the tab where you created it. If you’ve lost the link, cancel this invitation and create another.',
    cancel: 'Cancel invitation',
    cancelQuestion: 'Cancel this invitation? The link will stop working.',
    confirmCancel: 'Yes, cancel',
    keep: 'Keep it',
  },
  past: {
    created: 'Created {date}',
    createdRoomClosed: 'Created {date}. Room closed.',
    openRoom: 'Open room',
  },
  share: {
    linkLabel: 'Invitation link',
    message: 'Come and play with me on {app}!',
    shareLink: 'Share link',
    copyLink: 'Copy link',
    copied: 'Copied',
    copiedStatus: 'Link copied.',
    copyFailed: 'We couldn’t copy the link. It’s selected, so you can copy it yourself.',
    // In the Android and iOS apps, where a link can't open the app from a chat or a browser.
    pasteHint: {
      friends:
        'On the other phone: open the app, go to Friends, and paste the link under “Got a link?”.',
      couples:
        'On the other phone: open the app, go to Play, then Modo Casal, and paste the link under “Got a link from your partner?”.',
    },
  },
  // Where a player pastes an invitation link they were sent (Friends).
  paste: {
    title: 'Got a link?',
    text: 'If someone sent you an invitation link, paste it here to open it.',
    label: 'Invitation link',
    open: 'Open the invitation',
    notALink: 'That doesn’t look like an invitation link. Copy the whole link and paste it again.',
  },
  invite: {
    welcome:
      'Create an account or log in to answer. Your invitation will wait here in the meantime.',
    createAccount: 'Create an account',
    logIn: 'Log in',
    incompleteTitle: 'Open your invitation link',
    incompleteDescription:
      'We couldn’t find an invitation here. Open the whole link you were sent, or ask whoever invited you for a new one.',
    backHome: 'Back to Home',
  },
  offer: {
    loadFailed: 'We couldn’t open your invitation. {reason}',
    seeInvitations: 'See your invitations',
    goToPlay: 'Go to Play',
    intro: 'Accept to open a private room. Only the two of you can get in.',
    expires: 'This invitation expires {timeLeft}.',
    opening: 'Opening your room…',
    accept: 'Accept',
    declining: 'Declining…',
    decline: 'Decline',
    endings: {
      youDeclined: {
        title: 'Invitation declined',
        description: 'No problem. They can invite you again whenever they like.',
      },
      own: {
        title: 'This invitation is yours',
        description:
          'You created this invitation, so you can’t accept it. Send the link to someone.',
      },
      missing: {
        title: 'We couldn’t find that invitation',
        description: 'Check you opened the whole link, or ask whoever invited you for a new one.',
      },
      accepted: {
        title: 'This invitation has already been used',
        description: 'Each link only works once. Ask whoever invited you for a new one.',
      },
      declined: {
        title: 'This invitation was declined',
        description: 'Changed your mind? Ask whoever invited you for a new one.',
      },
      cancelled: {
        title: 'This invitation was cancelled',
        description: 'The person who invited you cancelled the invitation. Ask them for a new one.',
      },
      expired: {
        title: 'This invitation has expired',
        description: 'Links last 24 hours. Ask whoever invited you for a new one.',
      },
    },
  },
  roomNotice: {
    accepted: 'Your invitation has been accepted.',
    goToRoom: 'Go to the room',
    notNow: 'Not now',
  },
  friends: {
    description: 'The people you play with.',
    invitationsDescription: 'Invite someone to play and see who’s answered.',
    yourInvitations: 'Your invitations',
    pendingCount: { one: '{count} pending', other: '{count} pending' },
    sendLink: 'Send a private link',
    yourFriends: 'Your friends',
    yourFriendsDescription: 'Everyone you add will show up here.',
    listDescription:
      'When someone accepts your invitation, or you accept theirs, you become friends.',
    loadFailed: 'We couldn’t load your friends. {reason}',
    empty: {
      title: 'No friends yet',
      text: 'Send someone a private link. Once they accept it, you’re friends, and they show up here.',
    },
    lastPlayed: 'Last played together on {date}',
    since: 'Friends since {date}',
    openRoom: 'Open room',
    openRoomName: 'Open room with {username}',
    inviteAgain: 'Invite again',
    inviteAgainName: 'Invite again: {username}',
    options: 'Options',
    optionsName: 'Options for {username}',
    remove: {
      label: 'Remove friend',
      question:
        'Remove {username} from your friends? You’ll come off their list too. Rooms you share stay open.',
      confirm: 'Remove',
      keep: 'Keep',
      done: '{username} is no longer on your friends list.',
    },
    block: {
      label: 'Block',
      question:
        'Block {username}? You stop being friends, rooms you share close, and neither of you will see the other again. They aren’t told.',
      confirm: 'Block',
      keep: 'Cancel',
      done: 'You blocked {username}.',
    },
    report: 'Report',
  },
}
