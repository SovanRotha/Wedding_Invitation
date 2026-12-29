# Connecting the Laravel API

Set `NEXT_PUBLIC_API_URL` (for example `https://api.example.com/api`) and rebuild. `src/lib/api/index.ts` then switches from the sample data to `src/lib/api/http.ts`; no component changes. Allow the site's origin in Laravel's `config/cors.php`.

## Endpoints

Successful responses with a body use Laravel's resource envelope, `{ "data": ... }`. Field names are camelCase.

| Method and path | Body | Response |
| --- | --- | --- |
| `GET /guests/{slug}` | | `200` Guest, or `404` |
| `POST /rsvps` | RsvpInput | any `2xx` |
| `GET /wishes` | | `200` Wish[], newest first |
| `POST /wishes` | WishInput | `201` Wish |

The exact types are in `src/lib/types.ts`. Example RSVP:

```json
{
  "guestSlug": "vannak-family",
  "name": "Mr. Vannak & Family",
  "phone": "+855 12 555 010",
  "attending": true,
  "partySize": 4,
  "diets": ["vegetarian"],
  "dietNote": "",
  "message": "See you there!"
}
```

`guestSlug` is `null` on the general link. When `attending` is false, `partySize` is `0`. Guests can change their reply, so update an existing RSVP when `guestSlug` matches, or `phone` when there is no slug.

## PostgreSQL tables

```php
Schema::create('guests', function (Blueprint $table) {
    $table->id();
    $table->string('slug')->unique();
    $table->string('name_en');
    $table->string('name_km');
    $table->unsignedSmallInteger('seats')->default(2);
    $table->timestamps();
});

Schema::create('rsvps', function (Blueprint $table) {
    $table->id();
    $table->foreignId('guest_id')->nullable()->unique()->constrained()->cascadeOnDelete();
    $table->string('name', 120);
    $table->string('phone', 30)->index();
    $table->boolean('attending');
    $table->unsignedSmallInteger('party_size');
    $table->jsonb('diets')->default('[]');
    $table->string('diet_note', 200)->default('');
    $table->text('message')->default('');
    $table->timestamps();
});

Schema::create('wishes', function (Blueprint $table) {
    $table->id();
    $table->string('name', 80);
    $table->string('message', 400);
    $table->boolean('approved')->default(true);
    $table->timestamps();
});
```

## The server must also

- Validate everything again, including `party_size` against the guest's `seats`.
- Rate-limit both `POST` routes (`throttle:10,1`), since they are public.
- Use slugs that are hard to guess (for example `vannak-family-x7k2`) if guest names should stay private.
- Return `id` as a string in the Wish resource.
