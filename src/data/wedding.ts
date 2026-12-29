/**
 * Everything specific to this couple lives here: names, dates, venue, story,
 * photographs, gifts. Replace the values (and the files in src/assets/photos)
 * and the whole site follows. All details below are fictional placeholders.
 */
import aisle from "@/assets/photos/aisle.jpg";
import ballroom from "@/assets/photos/ballroom.jpg";
import bouquetPastel from "@/assets/photos/bouquet-pastel.jpg";
import bridalBouquet from "@/assets/photos/bridal-bouquet.jpg";
import candlelight from "@/assets/photos/candlelight.jpg";
import duskBouquet from "@/assets/photos/dusk-bouquet.jpg";
import hands from "@/assets/photos/hands.jpg";
import handsRoses from "@/assets/photos/hands-roses.jpg";
import hero from "@/assets/photos/hero.jpg";
import hills from "@/assets/photos/hills.jpg";
import ring from "@/assets/photos/ring.jpg";
import ringsGold from "@/assets/photos/rings-gold.jpg";
import ringsPeony from "@/assets/photos/rings-peony.jpg";
import rotunda from "@/assets/photos/rotunda.jpg";
import table from "@/assets/photos/table.jpg";
import veil from "@/assets/photos/veil.jpg";
import type { GiftAccount, Music, Person, Photo, StoryChapter, Text, Venue, WeddingEvent } from "@/lib/types";

const groom: Person = {
  name: { en: "Dara", km: "ដារ៉ា" },
  parents: { en: "Mr. Chan Sophal\n& Mrs. Kim Sreymom", km: "លោក ចាន់ សុផល\nនិង លោកស្រី គឹម ស្រីមុំ" },
};

const bride: Person = {
  name: { en: "Sophea", km: "សុភា" },
  parents: { en: "Mr. Heng Visal\n& Mrs. Long Chenda", km: "លោក ហេង វិសាល\nនិង លោកស្រី ឡុង ចិន្តា" },
};

const venue: Venue & { city: Text; address: Text; mapQuery: string } = {
  name: { en: "The Royal Garden Pavilion", km: "ពន្លាឧទ្យានរាជ" },
  hall: { en: "Riverside gardens", km: "សួនមាត់ទន្លេ" },
  city: { en: "Phnom Penh, Cambodia", km: "រាជធានីភ្នំពេញ" },
  address: { en: "Sample address, Sothearos Boulevard, Phnom Penh", km: "អាសយដ្ឋានគំរូ មហាវិថីសុធារស រាជធានីភ្នំពេញ" },
  /** Coordinates or a Google Maps place name. */
  mapQuery: "11.5564,104.9340",
};

const events: WeddingEvent[] = [
  {
    id: "ceremony",
    title: { en: "The ceremony", km: "ពិធីមង្គលការ" },
    start: "2027-12-04T07:00:00+07:00",
    end: "2027-12-04T11:30:00+07:00",
    venue: { name: venue.name, hall: { en: "The Rotunda, in the gardens", km: "មណ្ឌបក្នុងសួន" } },
    note: { en: "A traditional Khmer morning ceremony with both families. Please arrive by 6:45 to join the procession.", km: "ពិធីប្រពៃណីខ្មែរពេលព្រឹក ជាមួយគ្រួសារទាំងសងខាង។ សូមអញ្ជើញមកដល់មុនម៉ោង ៦:៤៥ ដើម្បីចូលរួមដង្ហែជំនូន។" },
  },
  {
    id: "reception",
    title: { en: "The reception", km: "ពិធីជប់លៀង" },
    start: "2027-12-04T17:00:00+07:00",
    end: "2027-12-04T22:00:00+07:00",
    venue: { name: venue.name, hall: { en: "The Grand Ballroom", km: "សាលមហោស្រព" } },
    note: { en: "Dinner, toasts and dancing beneath the chandeliers.", km: "អាហារពេលល្ងាច ការជូនពរ និងរាំកម្សាន្តក្រោមពន្លឺចង្កៀង។" },
  },
];

const schedule: { time: string; title: Text; note: Text }[] = [
  { time: "2027-12-04T07:00:00+07:00", title: { en: "Groom’s procession", km: "ពិធីហែជំនូន" }, note: { en: "Hae Chamnoun, with gifts of fruit and flowers", km: "ដង្ហែផ្លែឈើ និងផ្កាជាជំនូន" } },
  { time: "2027-12-04T08:30:00+07:00", title: { en: "Hair-cutting blessing", km: "ពិធីកាត់សក់" }, note: { en: "A symbolic fresh start for the couple", km: "និមិត្តរូបនៃការចាប់ផ្តើមជីវិតថ្មី" } },
  { time: "2027-12-04T10:00:00+07:00", title: { en: "Tying of the threads", km: "ពិធីសំពះផ្ទឹម" }, note: { en: "Family and friends give their blessing", km: "ញាតិមិត្តចងដៃជូនពរ" } },
  { time: "2027-12-04T17:00:00+07:00", title: { en: "Welcome drinks", km: "ទទួលភ្ញៀវ" }, note: { en: "On the garden terrace", km: "នៅរានហាលសួន" } },
  { time: "2027-12-04T18:30:00+07:00", title: { en: "Dinner is served", km: "អាហារពេលល្ងាច" }, note: { en: "With toasts from both families", km: "ជាមួយការជូនពរពីគ្រួសារទាំងសងខាង" } },
  { time: "2027-12-04T20:00:00+07:00", title: { en: "Cake & first dance", km: "កាត់នំ និងរាំដំបូង" }, note: { en: "Then the floor is yours", km: "បន្ទាប់មក សូមអញ្ជើញរាំទាំងអស់គ្នា" } },
];

const story: StoryChapter[] = [
  {
    date: { en: "March 2021", km: "មីនា ២០២១" },
    title: { en: "How we met", km: "ពេលយើងជួបគ្នា" },
    body: {
      en: "A friend’s birthday, one long table, and the only empty chair was beside her. We talked until the candles burned down and the waiters began stacking the chairs.",
      km: "ក្នុងពិធីខួបកំណើតមិត្តម្នាក់ កៅអីទំនេរតែមួយគត់គឺនៅក្បែរនាង។ យើងនិយាយគ្នារហូតដល់ទៀនរលាយអស់ ហើយអ្នករត់តុចាប់ផ្តើមរៀបកៅអី។",
    },
    photo: { src: candlelight, alt: { en: "Candles and roses on a dinner table", km: "ទៀន និងផ្កាកុលាបលើតុអាហារ" } },
  },
  {
    date: { en: "April 2021", km: "មេសា ២០២១" },
    title: { en: "Our first date", km: "ការណាត់ជួបលើកដំបូង" },
    body: {
      en: "Iced coffee by the river that became a walk, that became dinner. Somewhere near the Royal Palace he reached for her hand, and neither of us let go.",
      km: "កាហ្វេទឹកកកនៅមាត់ទន្លេ ក្លាយជាការដើរលេង ហើយក្លាយជាអាហារពេលល្ងាច។ នៅក្បែរព្រះបរមរាជវាំង គាត់បានចាប់ដៃនាង ហើយយើងមិនបានលែងដៃគ្នាទៀតឡើយ។",
    },
    photo: { src: hands, alt: { en: "A couple holding hands in evening light", km: "គូស្នេហ៍កាន់ដៃគ្នាក្រោមពន្លឺល្ងាច" } },
  },
  {
    date: { en: "2022 – 2025", km: "២០២២ – ២០២៥" },
    title: { en: "The moments between", km: "អនុស្សាវរីយ៍ពិសេសៗ" },
    body: {
      en: "Sunrise over the hills of Mondulkiri. Rainy Sundays and burnt pancakes. Two families slowly becoming one very loud dinner table.",
      km: "ថ្ងៃរះលើភ្នំមណ្ឌលគិរី។ ថ្ងៃអាទិត្យភ្លៀង និងនំផេនខេកខ្លោច។ គ្រួសារពីរក្លាយជាតុអាហារតែមួយដ៏អ៊ូអរ។",
    },
    photo: { src: hills, alt: { en: "A couple walking across open hills", km: "គូស្នេហ៍ដើរលើវាលភ្នំ" }, focus: "50% 90%" },
  },
  {
    date: { en: "November 2026", km: "វិច្ឆិកា ២០២៦" },
    title: { en: "The proposal", km: "ការសុំរៀបការ" },
    body: {
      en: "He had planned a speech. At the lakeside in Kampot he forgot every word of it, so he simply knelt. She said yes before he finished asking.",
      km: "គាត់បានរៀបចំសុន្ទរកថាមួយ។ នៅមាត់បឹងក្នុងខេត្តកំពត គាត់ភ្លេចអស់គ្រប់ពាក្យ ដូច្នេះគាត់គ្រាន់តែលុតជង្គង់។ នាងឆ្លើយយល់ព្រមមុនគាត់សួរចប់។",
    },
    photo: { src: ring, alt: { en: "Two hands wearing rings beside a bouquet", km: "ដៃពីរពាក់ចិញ្ចៀនក្បែរភួងផ្កា" } },
  },
  {
    date: { en: "December 2027", km: "ធ្នូ ២០២៧" },
    title: { en: "And now, together", km: "ដំណើរជាមួយគ្នា" },
    body: {
      en: "Six years, two families and one promise. The next chapter begins with all of you in the room.",
      km: "ប្រាំមួយឆ្នាំ គ្រួសារពីរ និងពាក្យសន្យាមួយ។ ជំពូកបន្ទាប់ចាប់ផ្តើមដោយមានវត្តមានអ្នកទាំងអស់គ្នា។",
    },
    photo: { src: veil, alt: { en: "Bride and groom beneath a windblown veil", km: "កូនក្រមុំ និងកូនកំលោះក្រោមស្បៃបក់តាមខ្យល់" } },
  },
];

/**
 * Order runs down each column. Three columns of one portrait and three
 * landscapes end level on desktop; keep that rhythm when swapping photographs.
 */
const gallery: Photo[] = [
  { src: duskBouquet, alt: { en: "A bouquet at dusk", km: "ភួងផ្កាពេលព្រលប់" } },
  { src: hero, alt: { en: "The couple by the sea", km: "គូស្នេហ៍នៅមាត់សមុទ្រ" } },
  { src: ringsGold, alt: { en: "Two gold wedding bands", km: "ចិញ្ចៀនមាសពីរ" } },
  { src: bridalBouquet, alt: { en: "Bridal bouquet of blush roses and eucalyptus", km: "ភួងផ្កាកូនក្រមុំ" } },
  { src: rotunda, alt: { en: "Garden rotunda dressed for a ceremony", km: "មណ្ឌបក្នុងសួនតុបតែងសម្រាប់ពិធី" } },
  { src: veil, alt: { en: "A veil caught in the wind", km: "ស្បៃបក់តាមខ្យល់" } },
  { src: handsRoses, alt: { en: "Hands resting over peach roses", km: "ដៃលើផ្កាកុលាប" } },
  { src: ringsPeony, alt: { en: "Rings resting on a peony", km: "ចិញ្ចៀនលើផ្កា" } },
  { src: bouquetPastel, alt: { en: "Pastel bouquet between bride and groom", km: "ភួងផ្កាពណ៌ស្រាលរវាងគូស្វាមីភរិយា" } },
  { src: hands, alt: { en: "Hand in hand at golden hour", km: "កាន់ដៃគ្នាពេលថ្ងៃលិច" } },
  { src: candlelight, alt: { en: "Candlelit table setting", km: "តុតុបតែងដោយទៀន" } },
  { src: hills, alt: { en: "Walking together at dusk", km: "ដើរជាមួយគ្នាពេលព្រលប់" } },
];

const giftAccounts: GiftAccount[] = [
  { bank: "Sample Bank", holder: "CHAN DARA", number: "000 111 222", currency: "USD" },
  { bank: "Sample Bank", holder: "HENG SOPHEA", number: "000 333 444", currency: "KHR" },
];

export const wedding = {
  groom,
  bride,
  /** Shown in the navigation bar. */
  initials: ["D", "S"] as const,
  /** The countdown runs to this moment. */
  date: events[0].start,
  replyBy: "2027-11-06T00:00:00+07:00",
  venue,
  venuePhotos: [
    { src: rotunda, alt: { en: "The garden rotunda", km: "មណ្ឌបក្នុងសួន" }, focus: "50% 35%" },
    { src: ballroom, alt: { en: "The Grand Ballroom", km: "សាលមហោស្រព" } },
    { src: aisle, alt: { en: "The garden aisle lined with flowers", km: "ផ្លូវដើរក្នុងសួនតម្រៀបដោយផ្កា" } },
    { src: table, alt: { en: "Long table set for dinner", km: "តុវែងរៀបចំសម្រាប់អាហារ" } },
  ] satisfies Photo[],
  events,
  schedule,
  dressCode: {
    title: { en: "Formal, in soft tones", km: "សម្លៀកបំពាក់ផ្លូវការ ពណ៌ស្រាល" } satisfies Text,
    note: { en: "Traditional Khmer dress is warmly welcomed. We kindly ask guests to leave white to the bride.", km: "សូមស្វាគមន៍សម្លៀកបំពាក់ប្រពៃណីខ្មែរ។ សូមទុកពណ៌សសម្រាប់កូនក្រមុំ។" } satisfies Text,
    swatches: [
      { hex: "#C6A45C", name: { en: "Champagne", km: "មាស" } },
      { hex: "#D9A9A0", name: { en: "Rose", km: "កុលាប" } },
      { hex: "#8E9B7E", name: { en: "Sage", km: "បៃតងស្រាល" } },
      { hex: "#B9A48C", name: { en: "Sand", km: "ខ្សាច់" } },
    ] satisfies { hex: string; name: Text }[],
  },
  photos: { hero: gallery[1], closing: story[4].photo },
  story,
  gallery,
  giftAccounts,
  /**
   * To use an audio file instead:
   * { kind: "file", src: "/audio/canon-in-d.m4a", title: { en: "Canon in D", km: "Canon in D" } }
   */
  music: {
    kind: "youtube",
    youTubeId: "bw8VJoCZf5g",
    title: { en: "Preap Sovath ft. Meng Keo Pichenda", km: "ព្រាប សុវត្ថិ និង ម៉េង កែវពេជ្ជតា" },
  } as Music,
};
