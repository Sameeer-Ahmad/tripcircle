# TripCircle

A web app for planning a trip together with your friends. Everyone works on the same plan, on the same map, at the same time.

**Live app: [tripcircle-app.vercel.app](https://tripcircle-app.vercel.app)** (you can open the [example trips](https://tripcircle-app.vercel.app/explore) without an account)

![The plan of a trip to Goa](public/app/plan.webp)

_A trip to Goa. On the left is the plan for each day, on the right are the same places on the map. The people in the pictures are made up._

## Why TripCircle?

Most group trips are planned in a chat. Someone sends a hotel, someone else sends five beaches, and a week later nobody finds them again. Who has the train tickets? Which beach did we choose? Who brings the speaker?

TripCircle puts all of this in one place. The trip has one plan that belongs to the whole group, and when one person changes it, everyone sees it straight away.

## How it works

Asha, Riya, Aman and Neha want to spend four days in Goa.

1. **Asha creates the trip.** She types a name and chooses four days, and gets an empty plan.
2. **She invites the others.** She sends them a link. They open it, create a free account and are in the trip.
3. **They find the dates.** Everyone marks the days they are free. The app shows the dates that suit most people, and Asha chooses one.
4. **They fill the days.** They search for beaches, forts and cafes and drag them into a day. The app draws the road between the stops and shows how long the drive takes. One click puts a day in the order with the shortest drive.
5. **They vote.** They can't agree on a beach, so Riya starts a vote and everyone chooses.
6. **They get ready.** The hotel and train papers go into Bookings, and the packing list says who brings what. Each day shows its weather, so they know what to pack.
7. **They share it.** During the trip they add their photos. Afterwards Asha can make the plan public, so other people can copy it for their own trip.

## What's inside

<table>
  <tr>
    <th width="33%">Plan each day</th>
    <th width="33%">See it on the map</th>
    <th width="33%">Vote</th>
  </tr>
  <tr>
    <td valign="top"><img src="public/app/day.webp" alt="The first day in Goa with four places, times and driving distances"></td>
    <td valign="top"><img src="public/app/map.webp" alt="A map of Goa with the road of the first day"></td>
    <td valign="top"><img src="public/app/votes.webp" alt="A vote about which beach gets a full day"></td>
  </tr>
  <tr>
    <td valign="top">Each day has its own card with places, times and notes. Between two stops you see the distance and the driving time. Drag a place to change the order or the day.</td>
    <td valign="top">Every day has its own colour. The number on a pin is the day, and the lines follow the real roads. You can also switch on 3D mountains.</td>
    <td valign="top">Ask a question and give a few answers. Everyone who helps plan has one vote. You see who chose what, and which answer is in front.</td>
  </tr>
  <tr>
    <th>Bookings</th>
    <th>Packing list</th>
    <th>Photo album</th>
  </tr>
  <tr>
    <td valign="top"><img src="public/app/bookings.webp" alt="A hotel and a train booking with their papers"></td>
    <td valign="top"><img src="public/app/packing.webp" alt="A packing list where 6 of 10 things are ready"></td>
    <td valign="top"><img src="public/app/album.webp" alt="Photos of the trip, sorted by day"></td>
  </tr>
  <tr>
    <td valign="top">Hotels, trains and tickets in one list, each with a note, a link and the paper itself. Friends who only look can't open this page.</td>
    <td valign="top">Write down what to bring and who brings it, or choose "Everyone". Tick it off, and the bar shows how much is ready.</td>
    <td valign="top">Everyone who helps plan can add photos. If the camera saved the date and the place, a photo finds its day and its spot on the map by itself.</td>
  </tr>
</table>

**Everything is live.** When Riya moves a place, it moves on every open screen, and a short message says who changed what. You also see which friends are looking at the trip right now.

**Explore** has eight ready trips, such as Delhi to Manali or a road trip through Kerala. Choose one, pick your own dates, and it becomes your trip.

## Who can do what

The person who creates a trip is the owner. For each friend, the owner chooses between helping and only looking, and can change that or remove the friend later.

|                                                          | Owner | Helper | Viewer |
| -------------------------------------------------------- | :---: | :----: | :----: |
| See the plan, votes, packing list and photos             |  Yes  |  Yes   |  Yes   |
| Mark free days, change places, vote, pack and add photos |  Yes  |  Yes   |   No   |
| Open bookings and papers                                 |  Yes  |  Yes   |   No   |
| Invite, change or remove friends                         |  Yes  |   No   |   No   |
| Change the dates, share or delete the trip               |  Yes  |   No   |   No   |

Every trip starts private. If the owner makes it public, visitors see the places and notes, and only the photos that were chosen for it. They never see bookings, votes or the packing list.

## How it's built

| Part               | Tools                        | What it does here                                                          |
| ------------------ | ---------------------------- | -------------------------------------------------------------------------- |
| Pages and server   | Next.js, React, TypeScript   | The server makes the pages, so a shared trip shows a picture in WhatsApp   |
| Look               | Tailwind CSS                 | One set of colours and sizes for every page                                |
| Data               | PostgreSQL, Prisma           | Keeps trips, people, places and votes together, with rules in the database |
| Login, live, files | Supabase                     | Accounts, live messages between friends, and private storage for files     |
| Map                | MapLibre, OpenFreeMap        | A free map in our own colours                                              |
| Places and roads   | Geoapify                     | Finds places and works out roads and driving times                         |
| Weather            | Open-Meteo                   | The forecast, or last year's weather for a trip that is far away           |
| Photos of places   | Wikipedia, Wikimedia Commons | Gives a new place a real photo                                             |
| Tests              | Jest, React Testing Library  | More than 500 tests                                                        |
| Hosting            | Vercel                       | Runs in Mumbai, in the same region as the database                         |

### What happens when a friend moves a place

```mermaid
sequenceDiagram
    participant R as Riya's screen
    participant S as Server
    participant D as Database
    participant A as Asha's screen
    R->>R: Shows the move straight away
    R->>S: Move Baga Beach to day 2
    S->>S: May Riya change this trip?
    S->>D: Lock the trip and save the move
    D-->>A: "Riya moved Baga Beach to Day 2"
    A->>S: Get the new plan
    S-->>A: The new plan
```

If saving fails, the place goes back on Riya's screen and she sees why.

### The hard parts

- **Two friends change the plan at the same moment.** The server locks the trip while it saves one change, so the second one waits and the order of the places stays right.
- **Hiding a button is not enough.** Somebody could still call the server directly, so the server checks the role on every change. The tests try 31 different changes as owner, helper, viewer and stranger.
- **The shortest drive.** The app gets the driving time between all places of a day and tries the orders one by one. It gives up on an order as soon as it is longer than the best one so far, so even ten places take only a moment. The first place and places with a time stay where they are.
- **Tickets and photos are private.** Files are in closed storage. The app checks who is asking and then gives a link that works for a short time only. Before a photo is sent, the browser makes it smaller and takes the place and date out of the file.
- **A removed friend must stay out.** Removing somebody closes their page and stops the old invite links.
- **Photos must show the right place.** The app takes a photo from Wikipedia only if the name fits and the location is close by. If there is none, the place keeps a coloured icon.
- **Free services have limits.** Answers from the map service are kept and used again, and each person can have up to 20 trips and search for 200 places a day.

## Where things are

| Folder           | What is in it                                                   |
| ---------------- | --------------------------------------------------------------- |
| `src/app`        | The pages and their addresses                                   |
| `src/features`   | One folder for each feature, such as `plan`, `votes` or `album` |
| `src/components` | Buttons, popups and other parts that every page uses            |
| `src/lib`        | Rules and helpers, such as roles, dates and the map services    |
| `prisma`         | The tables, and the example trips                               |
| `tests`          | The tests                                                       |

## Run it on your computer

You need Node.js 24 and Docker.

```bash
git clone https://github.com/Sameeer-Ahmad/tripcircle.git
cd tripcircle
npm install
npm run db:start
cp .env.example .env.local
```

Fill in these lines in `.env.local`:

- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SECRET_KEY`: run `npx supabase status` and copy both keys.
- `GEOAPIFY_API_KEY`: a free key from [geoapify.com](https://www.geoapify.com).

`DATABASE_CERTIFICATE` stays empty. Only the live app needs it.

Then make the tables, add the example trips and start the app:

```bash
npm run db:migrate
npm run db:samples
npm run dev
```

Open http://localhost:3200. Emails for a forgotten password don't leave your computer: read them at http://localhost:54324.

## Tests

| Command               | What it tests                                                      |
| --------------------- | ------------------------------------------------------------------ |
| `npm test`            | Rules, forms and buttons, with a pretend server                    |
| `npm run test:server` | Who may see and change what, on the real database on your computer |
| `npm run check`       | Style, types, `npm test` and the build, before every commit        |

## Photos

Most photos come from Wikimedia Commons. [photo-credits.ts](src/lib/photo-credits.ts) names every photographer and licence.
