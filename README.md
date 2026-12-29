# My barbershop

A booking app: customers pick a free time, and the barber sees his day at `/barber`.

- **Change the shop's name, prices, hours or rules:** `lib/shop.ts`. Commit, and your live link updates.
- **What the app must do:** `SPEC.md`
- **Run it on your machine:** `npm install`, then `npm run dev`, then open [localhost:3000](http://localhost:3000). The barber's password there is `barber`.
- **Check the rules:** `npm test`
- **Two customers in the same second:** `npm run two-customers https://barbershop-production-56eabca1.up.railway.app`

| Folder | What is inside |
| --- | --- |
| `app` | The pages, and the API in `app/api` |
| `services` | The business logic: which times are free, who can book, who can cancel |
| `repositories` | The data access: the only place that talks to the database |
| `lib` | The shop's settings, and small helpers for times and answers |
| `tests` | The barber's rules, checked by the computer |

The full guide and the AI prompts are in the [Barbershop Kit](https://github.com/Software-Eng-Excellence/barbershop-kit).
