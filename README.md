# Royal wedding invitation

A bilingual (English and Khmer) wedding invitation with a private dashboard for managing it.

- **Website and dashboard:** Next.js, TypeScript, Tailwind CSS, Framer Motion (this repository)
- **API:** Laravel and PostgreSQL ([Wedding_Invitation_BackEnd](https://github.com/SovanRotha/Wedding_Invitation_BackEnd))
- **Photographs:** stored on the API server, and also in Cloudflare R2 once it is set up

## Set up

You need Node.js, PHP 8.4.1 or later (with the `pdo_pgsql`, `gd` and `exif` extensions), Composer and PostgreSQL.

Keep the two repositories side by side:

```bash
git clone https://github.com/SovanRotha/Wedding_Invitation.git frontend
git clone https://github.com/SovanRotha/Wedding_Invitation_BackEnd.git backend

# Backend
cd backend
cp .env.example .env     # then fill in DB_USERNAME and DB_PASSWORD
composer setup           # creates the database, tables and starter content
php artisan admin:create you@example.com --name="Your name"

# Frontend
cd ../frontend
npm install
```

`admin:create` asks for a password and creates the super admin, who controls everything. Run it again to reset a forgotten password.

## Run

Use two terminals:

```bash
cd backend && composer serve      # API, http://127.0.0.1:8000
cd frontend && npm run dev        # website, http://localhost:3000
```

Sign in at <http://localhost:3000/admin>. Without the API running, guests see a "back in a moment" page.

## Draft and published

Edits to text, dates, layout, music and colours are saved as a draft. Guests see them after you press **Publish**; **Preview** shows the draft first. These take effect at once, without publishing:

- replacing, cropping or repositioning a photograph already on the site
- guests, RSVPs and guestbook approval
- the switches in Website Settings, such as taking the website offline or closing RSVPs

## The saved copy

The website keeps a copy of the published invitation and opens from it, so guests never wait for the API. Every change in the dashboard replaces the copy at once, and it is checked again every five minutes. If the API is asleep or unreachable, guests see the last good copy; replies and wishes wait until it answers.

Set the same `SITE_KEY` (a long random text, such as the output of `openssl rand -hex 32`) here and in the backend's `.env` to keep a copy of the guests' names too. Without it, a personal link opened while the API is unreachable shows the general invitation, and the API's limit on replies counts all guests as one visitor.

Changes made outside the dashboard, such as directly in the database, can take five minutes and one more visit to appear.

## Templates

Website Appearance offers ten designs. Khmer traditional: Khmer Heritage, Angkor Sunrise, Angkor Moonlight, Angkor Sandstone and Royal Silk. Classic: Royal Luxury, Blush Romance, Emerald Court, Midnight Pearl and Garden Sage. Switching keeps your words and photographs. Colours, typography and ornaments can be adjusted afterwards.

To add another, give it colours and fonts in the backend's `app/Models/Appearance.php` (`TEMPLATES`), artwork colours in `scripts/template-art.mjs` (and `scripts/khmer-art.mjs` for the temple, champei flowers and silk; run them in that order), and a name and layout in `src/site/templates.ts`.

## Invitation links

- `/` is the general invitation.
- `/invite/<guest>` greets a guest by name and limits their RSVP to their reserved seats. Copy links and QR codes from Guest Management.
- `/?to=Mr.%20Sok` greets anyone by name, with no guest entry needed.
- Add `?lang=km` (or `&lang=km`) to open a link in Khmer.

## Before you send it out

1. Replace the sample names, dates, photographs, story and gift accounts in the dashboard, then publish.
2. Delete the sample guests, replies and wishes.
3. Have a native speaker read the Khmer text.
4. Follow the deployment steps in the [backend README](https://github.com/SovanRotha/Wedding_Invitation_BackEnd#deployment).

## Structure

```
src/app/(site)/       the public invitation
src/app/admin/        dashboard routes
src/app/preview/      the draft, for signed-in editors
src/admin/            dashboard pages and components
src/components/       invitation sections, ornaments and controls
src/site/             published content, theme, templates and section order
src/i18n/             default interface wording
scripts/              draws the templates' artwork
```

## Credits

- Placeholder photographs: Unsplash.
- Satin and flower artwork: composed from Unsplash photographs by Susan Wilkinson, Gian D. and Karimah Adeola. The envelope, card, seal and pearls were rendered for this project.
- Music: the starter song plays through YouTube's embedded player. The Canon in D recording is public domain, synthesised for this project.
