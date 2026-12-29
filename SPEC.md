# Spec: The Corner Chair, a barbershop booking app

## 1. The problem
Customers call or send a WhatsApp message to book. The barber answers with scissors in his hand, writes the time on paper, and sometimes gets it wrong. With the app, customers pick a free time themselves.

## 2. The people who use it
- **The customer** sees free times, books one, and cancels their own booking.
- **The barber** sees everyone booked on a day, with phone numbers, and can cancel any booking.
- A customer must **not** see other customers' names or phone numbers.

## 3. The main flow
1. The customer picks a service, a day and a free time.
2. They write a name and a phone number, and press Book.
3. They get a page with their booking, and a button to cancel it.
4. The barber opens his page, writes his password, and sees his day.

## 4. The rules in the barber's head
- There is one chair.
- A beard trim takes 15 minutes, a full cut 45, both together 60.
- Open Tuesday to Thursday 10:00 to 19:00, Friday until 20:00, Saturday 9:00 to 20:00, Sunday 10:00 to 16:00. Closed on Monday.
- Lunch is 13:00 to 14:00. Nothing may run into lunch or past closing time.
- Customers can book up to 14 days ahead, never in the past.
- Customers can cancel until 2 hours before. After that, they call.

## 5. The data
One table: `bookings`

| Column | Example | Can it be empty? |
| --- | --- | --- |
| id | a long random code | no |
| service | cut | no |
| customer_name | Karim | no |
| phone | 01234567 | no |
| starts_at | 29 Dec 2026, 17:00 | no |
| ends_at | 29 Dec 2026, 17:45 | no |
| status | booked or cancelled | no |
| created_at | when they pressed Book | no |

## 6. The API

| Request | What it sends | What it gets back | When it says no |
| --- | --- | --- | --- |
| `GET /api/slots` | date, service | the free times | unknown service |
| `POST /api/bookings` | service, time, name, phone | the booking's id | against the rules, or already taken |
| `GET /api/bookings` | date, barber's password | that day's bookings | wrong password |
| `POST /api/bookings/<id>/cancel` | nothing (or the barber's password) | done | less than 2 hours before |
| `GET /api/health` | nothing | ok | the database can't be reached |

## 7. What could go wrong?
- **Two customers press Book for the same time in the same second.** Only one may get it. The database must refuse the second one, because checking first and saving after leaves a gap between the two.
- **Someone sends a time that isn't on the list.** The server checks every rule again. It never trusts the browser.
- **The server is in another country.** Save times in UTC and show them in Beirut time.
- **Someone guesses the barber's page.** It needs a password, and the password is never in the code.

## 8. How I will check it
- A full cut at 12:30 is not offered, because it would run into lunch.
- A beard trim at 12:45 is offered.
- Monday shows no times.
- 20 customers press Book in the same second: one booking.
- After a cut at 17:00, a beard trim at 17:15 is refused and one at 17:45 is fine.
- Cancelling 1 hour before is refused for a customer and allowed for the barber.

## 9. Not now
Online payment, SMS reminders, more than one barber, customer accounts.
