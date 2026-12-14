export default {
  title: 'Matches',
  description: 'Players you liked who liked you too.',
  loadFailed: 'We couldn’t load your matches. {reason}',
  unavailable: {
    title: 'Matches come with discovery',
    text: 'You see your matches while you can use discovery.',
    action: 'See discovery',
  },
  empty: {
    title: 'No matches yet',
    text: 'When someone you liked likes you too, they’ll appear here.',
    action: 'Discover players',
  },
  new: 'New',
  since: 'Matched {date}',
  open: 'View',
  openName: 'View {username}',
  back: 'All matches',
  notFound: {
    title: 'This match isn’t available any more',
    text: 'It may have been removed.',
  },
  remove: {
    label: 'Remove match',
    question: 'Remove this match? You won’t be shown to each other again.',
    confirm: 'Remove',
    keep: 'Keep',
    done: 'Match removed.',
  },
  block: {
    label: 'Block',
    question:
      'Block {username}? Your match ends, rooms you share close, and neither of you will see the other again. They aren’t told.',
    confirm: 'Block',
    keep: 'Cancel',
    done: 'You blocked {username}.',
  },
  report: 'Report',
  celebration: {
    title: 'It’s mutual!',
    text: 'You and {username} like each other.',
    view: 'See match',
    close: 'Not now',
    more: {
      one: '{count} more new match is waiting for you.',
      other: '{count} more new matches are waiting for you.',
    },
  },
}
