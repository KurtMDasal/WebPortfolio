// Your Web3Forms access key goes between the quotes. It makes the project form send to your inbox.
// This key is meant to be public.
const FORM_KEY = '59a7b5f1-9f75-4282-9832-28815a7b0c9f';

// Your projects, in the order they appear. Edit titles and notes here.
//
// id     matches the file names: assets/video/ID.mp4, assets/preview/ID.mp4 and assets/poster/ID.webp
// title  shown under the clip and in the player
// note   what it is, or better: the client, your role and the result
// secs   length of the video in seconds
// tall   true for 9:16 (short-form section), false for 16:9 (long-form section)
// who    'creator' or 'brand', used by the filter buttons in the short-form section
const WORK = [
  // Short-form. The carousel opens on the third one
  { id: 'renting', title: 'Why renting is not a waste of money', note: 'Skit with one actor in several roles', secs: 48, tall: true, who: 'creator' },
  { id: 'cleo', title: 'I hate Cleo Chat', note: 'App ad with creator footage and screen capture', secs: 32, tall: true, who: 'brand' },
  { id: 'one-in-nine', title: '1 in 9 Americans can pay you 10x more', note: 'Talking head with an animated open', secs: 12, tall: true, who: 'creator' },
  { id: 'yei', title: 'Stop holding $SEI', note: 'Motion graphic about Yei Finance', secs: 7, tall: true, who: 'brand' },
  { id: 'nfts', title: 'Missing NFTs?', note: 'Character and logo animation', secs: 6, tall: true, who: 'brand' },
  { id: 'stimulus', title: "Trump's $2,000 stimulus check?", note: 'Talking-head explainer', secs: 53, tall: true, who: 'creator' },

  // Long-form
  { id: 'finance-reaction', title: 'Reacting to finance advice', note: 'YouTube reaction with split screen and reframed clips', secs: 56, tall: false, who: 'creator' },
  { id: 'tattoo-marketing', title: 'Marketing for tattoo artists', note: 'YouTube talking head with b-roll and animated text', secs: 55, tall: false, who: 'creator' },
];

// Client reviews, copied word for word from Upwork. Longer ones are cut to their best sentence, never reworded.
// Add a line for each new one and the fan grows by itself.
//
// quote  exactly what the client wrote
// name   the client's name, or the kind of client
// job    what you made for them
// stars  the rating they gave, 1 to 5
const REVIEWS = [
  { quote: 'Working with Kurt has been an absolute game-changer for my YouTube channel. He just gets it.', name: 'Cy', job: 'YouTube channel owner', stars: 5 },
  { quote: 'Great editing and communication!', name: 'Alberta D.', job: 'Short-form comedy skits', stars: 5 },
  { quote: 'Kurt is the most professional video editor you will find.', name: 'Francesco Coni', job: 'Hired me four times', stars: 5 },
  { big: '4.7 out of 5', name: '35 client ratings', job: 'My average so far' },
  { quote: 'Kurt did an exceptional job on my project, delivering outstanding results that exceeded my expectations.', name: 'Alvinson Tio', job: 'Long-form YouTube video', stars: 5 },
  { quote: 'Top tier and always on time daily.', name: 'Daemone Taylor', job: 'YouTube recap videos', stars: 5 },
  { quote: 'His creativity and humor have elevated our projects.', name: 'YouTube client', job: 'Shorts', stars: 5 },
];
