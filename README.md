# Royal wedding invitation

A bilingual (English and Khmer) digital wedding invitation built with Next.js, TypeScript, Tailwind CSS and Framer Motion.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Make it yours

| What | Where |
| --- | --- |
| Names, parents, date, venue, schedule, story, dress code, gift accounts | `src/data/wedding.ts` |
| Photographs | `src/assets/photos/` (keep the filenames, or change the imports in `wedding.ts`) |
| Sample guest list | `src/data/guests.ts` |
| Sample guestbook wishes (delete before launch) | `src/data/wishes.ts` |
| Button labels and other interface text | `src/i18n/ui.ts` |
| Colours, fonts, paper texture | `src/app/globals.css`, `src/app/fonts.ts` |
| Music | `music` in `wedding.ts`: a YouTube video ID, or an audio file in `public/audio/` |

Dates include the venue's UTC offset (`+07:00`), so every guest sees Phnom Penh time.

## Invitation links

- `/` is the general invitation.
- `/invite/vannak-family` greets a guest from the guest list and caps their RSVP at their reserved seats.
- `/?to=Mr.%20Sok` greets anyone by name, with no guest list entry needed.
- `/links` turns a guest's name into a link and a printable QR code.
- Add `?lang=km` (or `&lang=km`) to open a link in Khmer.

## Before you send it out

1. **Connect a backend.** Without `NEXT_PUBLIC_API_URL`, RSVPs and wishes are saved only in each guest's own browser and never reach you. See `docs/backend.md`.
2. Set `NEXT_PUBLIC_SITE_URL` to your domain so link previews show the photograph.
3. Have a native speaker read the Khmer text.
4. Replace every placeholder in `src/data/`.

## Structure

```
src/app/          routes: /, /invite/[guest], /links
src/components/
  sections/       one file per section of the invitation
  ornaments/      gold linework, petals, satin, flowers, pearls, wax seal
  ui/             buttons, reveals, form fields, music, language
src/data/         everything specific to the couple
src/i18n/         interface copy and the language provider
src/lib/          API layer, dates, calendar, maps
```

## Credits

- Placeholder photographs: Unsplash.
- Satin and flower artwork: composed from Unsplash photographs by Susan Wilkinson, Gian D. and Karimah Adeola. The envelope, card, seal and pearls were rendered for this project.
- Song: played through YouTube's embedded player. `public/audio/canon-in-d.m4a` (public domain, synthesised for this project) is a ready alternative.
