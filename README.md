# Giftinghub (Shagun)

Giftinghub is a digital gift platform for Indian celebrations. Hosts create an invitation page for a wedding, birthday, or any happy occasion, then share it with a link or a QR code. Guests bless the hosts with shagun (money gifts) for the goals the hosts picked, RSVP, and leave wishes. No guest login needed.

## Features

- Occasion based create flow for weddings, birthdays, and other Indian celebrations
- Gift goals: money funds and physical items, with targets
- Public invitation page with events, story, and goals
- UPI contribution flow with QR code and pay link
- RSVP and guest wishes
- Secret gift board so guests do not repeat physical gifts
- Host dashboard: money collected, guest list, wishes, gift claims
- Downloadable QR image and print card for the invitation
- Works well on phones and laptops

## Tech

- Next.js (App Router) with React and TypeScript
- Tailwind CSS
- Simple JSON file storage in data/db.json

## Run it

1. Install packages:

   npm install

2. Start the dev server:

   npm run dev

3. Open http://localhost:3000

Two sample invitations ship in data/db.json for a quick demo: a wedding and a first birthday.

## Note

The JSON file store is for demos only. Move to a real database before real production use.
