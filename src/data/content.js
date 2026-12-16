// ── Edit everything below to customize your site ──────────────────────────

import montereyDippinDots from '../assets/gallery/monterey-dippin-dots.jpg'
import beachDunes from '../assets/gallery/beach-dunes.jpg'
import morroBay from '../assets/gallery/morro-bay.jpg'
import lunchSelfie from '../assets/gallery/lunch-selfie.jpg'

export const couple = {
  partnerOne: 'Ava',
  partnerTwo: 'Kennion',
  date: 'Saturday, June 26, 2027',
  time: '3 PM – 8 PM',
  isoDate: '2027-06-26',
  venue: 'Highlands House',
  location: 'Ben Lomond, CA',
}

// SoundCloud playlist the record player plays (through SoundCloud's embed widget,
// so no API keys or auth are required). Must be a public track or set URL.
export const playlistUrl = 'https://soundcloud.com/user-854286199/sets/ava-kennion'

// Optional: a YouTube playlist link (anything with ?list=…). When set, the record plays this
// instead of SoundCloud and shows the video on a record sleeve while it plays.
// Tip: "Artist - Topic" uploads embed far more reliably than official music videos,
// which labels often block from other sites (those get skipped automatically).
export const youTubePlaylistUrl = ''

export const gallery = [
  { src: montereyDippinDots, alt: 'Ava and Kennion sharing Dippin’ Dots by the water in Monterey' },
  { src: beachDunes, alt: 'Ava and Kennion in sweaters in front of the sand dunes' },
  { src: morroBay, alt: 'Ava and Kennion on the harbor walk with Morro Rock behind them' },
  { src: lunchSelfie, alt: 'Ava and Kennion laughing over lunch' },
  { src: null, alt: 'Add a photo' },
  { src: null, alt: 'Add a photo' },
  { src: null, alt: 'Add a photo' },
  { src: null, alt: 'Add a photo' },
  { src: null, alt: 'Add a photo' },
]
// To add a real photo: put it in src/assets/gallery, import it at the top of this file
// (e.g. `import photo1 from '../assets/gallery/photo1.jpg'`) and set `src: photo1` above.

// Zola universal registry: one link covers gifts from any store plus cash and honeymoon funds.
// Paste your registry link into `url` once it's set up (Zola → Registry → Share), e.g.
// 'https://www.zola.com/registry/avaandkennion'. Until then the cards show "Coming soon".
export const registry = {
  provider: 'Zola',
  url: 'https://www.zola.com/registry/kennionandava',
  // What guests will find there; each card links to the registry
  highlights: [
    {
      name: 'Lorem Ipsum',
      blurb: 'Dolor sit amet, consectetur elit.',
    },
    {
      name: 'Dolor Sit',
      blurb: 'Eiusmod tempor incididunt labore.',
    },
    {
      name: 'Amet Fund',
      blurb: 'Ut enim ad minim veniam quis.',
    },
  ],
}

export const faqs = [
  {
    q: 'When do I need to RSVP by?',
    a: 'Please RSVP by April 1, 2027, using the RSVP button at the top of this page. The hard deadline is April 15.',
  },
  {
    q: 'Can I bring a plus-one or my kids?',
    a: 'Only the people named on your invitation are invited.',
  },
  {
    q: 'What should I wear?',
    a: 'Dressy casual to semi-formal, with a garden party or beachy feel. We’ll be outdoors and almost entirely on grass, so go for block heels or flats, or skip heels altogether. Bring a jacket too, since Ben Lomond can cool off in the evening.',
  },
  {
    q: 'Where do I go, and is there parking?',
    a: 'The ceremony and reception are both at Highlands House in Ben Lomond. Parking is limited, so please carpool if you can and arrive a little early. Cell signal can depend on your carrier, so download directions ahead of time just in case.',
  },
  {
    q: 'What’s for dinner?',
    a: 'A buffet of pizzas and salads, with both vegetarian and meat options, plus dessert. If you have any allergies or dietary restrictions, list them on your RSVP so we can plan for them.',
  },
  {
    q: 'Will there be alcohol?',
    a: 'No, it’s a dry wedding. There will be sodas, teas, lemonade and water, so get freaky with it. Please don’t bring your own: any alcohol brought onto the property will be confiscated.',
  },
  {
    q: 'Can I take photos?',
    a: 'Our ceremony is unplugged, so please keep phones and cameras put away until it’s over. At the reception, snap away!',
  },
  {
    q: 'Is the venue accessible?',
    a: 'Yes, it’s accessible for guests with mobility needs, and there are restrooms, shade and enough seats for everyone.',
  },
  {
    q: 'Is there anything I should leave at home?',
    a: 'Pets, please, along with cigarettes and vapes: there’s no smoking or vaping at the venue. You won’t need cash either, since everything is covered.',
  },
]

// RSVPs are saved as rows in your Google Sheet through a small Apps Script (see google-apps-script/rsvp.gs
// for the script and setup steps). Paste the web app URL it gives you into `endpoint`.
export const rsvp = {
  endpoint: 'https://script.google.com/macros/s/AKfycbxVoO9GSlZp60uXC7kmiyFJfxkXEtF5twbQpy-PhXx93ErV2Ka7HEH3R-MgHY-wYTVr/exec',
}


// A sanderling in the chat bubble answers guests' questions with AI, using everything above plus `notes`
// (setup steps are at the top of google-apps-script/chat.gs; it uses the same web app URL as RSVPs).
// Turn `enabled` on once the script is set up. Put anything guests might ask that isn't on the site
// in `notes`: parking, hotels, dress code, kids, the day's schedule…
export const chat = {
  enabled: true,
  name: 'Sandy', // the sanderling who answers
  // Example questions shown as tappable pills in the chat; each one should be answered below or above
  suggestions: [
    'What’s the dress code?',
    'Can I bring a plus-one?',
    'When do I need to RSVP by?',
    'Is there parking?',
    'What’s for dinner?',
    'Will there be alcohol?',
    'Can I take photos?',
    'Will it get cold?',
  ],
  notes: `
THE BASICS
- Ceremony and reception are both at Highlands House in Ben Lomond, California, from 3 PM to 8 PM.
- A detailed timeline for the day isn't set yet; it's still being worked out.
- There are no cultural traditions or customs guests need to know about.

INVITATIONS, RSVP AND GIFTS
- Kids and plus-ones: only the people named on your invitation are invited.
- RSVP with the RSVP button on this website, and list any dietary restrictions or allergies on the form.
- Please RSVP by April 1, 2027. The hard deadline is April 15, 2027.
- Gifts: please send them through the registry linked on this website. There will be a gift area at the venue if needed.

WHAT TO WEAR AND BRING
- Dress code: dressy casual to semi-formal, with a garden party / beachy feel.
- It's outdoors, almost all on grass.
- Shoe tip, only for guests thinking about wearing heels: thin heels sink into grass, so block heels or flats are easier. This is not part of the dress code.
- Bring a jacket just in case; Ben Lomond can cool off in the evening.
- No need to bring cash. Everything is covered.

GETTING THERE
- Parking is limited. Please carpool if you can, and arrive a little early.
- There is no hotel block.
- Cell signal should be fine but may depend on your carrier, so download directions ahead of time just in case.
- Coming early or staying late is only for people who want to help: come early to help set up, or stay late to help tear down.

FOOD AND DRINKS
- Dinner is a buffet of pizzas and salads, with both vegetarian and meat options.
- Dietary restrictions or allergies: list them on the RSVP form so they can be accommodated properly.
- There will be dessert. The exact desserts are still being decided, so list any allergies on your RSVP.
- It's a dry wedding: no alcohol. There will be sodas, teas, lemonade and water, so get freaky with it.
- Do not bring your own alcohol. Any alcohol brought onto the property will be confiscated.

DURING THE CELEBRATION
- The ceremony is unplugged: please keep phones and cameras put away during it.
- Photos at the reception are welcome. There's no hashtag. A link to a shared photo album may be posted on the welcome signage.
- There will be enough seats for everyone. Reception seating is mostly open, with reserved seats for one party.
- Entertainment: fun games and music (not live music).
- There will be a send-off; please stay on the property for it.
- There is no rain plan. It sucks.

VENUE AND HOUSE RULES
- The venue is accessible for guests with mobility needs.
- There are restrooms and shade.
- No pets, please.
- No smoking or vaping. Absolutely not.

QUESTIONS NOT ANSWERED HERE
- Whenever these details don't answer a guest's question, tell them they can email their question to gubler.ak@gmail.com and Ava and/or Kennion will answer it as soon as possible.

NOT DECIDED YET (tell guests to check back later, or to email gubler.ak@gmail.com)
- A day-of contact person for questions or getting lost
- The timeline for the day
- The dessert menu
`,
}
