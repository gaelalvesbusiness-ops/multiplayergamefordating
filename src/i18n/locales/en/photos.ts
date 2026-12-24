// View-once photos, on Verdade ou Desafio's wheel, and the private camera.
export default {
  consent: {
    title: 'View-once photos',
    intro:
      'The wheel can ask for a photo: whoever spun takes it and sends it, and the other person sees it only once. It’s only on this game’s wheel if you both agree.',
    points: {
      once: 'The photo opens once, and isn’t saved on anyone’s device.',
      kept: 'Once opened, it’s kept for 10 minutes, hidden from you both, so it can be reported. Then it’s deleted.',
      unopened: 'If nobody opens it, it’s deleted after 24 hours.',
      reports: 'A reported photo is kept for the moderation team until the report is reviewed.',
      screenshots:
        'Nobody can stop a screenshot, or another device’s camera. Only send what you wouldn’t mind someone keeping.',
      ordinary:
        'Ordinary photos only: nothing intimate, and nobody else in it without their permission.',
      withdraw: 'You can change your mind at any time: photos still waiting are deleted.',
    },
    checkbox: 'I’ve read this and agree to send and receive view-once photos in this game.',
    agree: 'Agree to photos',
    withdraw: 'No more photos',
    on: 'Photos are on this game’s wheel.',
    youAgreed: 'You agreed to photos.',
    partnerAgreed: '{username} agreed to photos.',
    waitingPartner: 'Waiting for {username} to agree.',
    ageCheck:
      'Photos need an age check, which isn’t available to you yet. Until then, they stay off the wheel.',
  },
  turn: {
    waiting: '{username} is taking a photo for you.',
    openCamera: 'Open the camera',
    choose: 'Choose a photo',
    private:
      'The camera is the app’s: nothing is saved on your device, and nothing leaves it until you send.',
    metadata:
      'Before it leaves, the photo becomes a new picture, without its location, date or camera details.',
    preview: 'This is how {username} will see it, only once.',
    previewAlt: 'The photo you’re about to send',
    send: 'Send the photo',
    retake: 'Take another',
    chooseAnother: 'Choose another',
    cancel: 'Cancel',
    cameraLost: 'The camera stopped. Open it again, or choose a photo.',
    noCamera:
      'The app’s camera can’t open here. You can choose a photo, or take one with your device’s camera.',
    cameraDenied:
      'The app wasn’t allowed to use the camera. You can allow it in the browser’s or the phone’s settings, or choose a photo.',
    unreadable: 'We couldn’t read that photo. Try another.',
    tooLarge: 'That photo is too large. Try another.',
  },
  camera: {
    label: 'The app’s camera',
    on: 'Camera on',
    starting: 'Turning the camera on…',
    take: 'Take the photo',
    switch: 'Switch camera',
    close: 'Close the camera',
  },
  list: {
    heading: 'Photos in this game',
    fromThem: '{username} sent a photo',
    fromYou: 'Your photo for {username}',
    statuses: {
      waiting: 'Waiting to be opened',
      opened: 'Opened',
      declined: 'Declined',
      expired: 'Expired',
      removed: 'Deleted',
    },
    until: 'Can be opened until {date}',
    open: 'See the photo, once',
    openHint: 'It opens only once. If you leave the screen or the app, it closes for good.',
    decline: 'Decline',
    unsend: 'Delete the photo',
    report: 'Report the photo',
    reported: 'You reported this photo. The moderation team will review it.',
    alreadyOpened: 'That photo has already been opened.',
  },
  viewer: {
    title: 'Photo from {username}',
    alt: 'View-once photo from {username}',
    once: 'This is the only time. Once you close it, it’s gone.',
    screenshots: 'Screenshots can’t be prevented. Respect the person who sent it.',
    close: 'Close the photo',
    report: 'Report',
  },
  // The camera check screen, in the development server and the camera test build only.
  check: {
    title: 'Camera check',
    intro: 'Test builds only. The photo stays on this screen: nothing is sent or saved.',
    link: 'Camera check (test build)',
    where: 'Running in: {platform}',
    platforms: { web: 'a browser', android: 'the Android app', ios: 'the iOS app' },
    allowed: 'Camera allowed on this page: {answer}',
    yes: 'yes',
    no: 'no',
    log: 'What happened',
    on: 'Camera on ({facing}). Cameras on this device: {count}.',
    off: 'Camera off.',
    facings: { user: 'front', environment: 'back' },
    previewNote: 'Nobody will see this photo: the check only looks at what would be sent.',
    send: 'Check it, without sending',
    result: 'Ready to send: {width} × {height}, {size} KB, no metadata. Nothing was sent.',
    failed: 'This photo wouldn’t pass the server’s check.',
  },
  leftOut: {
    turn: 'View-once photos aren’t in this app. Skip this turn.',
  },
}
