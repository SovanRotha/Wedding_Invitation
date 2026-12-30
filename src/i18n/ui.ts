import type { Diet, Text } from "@/lib/types";

const text = (en: string, km: string): Text => ({ en, km });

/**
 * The original interface copy. Administrators reword it in Language Management;
 * their versions are stored in the database and laid over this by withTexts().
 */
export const ui = {
  together: text("Together with their families", "រួមជាមួយក្រុមគ្រួសារទាំងសងខាង"),
  and: text("and", "និង"),
  openInvitation: text("Open invitation", "បើកលិខិតអញ្ជើញ"),
  youAreInvited: text("You are invited", "សូមគោរពអញ្ជើញ"),
  requestCompany: text("Request the pleasure of your company", "សូមគោរពអញ្ជើញលោកអ្នកជាភ្ញៀវកិត្តិយស"),
  requestCompanyOf: text("Request the company of", "សូមគោរពអញ្ជើញ"),
  atCelebration: text("At their wedding celebration", "ចូលរួមក្នុងពិធីមង្គលការ"),
  gettingMarried: text("Are getting married", "រៀបមង្គលការ"),
  scroll: text("Scroll to read", "អូសចុះក្រោម"),
  skip: text("Skip to content", "រំលងទៅមាតិកា"),

  dear: text("Dear", "ជូនចំពោះ"),
  dearAll: text("Dear family & friends", "ជូនចំពោះញាតិមិត្តជាទីស្រឡាញ់"),
  greeting: text(
    "With joyful hearts, and with the blessing of our parents, we invite you to share the day we begin our life together. It would not be the same without you.",
    "ដោយក្តីសោមនស្សរីករាយ និងដោយមានការជូនពរពីឪពុកម្តាយ យើងខ្ញុំសូមគោរពអញ្ជើញលោកអ្នកចូលរួមជាភ្ញៀវកិត្តិយសក្នុងថ្ងៃដែលយើងចាប់ផ្តើមជីវិតថ្មីជាមួយគ្នា។ វត្តមានរបស់លោកអ្នក គឺជាកិត្តិយសដ៏ខ្ពង់ខ្ពស់សម្រាប់យើងខ្ញុំ។",
  ),
  seats: text("We have reserved {n} seats in your honour.", "យើងខ្ញុំបានរៀបចំកៅអីចំនួន {n} សម្រាប់លោកអ្នក។"),
  sonOf: text("Son of", "កូនប្រុសរបស់"),
  daughterOf: text("Daughter of", "កូនស្រីរបស់"),

  nav: {
    label: text("Main", "ម៉ឺនុយមេ"),
    story: text("Our story", "រឿងរ៉ាវ"),
    details: text("The day", "កម្មវិធី"),
    gallery: text("Gallery", "រូបភាព"),
    location: text("Location", "ទីតាំង"),
    rsvp: text("RSVP", "ឆ្លើយតប"),
    guestbook: text("Guestbook", "ពាក្យជូនពរ"),
    open: text("Open menu", "បើកម៉ឺនុយ"),
    close: text("Close menu", "បិទម៉ឺនុយ"),
    top: text("Back to the top", "ទៅខាងលើ"),
  },

  storyTitle: text("Our love story", "រឿងរ៉ាវស្នេហារបស់យើង"),
  storyIntro: text("Five small chapters, and the beginning of a sixth.", "ជំពូកតូចៗប្រាំ និងការចាប់ផ្តើមនៃជំពូកទីប្រាំមួយ។"),

  countdownTitle: text("Until we say “I do”", "រាប់ថយក្រោយដល់ថ្ងៃមង្គល"),
  days: text("Days", "ថ្ងៃ"),
  hours: text("Hours", "ម៉ោង"),
  minutes: text("Minutes", "នាទី"),
  seconds: text("Seconds", "វិនាទី"),
  celebrateTitle: text("We did!", "យើងបានរៀបការហើយ!"),
  celebrateBody: text(
    "The candles have been lit and the vows have been spoken. Thank you for celebrating with us.",
    "ពិធីមង្គលការបានប្រព្រឹត្តទៅដោយជោគជ័យ។ សូមអរគុណដែលបានចូលរួមអបអរជាមួយយើង។",
  ),

  detailsTitle: text("The wedding day", "ថ្ងៃមង្គលការ"),
  detailsIntro: text("One day, two celebrations. We would love you to be at both.", "មួយថ្ងៃ ពិធីពីរ។ សូមគោរពអញ្ជើញចូលរួមទាំងពីរ។"),
  directions: text("Get directions", "មើលផ្លូវធ្វើដំណើរ"),
  dressCode: text("Dress code", "សម្លៀកបំពាក់"),
  goodToKnow: text("Good to know", "ព័ត៌មានបន្ថែម"),
  scheduleTitle: text("Order of the day", "កម្មវិធីប្រចាំថ្ងៃ"),
  addToCalendar: text("Add to calendar", "បន្ថែមទៅប្រតិទិន"),
  googleCalendar: text("Google Calendar", "Google Calendar"),
  appleCalendar: text("Apple, Outlook or other (.ics)", "Apple, Outlook ឬផ្សេងទៀត (.ics)"),

  galleryTitle: text("Moments we keep", "អនុស្សាវរីយ៍របស់យើង"),
  galleryIntro: text("Touch any photograph to see it in full.", "ចុចលើរូបភាពដើម្បីមើលពេញអេក្រង់។"),
  viewPhoto: text("View photograph", "មើលរូបភាព"),
  photoViewer: text("Photograph viewer", "កម្មវិធីមើលរូបភាព"),
  next: text("Next photograph", "រូបភាពបន្ទាប់"),
  previous: text("Previous photograph", "រូបភាពមុន"),
  close: text("Close", "បិទ"),

  locationTitle: text("Finding us", "ទីតាំងពិធី"),
  mapTitle: text("Map to the venue", "ផែនទីទៅកាន់ទីកន្លែងពិធី"),
  copyAddress: text("Copy address", "ចម្លងអាសយដ្ឋាន"),
  copied: text("Copied", "បានចម្លង"),
  copyFailed: text("Couldn’t copy", "ចម្លងមិនបាន"),

  rsvpTitle: text("Will you join us?", "តើលោកអ្នកនឹងចូលរួមទេ?"),
  rsvpIntro: text("Kindly reply by {date}.", "សូមមេត្តាឆ្លើយតបត្រឹម{date}។"),
  form: {
    name: text("Full name", "ឈ្មោះពេញ"),
    phone: text("Phone number", "លេខទូរស័ព្ទ"),
    attending: text("Will you attend?", "តើលោកអ្នកអាចចូលរួមបានទេ?"),
    yes: text("Joyfully accept", "រីករាយចូលរួម"),
    no: text("Regretfully decline", "សូមអភ័យទោស មិនអាចចូលរួម"),
    party: text("Number of guests, including you", "ចំនួនភ្ញៀវ (រាប់បញ្ចូលលោកអ្នក)"),
    fewer: text("One fewer guest", "បន្ថយម្នាក់"),
    more: text("One more guest", "បន្ថែមម្នាក់"),
    diet: text("Dietary preferences", "ចំណីអាហារពិសេស"),
    dietNote: text("Allergies or anything else (optional)", "អាឡែស៊ី ឬផ្សេងទៀត (មិនចាំបាច់)"),
    message: text("A message for the couple (optional)", "សារជូនគូស្វាមីភរិយាថ្មី (មិនចាំបាច់)"),
    send: text("Send reply", "ផ្ញើចម្លើយ"),
    sending: text("Sending…", "កំពុងផ្ញើ…"),
    slow: text("This can take up to a minute. Please keep this page open.", "អាចចំណាយពេលរហូតដល់មួយនាទី។ សូមកុំបិទទំព័រនេះ។"),
    failed: text("Your reply did not go through. Please check your connection and send it again.", "ការឆ្លើយតបមិនបានជោគជ័យ។ សូមពិនិត្យអ៊ីនធឺណិត រួចផ្ញើម្តងទៀត។"),
    nameError: text("Please enter your full name.", "សូមបញ្ចូលឈ្មោះពេញ។"),
    phoneError: text("Please enter a phone number we can reach you on.", "សូមបញ្ចូលលេខទូរស័ព្ទដែលអាចទាក់ទងបាន។"),
    attendingError: text("Please let us know whether you can come.", "សូមជ្រើសរើសថាតើលោកអ្នកអាចចូលរួមបានឬទេ។"),
    messageError: text("Please write a few words first.", "សូមសរសេរពាក្យជូនពរជាមុនសិន។"),
  },
  diets: {
    vegetarian: text("Vegetarian", "ម្ហូបបួស"),
    vegan: text("Vegan", "វីហ្គែន"),
    halal: text("Halal", "ហាឡាល់"),
    noSeafood: text("No seafood", "មិនបរិភោគគ្រឿងសមុទ្រ"),
    noNuts: text("No nuts", "មិនបរិភោគគ្រាប់ធញ្ញជាតិ"),
  } satisfies Record<Diet, Text>,
  rsvpClosed: text("Replies are now closed. Please contact us directly if your plans have changed.", "ការឆ្លើយតបត្រូវបានបិទហើយ។ សូមទាក់ទងយើងខ្ញុំដោយផ្ទាល់ ប្រសិនបើមានការផ្លាស់ប្តូរ។"),
  thankYou: text("Thank you, {name}", "សូមអរគុណ {name}"),
  acceptedBody: text("Your seats are saved. We cannot wait to celebrate with you.", "យើងបានកក់កៅអីជូនលោកអ្នករួចហើយ។ យើងទន្ទឹងរង់ចាំជួបលោកអ្នក។"),
  declinedBody: text("We will miss you, and will be thinking of you on the day.", "យើងនឹងនឹករលឹកលោកអ្នកនៅថ្ងៃនោះ។"),
  changeReply: text("Change my reply", "កែប្រែចម្លើយ"),

  guestbookTitle: text("Wishes & blessings", "ពាក្យជូនពរ"),
  guestbookIntro: text("Leave a few words for us to read on every anniversary.", "សូមសរសេរពាក្យជូនពរ ដើម្បីយើងអានរៀងរាល់ខួបអាពាហ៍ពិពាហ៍។"),
  yourName: text("Your name", "ឈ្មោះរបស់លោកអ្នក"),
  yourWish: text("Your wish for the couple", "ពាក្យជូនពររបស់លោកអ្នក"),
  signBook: text("Sign the guestbook", "ចុះក្នុងសៀវភៅ"),
  wishFailed: text("Your wish was not saved. Please try again.", "ពាក្យជូនពរមិនត្រូវបានរក្សាទុកទេ។ សូមព្យាយាមម្តងទៀត។"),
  wishSaved: text("Thank you. Your wish is in the book.", "សូមអរគុណ។ ពាក្យជូនពររបស់លោកអ្នកត្រូវបានកត់ត្រាទុក។"),
  wishPending: text("Thank you. Your wish will appear once we have read it.", "សូមអរគុណ។ ពាក្យជូនពររបស់លោកអ្នកនឹងបង្ហាញ បន្ទាប់ពីយើងបានអាន។"),
  guestbookClosed: text("The guestbook is now closed. Thank you for every kind word.", "សៀវភៅជូនពរត្រូវបានបិទហើយ។ សូមអរគុណសម្រាប់គ្រប់ពាក្យជូនពរ។"),
  wishesEmpty: text("The first page is still blank. Yours could be the first wish.", "ទំព័រដំបូងនៅទទេ។ សូមធ្វើជាអ្នកជូនពរដំបូងគេ។"),
  wishesFailed: text("We could not open the guestbook.", "មិនអាចបើកសៀវភៅជូនពរបានទេ។"),
  retry: text("Try again", "ព្យាយាមម្តងទៀត"),
  loadingWishes: text("Loading wishes", "កំពុងផ្ទុកពាក្យជូនពរ"),
  moreWishes: text("Read more wishes", "អានបន្ថែម"),

  giftTitle: text("A note on gifts", "ចំណងដៃ"),
  giftBody: text(
    "Your presence is the only gift we need. If you would like to contribute to our first home, you may do so here.",
    "វត្តមានរបស់លោកអ្នកគឺជាអំណោយដ៏មានតម្លៃបំផុត។ ប្រសិនបើលោកអ្នកមានបំណងចងដៃ សូមប្រើគណនីខាងក្រោម។",
  ),
  copyNumber: text("Copy account number", "ចម្លងលេខគណនី"),

  shareTitle: text("Share the invitation", "ចែករំលែកលិខិតអញ្ជើញ"),
  shareBody: text("Scan the code to open it on another phone, or pass it along.", "ស្កេនកូដ QR ដើម្បីបើកលើទូរស័ព្ទផ្សេង ឬចែករំលែកបន្ត។"),
  qrLabel: text("QR code that opens this invitation", "កូដ QR សម្រាប់បើកលិខិតអញ្ជើញ"),
  share: text("Share", "ចែករំលែក"),
  copyLink: text("Copy link", "ចម្លងតំណ"),

  closing: text("Thank you for being part of our special day.", "សូមអរគុណដែលបានចូលរួមក្នុងថ្ងៃពិសេសរបស់យើង។"),
  ourSong: text("Our song", "បទចម្រៀងរបស់យើង"),
  playMusic: text("Play music", "ចាក់តន្ត្រី"),
  pauseMusic: text("Pause music", "ផ្អាកតន្ត្រី"),
};

/** Replaces {placeholders} in a string. */
export const fill = (template: string, values: Record<string, string>) =>
  template.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);

export interface TextEntry {
  /** Path in `ui`, such as "nav.story". */
  key: string;
  original: Text;
}

const isText = (value: object): value is Text => "en" in value && typeof value.en === "string";

/** Every text above as a flat list. */
export const allTexts: TextEntry[] = Object.entries(ui).flatMap(([key, value]) =>
  isText(value) ? [{ key, original: value }] : Object.entries(value).map(([child, original]) => ({ key: `${key}.${child}`, original })),
);

/** The interface copy with administrators' wording laid over it. */
export function withTexts(texts: Record<string, Partial<Text>>): typeof ui {
  const result = structuredClone(ui) as unknown as Record<string, Text | Record<string, Text>>;
  for (const { key, original } of allTexts) {
    if (!texts[key]) continue;
    const [group, child] = key.split(".");
    const wording = { ...original, ...texts[key] };
    if (child) (result[group] as Record<string, Text>)[child] = wording;
    else result[group] = wording;
  }
  return result as unknown as typeof ui;
}
