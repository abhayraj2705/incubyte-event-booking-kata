# Test report

Generated from a full local run against MongoDB 7 (single-node replica set). Re-create it with:

```bash
cd backend  && npm run coverage
cd frontend && npm run coverage
```

## Summary

| Suite | Test files | Tests | Statements | Branches | Functions | Lines |
|---|---|---|---|---|---|---|
| Backend (Vitest + Supertest, real MongoDB) | 21 | **200 passed** | 95.69% | 81.70% | 99.13% | 96.85% |
| Frontend (Vitest + Testing Library, jsdom) | 16 | **84 passed** | 89.09% | 91.61% | 82.90% | 88.80% |

No skipped or failing tests. Local paths in the raw output below are replaced with `<repo>`.

## Backend: coverage

```text
=============================== Coverage summary ===============================
Statements   : 95.69% ( 356/372 )
Branches     : 81.7% ( 134/164 )
Functions    : 99.13% ( 114/115 )
Lines        : 96.85% ( 339/350 )
================================================================================
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   95.69 |     81.7 |   99.13 |   96.85 |                   
 src/config        |    87.5 |       50 |     100 |     100 |                   
  env.ts           |   83.33 |       50 |     100 |     100 | 9-22              
 src/modules/auth  |   91.17 |    81.81 |     100 |   93.65 |                   
  seedAdmin.ts     |      70 |       50 |     100 |      75 | 35-36             
  ...repository.ts |   66.66 |       50 |     100 |      75 | 49-50             
 ...dules/bookings |   96.73 |    79.59 |     100 |   97.67 |                   
  ...repository.ts |     100 |     62.5 |     100 |     100 | 59-65,75-96       
  ...controller.ts |     100 |       75 |     100 |     100 | 22                
  ...gs.service.ts |      90 |       70 |     100 |   92.59 | 39,67             
 ...modules/events |   98.41 |    88.52 |     100 |   99.14 |                   
  ...repository.ts |     100 |     87.5 |     100 |     100 | 87,97-99,157      
  ...ts.service.ts |   96.96 |       90 |     100 |   96.42 | 41                
  seedEvents.ts    |   94.73 |    66.66 |     100 |     100 | 68                
 src/shared        |   91.66 |      100 |   85.71 |    90.9 |                   
  clock.ts         |      50 |      100 |       0 |      50 | 13                
 src/shared/http   |   91.42 |    84.21 |     100 |   91.42 |                   
  ...middleware.ts |   93.33 |    83.33 |     100 |   93.33 | 38                
  errorHandler.ts  |   66.66 |       50 |     100 |   66.66 | 14-15             
  validate.ts      |     100 |     90.9 |     100 |     100 | 14                
-------------------|---------|----------|---------|---------|-------------------
```

## Frontend: coverage

```text
=============================== Coverage summary ===============================
Statements   : 89.09% ( 376/422 )
Branches     : 91.61% ( 306/334 )
Functions    : 82.9% ( 160/193 )
Lines        : 88.8% ( 341/384 )
================================================================================
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   89.09 |    91.61 |    82.9 |    88.8 |                   
 src/components    |      50 |        0 |      50 |      50 |                   
  AppDialog.tsx    |      50 |        0 |      50 |      50 | 16                
 ...ponents/layout |     100 |    93.75 |     100 |     100 |                   
  AppLayout.tsx    |     100 |     87.5 |     100 |     100 | 58                
 src/components/ui |    65.3 |    88.88 |   60.46 |    65.3 |                   
  alert.tsx        |      60 |      100 |      50 |      60 | 37,66             
  avatar.tsx       |   33.33 |      100 |   33.33 |   33.33 | 29,58-90          
  badge.tsx        |     100 |       75 |     100 |     100 | 36                
  card.tsx         |   14.28 |      100 |   14.28 |   14.28 | 23-82             
  dialog.tsx       |      80 |    83.33 |      80 |      80 | 17,29             
  ...ve-select.tsx |   66.66 |      100 |   66.66 |   66.66 | 51                
  table.tsx        |   77.77 |      100 |      75 |   77.77 | 42,97             
 ...features/admin |   90.27 |    85.07 |   88.88 |   89.55 |                   
  ...eatsModal.tsx |     100 |    82.35 |     100 |     100 | 24,43-47          
  ...ventsPage.tsx |     100 |    86.36 |     100 |     100 | 73-74,156         
  ...ventModal.tsx |     100 |    66.66 |     100 |     100 | 46-47             
  ...FormModal.tsx |     100 |     90.9 |     100 |     100 | 114-115           
  api.ts           |       0 |      100 |       0 |       0 | 19-35             
 src/features/auth |   93.25 |    94.44 |      92 |   95.12 |                   
  api.ts           |       0 |      100 |       0 |       0 | 14-20             
  session.ts       |   92.85 |    91.66 |     100 |     100 | 6                 
  useAuth.ts       |      80 |       50 |     100 |     100 | 17                
 ...tures/bookings |   86.66 |    90.74 |    87.5 |   85.36 |                   
  BookingRow.tsx   |     100 |    96.29 |     100 |     100 | 65                
  ...kingModal.tsx |     100 |     62.5 |     100 |     100 | 34,53-54          
  ...kingsPage.tsx |     100 |    91.66 |     100 |     100 | 47                
  api.ts           |       0 |      100 |       0 |       0 | 5-16              
 ...eatures/events |   90.36 |    96.15 |   80.76 |   88.73 |                   
  BookModal.tsx    |   84.37 |    91.66 |      70 |   82.75 | 53-55,98,122      
  FilterBar.tsx    |   83.33 |      100 |   66.66 |   83.33 | 21                
  api.ts           |       0 |      100 |       0 |       0 | 19-20             
 src/lib           |   97.67 |     87.5 |   94.11 |     100 |                   
  http.ts          |     100 |    66.66 |     100 |     100 | 8-32              
  useNow.ts        |    87.5 |      100 |      80 |     100 |                   
-------------------|---------|----------|---------|---------|-------------------
```

## Backend: every test

```text

 RUN  v5.1.2 <repo>/backend

 ✓ tests/integration/auth.login.test.ts > POST /api/auth/login > with correct credentials > responds 200 with the public user and a token 196ms
 ✓ tests/integration/auth.login.test.ts > POST /api/auth/login > with correct credentials > issues a JWT whose subject is the user's id and carries the role 152ms
 ✓ tests/integration/auth.login.test.ts > POST /api/auth/login > with correct credentials > matches the email case-insensitively 166ms
 ✓ tests/integration/auth.login.test.ts > POST /api/auth/login > with correct credentials > reports the admin role for an admin account created outside the API 220ms
 ✓ tests/integration/auth.login.test.ts > POST /api/auth/login > with wrong credentials > rejects a wrong password with 401 146ms
 ✓ tests/integration/auth.login.test.ts > POST /api/auth/login > with wrong credentials > rejects an unknown email with the same 401 response, so accounts cannot be discovered 85ms
 ✓ tests/integration/auth.login.test.ts > POST /api/auth/login > with missing or invalid fields > responds 400 when email is missing 77ms
 ✓ tests/integration/auth.login.test.ts > POST /api/auth/login > with missing or invalid fields > responds 400 when email is malformed 77ms
 ✓ tests/integration/auth.login.test.ts > POST /api/auth/login > with missing or invalid fields > responds 400 when password is missing 84ms
 ✓ tests/integration/auth.login.test.ts > POST /api/auth/login > with missing or invalid fields > responds 400 when password is empty 85ms
 ✓ tests/integration/auth.login.test.ts > POST /api/auth/login > with missing or invalid fields > responds 400 when fields have the wrong type 84ms
 ✓ tests/integration/auth.register.test.ts > POST /api/auth/register > with valid data > creates the user and responds 201 with the public user and a token 86ms
 ✓ tests/integration/auth.register.test.ts > POST /api/auth/register > with valid data > issues a JWT whose subject is the new user's id and carries the role 78ms
 ✓ tests/integration/auth.register.test.ts > POST /api/auth/register > with valid data > never returns the password or its hash 73ms
 ✓ tests/integration/auth.register.test.ts > POST /api/auth/register > with valid data > stores a bcrypt hash instead of the plain-text password 83ms
 ✓ tests/integration/auth.register.test.ts > POST /api/auth/register > with valid data > normalises the email to lowercase and trims the name 71ms
 ✓ tests/integration/auth.register.test.ts > POST /api/auth/register > with valid data > ignores a role in the request body, so nobody can self-register as admin 73ms
 ✓ tests/integration/auth.register.test.ts > POST /api/auth/register > with an email that is already registered > rejects the duplicate with 409 and a clear error 78ms
 ✓ tests/integration/auth.register.test.ts > POST /api/auth/register > with an email that is already registered > treats emails case-insensitively when checking for duplicates 80ms
 ✓ tests/integration/auth.register.test.ts > POST /api/auth/register > with missing or invalid fields > responds 400 when name is missing and creates no user 11ms
 ✓ tests/integration/auth.register.test.ts > POST /api/auth/register > with missing or invalid fields > responds 400 when name is blank and creates no user 12ms
 ✓ tests/integration/auth.register.test.ts > POST /api/auth/register > with missing or invalid fields > responds 400 when email is missing and creates no user 8ms
 ✓ tests/integration/auth.register.test.ts > POST /api/auth/register > with missing or invalid fields > responds 400 when email is malformed and creates no user 6ms
 ✓ tests/integration/auth.register.test.ts > POST /api/auth/register > with missing or invalid fields > responds 400 when password is missing and creates no user 9ms
 ✓ tests/integration/auth.register.test.ts > POST /api/auth/register > with missing or invalid fields > responds 400 when password is shorter than 8 characters and creates no user 7ms
 ✓ tests/integration/auth.register.test.ts > POST /api/auth/register > with missing or invalid fields > responds 400 when fields have the wrong type and creates no user 8ms
 ✓ tests/integration/seedAdmin.test.ts > seedAdmin > creates an admin account that can log in through the API 131ms
 ✓ tests/integration/seedAdmin.test.ts > seedAdmin > stores the password as a bcrypt hash and normalises the email 72ms
 ✓ tests/integration/seedAdmin.test.ts > seedAdmin > is safe to run twice: the second run changes nothing 133ms
 ✓ tests/integration/seedAdmin.test.ts > seedAdmin > refuses to create an admin when the email is invalid 7ms
 ✓ tests/integration/seedAdmin.test.ts > seedAdmin > refuses to create an admin when the password is shorter than 8 characters 4ms
 ✓ tests/integration/seedAdmin.test.ts > seedAdmin > refuses to create an admin when the name is blank 5ms
 ✓ tests/integration/bookings.book.test.ts > POST /api/events/:id/book > a valid booking > responds 201 with the booking 40ms
 ✓ tests/integration/bookings.book.test.ts > POST /api/events/:id/book > a valid booking > decreases the seats available by the number of tickets 30ms
 ✓ tests/integration/bookings.book.test.ts > POST /api/events/:id/book > a valid booking > stores the booking with user, event, tickets, total, booking time and status 26ms
 ✓ tests/integration/bookings.book.test.ts > POST /api/events/:id/book > a valid booking > allows booking exactly the remaining seats, leaving zero 24ms
 ✓ tests/integration/bookings.book.test.ts > POST /api/events/:id/book > a valid booking > keeps the booked total when the ticket price changes afterwards 37ms
 ✓ tests/integration/bookings.book.test.ts > POST /api/events/:id/book > invalid ticket counts are rejected and leave seats unchanged > zero tickets -> 400 INVALID_TICKET_COUNT 20ms
 ✓ tests/integration/bookings.book.test.ts > POST /api/events/:id/book > invalid ticket counts are rejected and leave seats unchanged > a negative number -> 400 INVALID_TICKET_COUNT 18ms
 ✓ tests/integration/bookings.book.test.ts > POST /api/events/:id/book > invalid ticket counts are rejected and leave seats unchanged > a fraction -> 400 INVALID_TICKET_COUNT 18ms
 ✓ tests/integration/bookings.book.test.ts > POST /api/events/:id/book > invalid ticket counts are rejected and leave seats unchanged > a numeric string -> 400 INVALID_TICKET_COUNT 20ms
 ✓ tests/integration/bookings.book.test.ts > POST /api/events/:id/book > invalid ticket counts are rejected and leave seats unchanged > a missing tickets field -> 400 INVALID_TICKET_COUNT 19ms
 ✓ tests/integration/bookings.book.test.ts > POST /api/events/:id/book > invalid ticket counts are rejected and leave seats unchanged > null -> 400 INVALID_TICKET_COUNT 17ms
 ✓ tests/integration/bookings.book.test.ts > POST /api/events/:id/book > business rules > rejects more tickets than the seats available 26ms
 ✓ tests/integration/bookings.book.test.ts > POST /api/events/:id/book > business rules > rejects booking a sold-out event 21ms
 ✓ tests/integration/bookings.book.test.ts > POST /api/events/:id/book > business rules > rejects an event that has already happened and leaves seats unchanged 25ms
 ✓ tests/integration/bookings.book.test.ts > POST /api/events/:id/book > business rules > rejects an event that starts exactly now and leaves seats unchanged 23ms
 ✓ tests/integration/bookings.book.test.ts > POST /api/events/:id/book > unknown or malformed event ids > responds 404 EVENT_NOT_FOUND for an event that does not exist 10ms
 ✓ tests/integration/bookings.book.test.ts > POST /api/events/:id/book > unknown or malformed event ids > responds 400 INVALID_ID for a malformed id 6ms
 ✓ tests/integration/bookings.book.test.ts > POST /api/events/:id/book > requires authentication (401) and books nothing 12ms
 ✓ tests/integration/events.search.test.ts > GET /api/events/search > filters > by name: partial and case-insensitive, upcoming events only 63ms
 ✓ tests/integration/events.search.test.ts > GET /api/events/search > filters > by venue: partial and case-insensitive 50ms
 ✓ tests/integration/events.search.test.ts > GET /api/events/search > filters > by category 56ms
 ✓ tests/integration/events.search.test.ts > GET /api/events/search > filters > by date range: from only, to only, and both (inclusive) 65ms
 ✓ tests/integration/events.search.test.ts > GET /api/events/search > filters > by price range: min only, max only, and both (inclusive) 71ms
 ✓ tests/integration/events.search.test.ts > GET /api/events/search > filters > combines several filters 54ms
 ✓ tests/integration/events.search.test.ts > GET /api/events/search > filters > returns every upcoming event, soonest first, when no filter is given 53ms
 ✓ tests/integration/events.search.test.ts > GET /api/events/search > filters > returns an empty list when nothing matches 50ms
 ✓ tests/integration/events.search.test.ts > GET /api/events/search > filters > treats regex special characters in text filters literally 61ms
 ✓ tests/integration/events.search.test.ts > GET /api/events/search > validation > responds 400 when from is after to 50ms
 ✓ tests/integration/events.search.test.ts > GET /api/events/search > validation > responds 400 when minPrice is greater than maxPrice 49ms
 ✓ tests/integration/events.search.test.ts > GET /api/events/search > validation > responds 400 when the category is not supported 51ms
 ✓ tests/integration/events.search.test.ts > GET /api/events/search > validation > responds 400 when a price is not a number 49ms
 ✓ tests/integration/events.search.test.ts > GET /api/events/search > validation > responds 400 when a price is negative 50ms
 ✓ tests/integration/events.search.test.ts > GET /api/events/search > validation > responds 400 when a date is not a valid date-time 46ms
 ✓ tests/integration/events.search.test.ts > GET /api/events/search > requires authentication (401) 47ms
 ✓ tests/integration/bookings.cancel.test.ts > POST /api/bookings/:id/cancel > by the owner before the event starts > responds 200 with the booking marked as cancelled 41ms
 ✓ tests/integration/bookings.cancel.test.ts > POST /api/bookings/:id/cancel > by the owner before the event starts > returns the tickets to the seats available and stores the new status 39ms
 ✓ tests/integration/bookings.cancel.test.ts > POST /api/bookings/:id/cancel > by the owner before the event starts > shows the booking as cancelled in My Bookings 47ms
 ✓ tests/integration/bookings.cancel.test.ts > POST /api/bookings/:id/cancel > rules > forbids another user with 403 and changes nothing 35ms
 ✓ tests/integration/bookings.cancel.test.ts > POST /api/bookings/:id/cancel > rules > rejects a second cancellation and returns the seats only once 43ms
 ✓ tests/integration/bookings.cancel.test.ts > POST /api/bookings/:id/cancel > rules > rejects cancelling once the event has started and changes nothing 31ms
 ✓ tests/integration/bookings.cancel.test.ts > POST /api/bookings/:id/cancel > rules > rejects cancelling at the exact start time and changes nothing 31ms
 ✓ tests/integration/bookings.cancel.test.ts > POST /api/bookings/:id/cancel > unknown or malformed booking ids > responds 404 BOOKING_NOT_FOUND for a booking that does not exist 9ms
 ✓ tests/integration/bookings.cancel.test.ts > POST /api/bookings/:id/cancel > unknown or malformed booking ids > responds 400 INVALID_ID for a malformed id 8ms
 ✓ tests/integration/bookings.cancel.test.ts > POST /api/bookings/:id/cancel > requires authentication (401) and changes nothing 24ms
 ✓ tests/integration/bookings.concurrency.test.ts > concurrent bookings > sells the last seat exactly once when 20 users try to book it at the same time 170ms
 ✓ tests/integration/bookings.concurrency.test.ts > concurrent bookings > never sells more seats than exist when many multi-ticket bookings race 101ms
 ✓ tests/integration/events.update-delete.test.ts > updating and deleting events > PUT /api/events/:id > updates the given fields and responds 200 with the whole event 21ms
 ✓ tests/integration/events.update-delete.test.ts > updating and deleting events > PUT /api/events/:id > persists the change 19ms
 ✓ tests/integration/events.update-delete.test.ts > updating and deleting events > PUT /api/events/:id > allows an update that keeps the event's own code 19ms
 ✓ tests/integration/events.update-delete.test.ts > updating and deleting events > PUT /api/events/:id > allows changing the code to a new, unused code 17ms
 ✓ tests/integration/events.update-delete.test.ts > updating and deleting events > PUT /api/events/:id > rejects changing the code to another event's code with 409 and leaves the event unchanged 26ms
 ✓ tests/integration/events.update-delete.test.ts > updating and deleting events > PUT /api/events/:id > responds 404 EVENT_NOT_FOUND for an id that does not exist 8ms
 ✓ tests/integration/events.update-delete.test.ts > updating and deleting events > PUT /api/events/:id > responds 400 INVALID_ID for a malformed id instead of failing 5ms
 ✓ tests/integration/events.update-delete.test.ts > updating and deleting events > PUT /api/events/:id > responds 400 when the body is empty and changes nothing 13ms
 ✓ tests/integration/events.update-delete.test.ts > updating and deleting events > PUT /api/events/:id > responds 400 when it tries to set seats directly (seats change only via bookings and add-seats) and changes nothing 15ms
 ✓ tests/integration/events.update-delete.test.ts > updating and deleting events > PUT /api/events/:id > responds 400 when the category is not supported and changes nothing 16ms
 ✓ tests/integration/events.update-delete.test.ts > updating and deleting events > PUT /api/events/:id > responds 400 when the ticket price is negative and changes nothing 15ms
 ✓ tests/integration/events.update-delete.test.ts > updating and deleting events > PUT /api/events/:id > responds 400 when the name is blank and changes nothing 16ms
 ✓ tests/integration/events.update-delete.test.ts > updating and deleting events > PUT /api/events/:id > responds 400 when the date is invalid and changes nothing 15ms
 ✓ tests/integration/events.update-delete.test.ts > updating and deleting events > PUT /api/events/:id > forbids normal users (403) and requires authentication (401) 17ms
 ✓ tests/integration/events.update-delete.test.ts > updating and deleting events > DELETE /api/events/:id > deletes the event and responds 204 21ms
 ✓ tests/integration/events.update-delete.test.ts > updating and deleting events > DELETE /api/events/:id > frees the event code for reuse 24ms
 ✓ tests/integration/events.update-delete.test.ts > updating and deleting events > DELETE /api/events/:id > responds 404 EVENT_NOT_FOUND for an id that does not exist 11ms
 ✓ tests/integration/events.update-delete.test.ts > updating and deleting events > DELETE /api/events/:id > responds 400 INVALID_ID for a malformed id 7ms
 ✓ tests/integration/events.update-delete.test.ts > updating and deleting events > DELETE /api/events/:id > forbids normal users (403) and keeps the event 13ms
 ✓ tests/integration/events.add-seats.test.ts > POST /api/events/:id/add-seats > adds the seats and responds 200 with the updated event 23ms
 ✓ tests/integration/events.add-seats.test.ts > POST /api/events/:id/add-seats > makes a sold-out event bookable again 33ms
 ✓ tests/integration/events.add-seats.test.ts > POST /api/events/:id/add-seats > adds every seat when several admins add seats at the same time 52ms
 ✓ tests/integration/events.add-seats.test.ts > POST /api/events/:id/add-seats > rejects zero seats with 400 and leaves seats unchanged 16ms
 ✓ tests/integration/events.add-seats.test.ts > POST /api/events/:id/add-seats > rejects a negative number with 400 and leaves seats unchanged 15ms
 ✓ tests/integration/events.add-seats.test.ts > POST /api/events/:id/add-seats > rejects a fraction with 400 and leaves seats unchanged 17ms
 ✓ tests/integration/events.add-seats.test.ts > POST /api/events/:id/add-seats > rejects a numeric string with 400 and leaves seats unchanged 17ms
 ✓ tests/integration/events.add-seats.test.ts > POST /api/events/:id/add-seats > rejects a missing seats field with 400 and leaves seats unchanged 15ms
 ✓ tests/integration/events.add-seats.test.ts > POST /api/events/:id/add-seats > responds 404 EVENT_NOT_FOUND for an event that does not exist 9ms
 ✓ tests/integration/events.add-seats.test.ts > POST /api/events/:id/add-seats > responds 400 INVALID_ID for a malformed id 6ms
 ✓ tests/integration/events.add-seats.test.ts > POST /api/events/:id/add-seats > forbids normal users (403) and leaves seats unchanged 14ms
 ✓ tests/integration/events.add-seats.test.ts > POST /api/events/:id/add-seats > requires authentication (401) 13ms
 ✓ tests/integration/bookings.me.test.ts > GET /api/bookings/me > returns only the logged-in user's bookings, newest first 58ms
 ✓ tests/integration/bookings.me.test.ts > GET /api/bookings/me > includes the booking details and the event's details 29ms
 ✓ tests/integration/bookings.me.test.ts > GET /api/bookings/me > shows the price paid, even after the event's price changes 37ms
 ✓ tests/integration/bookings.me.test.ts > GET /api/bookings/me > returns an empty list when the user has no bookings 27ms
 ✓ tests/integration/bookings.me.test.ts > GET /api/bookings/me > requires authentication (401) 6ms
 ✓ tests/integration/events.list.test.ts > GET /api/events > returns only upcoming events, soonest first 37ms
 ✓ tests/integration/events.list.test.ts > GET /api/events > treats an event starting exactly now as already started 23ms
 ✓ tests/integration/events.list.test.ts > GET /api/events > still lists sold-out upcoming events, so the UI can show them as sold out 19ms
 ✓ tests/integration/events.list.test.ts > GET /api/events > returns each event in the public event format 25ms
 ✓ tests/integration/events.list.test.ts > GET /api/events > returns an empty list when there are no upcoming events 18ms
 ✓ tests/integration/events.list.test.ts > GET /api/events > uses the injected clock, not the real time 16ms
 ✓ tests/integration/events.list.test.ts > GET /api/events > requires authentication (401) 6ms
 ✓ tests/integration/events.create.test.ts > POST /api/events > as an admin with valid data > creates the event and responds 201 with it 11ms
 ✓ tests/integration/events.create.test.ts > POST /api/events > as an admin with valid data > normalises the event code to trimmed upper case 10ms
 ✓ tests/integration/events.create.test.ts > POST /api/events > as an admin with valid data > accepts every supported category 34ms
 ✓ tests/integration/events.create.test.ts > POST /api/events > as an admin with valid data > accepts a free event with no seats yet (both zero) 10ms
 ✓ tests/integration/events.create.test.ts > POST /api/events > unique event code > rejects a duplicate code with 409 and a clear error 17ms
 ✓ tests/integration/events.create.test.ts > POST /api/events > unique event code > treats codes that differ only in case or spacing as duplicates 18ms
 ✓ tests/integration/events.create.test.ts > POST /api/events > access control > requires authentication (401) 8ms
 ✓ tests/integration/events.create.test.ts > POST /api/events > access control > forbids normal users (403) 7ms
 ✓ tests/integration/events.create.test.ts > POST /api/events > validation > responds 400 when the event code is missing and creates nothing 7ms
 ✓ tests/integration/events.create.test.ts > POST /api/events > validation > responds 400 when the event code has invalid characters and creates nothing 7ms
 ✓ tests/integration/events.create.test.ts > POST /api/events > validation > responds 400 when the name is blank and creates nothing 6ms
 ✓ tests/integration/events.create.test.ts > POST /api/events > validation > responds 400 when the venue is blank and creates nothing 7ms
 ✓ tests/integration/events.create.test.ts > POST /api/events > validation > responds 400 when the category is not supported and creates nothing 7ms
 ✓ tests/integration/events.create.test.ts > POST /api/events > validation > responds 400 when the date is not a valid date-time and creates nothing 7ms
 ✓ tests/integration/events.create.test.ts > POST /api/events > validation > responds 400 when the ticket price is negative and creates nothing 6ms
 ✓ tests/integration/events.create.test.ts > POST /api/events > validation > responds 400 when the ticket price has more than 2 decimals and creates nothing 6ms
 ✓ tests/integration/events.create.test.ts > POST /api/events > validation > responds 400 when the ticket price is a string and creates nothing 6ms
 ✓ tests/integration/events.create.test.ts > POST /api/events > validation > responds 400 when the seats are negative and creates nothing 6ms
 ✓ tests/integration/events.create.test.ts > POST /api/events > validation > responds 400 when the seats are not a whole number and creates nothing 7ms
 ✓ tests/integration/events.create.test.ts > POST /api/events > validation > responds 400 when the seats are missing and creates nothing 7ms
 ✓ tests/integration/bookings.cancel-concurrency.test.ts > concurrent cancellations of the same booking > cancels once and returns the tickets exactly once 99ms
 ✓ tests/integration/events.delete-with-bookings.test.ts > DELETE /api/events/:id when the event has bookings > refuses with 409 EVENT_HAS_BOOKINGS while a confirmed booking exists, and keeps the event 32ms
 ✓ tests/integration/events.delete-with-bookings.test.ts > DELETE /api/events/:id when the event has bookings > allows deleting once every booking has been cancelled 47ms
 ✓ tests/integration/seedEvents.test.ts > seedEvents > creates upcoming demo events that the API lists 44ms
 ✓ tests/integration/seedEvents.test.ts > seedEvents > dates every event after now 44ms
 ✓ tests/integration/seedEvents.test.ts > seedEvents > covers every category and the interesting seat states 33ms
 ✓ tests/integration/seedEvents.test.ts > seedEvents > is safe to run twice: the second run creates nothing 47ms
 ✓ tests/integration/auth.middleware.test.ts > authenticate middleware > lets a request with a valid token through and exposes who made it 7ms
 ✓ tests/integration/auth.middleware.test.ts > authenticate middleware > rejects a request without an Authorization header with 401 AUTH_REQUIRED 5ms
 ✓ tests/integration/auth.middleware.test.ts > authenticate middleware > rejects a header that does not use the Bearer scheme 5ms
 ✓ tests/integration/auth.middleware.test.ts > authenticate middleware > rejects a token that is not a JWT with 401 INVALID_TOKEN 5ms
 ✓ tests/integration/auth.middleware.test.ts > authenticate middleware > rejects a token that is signed with a different secret with 401 INVALID_TOKEN 5ms
 ✓ tests/integration/auth.middleware.test.ts > authenticate middleware > rejects a token that has expired with 401 INVALID_TOKEN 6ms
 ✓ tests/integration/auth.middleware.test.ts > authenticate middleware > rejects a token that has no subject with 401 INVALID_TOKEN 5ms
 ✓ tests/integration/auth.middleware.test.ts > authenticate middleware > rejects a token that carries an unknown role with 401 INVALID_TOKEN 6ms
 ✓ tests/integration/auth.middleware.test.ts > requireAdmin middleware > lets an admin through 5ms
 ✓ tests/integration/auth.middleware.test.ts > requireAdmin middleware > rejects a normal user with 403 ADMIN_ONLY 5ms
 ✓ tests/integration/auth.middleware.test.ts > requireAdmin middleware > still requires authentication first (401, not 403) 4ms
 ✓ tests/unit/ticketCount.test.ts > TicketCount > accepts 1 tickets 1ms
 ✓ tests/unit/ticketCount.test.ts > TicketCount > accepts 2 tickets 2ms
 ✓ tests/unit/ticketCount.test.ts > TicketCount > accepts 10 tickets 2ms
 ✓ tests/unit/ticketCount.test.ts > TicketCount > accepts 500 tickets 1ms
 ✓ tests/unit/ticketCount.test.ts > TicketCount > rejects zero with a clear 400 INVALID_TICKET_COUNT error 1ms
 ✓ tests/unit/ticketCount.test.ts > TicketCount > rejects a negative number with a clear 400 INVALID_TICKET_COUNT error 1ms
 ✓ tests/unit/ticketCount.test.ts > TicketCount > rejects a fraction with a clear 400 INVALID_TICKET_COUNT error 2ms
 ✓ tests/unit/ticketCount.test.ts > TicketCount > rejects NaN with a clear 400 INVALID_TICKET_COUNT error 1ms
 ✓ tests/unit/ticketCount.test.ts > TicketCount > rejects Infinity with a clear 400 INVALID_TICKET_COUNT error 1ms
 ✓ tests/unit/ticketCount.test.ts > TicketCount > rejects a numeric string with a clear 400 INVALID_TICKET_COUNT error 1ms
 ✓ tests/unit/ticketCount.test.ts > TicketCount > rejects null with a clear 400 INVALID_TICKET_COUNT error 2ms
 ✓ tests/unit/ticketCount.test.ts > TicketCount > rejects a missing value with a clear 400 INVALID_TICKET_COUNT error 2ms
 ✓ tests/unit/ticketCount.test.ts > TicketCount > rejects a boolean with a clear 400 INVALID_TICKET_COUNT error 2ms
 ✓ tests/unit/booking.domain.test.ts > hasStarted > is false before the start time 3ms
 ✓ tests/unit/booking.domain.test.ts > hasStarted > is true exactly at the start time 2ms
 ✓ tests/unit/booking.domain.test.ts > hasStarted > is true after the start time 1ms
 ✓ tests/unit/booking.domain.test.ts > assertCanReserve > allows booking fewer tickets than the seats available 1ms
 ✓ tests/unit/booking.domain.test.ts > assertCanReserve > allows booking exactly the remaining seats 1ms
 ✓ tests/unit/booking.domain.test.ts > assertCanReserve > allows booking an event that starts a millisecond from now 1ms
 ✓ tests/unit/booking.domain.test.ts > assertCanReserve > rejects more tickets than the seats available, saying how many are left 2ms
 ✓ tests/unit/booking.domain.test.ts > assertCanReserve > uses the singular for a single remaining seat 2ms
 ✓ tests/unit/booking.domain.test.ts > assertCanReserve > rejects any booking for a sold-out event 2ms
 ✓ tests/unit/booking.domain.test.ts > assertCanReserve > rejects an event that has already happened 1ms
 ✓ tests/unit/booking.domain.test.ts > assertCanReserve > rejects an event that starts exactly now 2ms
 ✓ tests/unit/booking.domain.test.ts > assertCanReserve > reports a past event as started even when it is also sold out 2ms
 ✓ tests/unit/booking.domain.test.ts > placeBooking > records who booked what, when, and as confirmed 1ms
 ✓ tests/unit/booking.domain.test.ts > placeBooking > snapshots the total as the ticket price at booking time multiplied by the tickets 1ms
 ✓ tests/unit/booking.domain.test.ts > placeBooking > keeps totals exact by working in whole cents 1ms
 ✓ tests/unit/booking.domain.test.ts > placeBooking > gives a free event a total of zero 2ms
 ✓ tests/unit/booking.cancel.test.ts > assertCancellable > lets the owner cancel a confirmed booking before the event starts 1ms
 ✓ tests/unit/booking.cancel.test.ts > assertCancellable > lets the owner cancel up to a millisecond before the start 3ms
 ✓ tests/unit/booking.cancel.test.ts > assertCancellable > forbids anyone but the owner with 403 NOT_BOOKING_OWNER 1ms
 ✓ tests/unit/booking.cancel.test.ts > assertCancellable > rejects cancelling a booking twice with 400 BOOKING_ALREADY_CANCELLED 1ms
 ✓ tests/unit/booking.cancel.test.ts > assertCancellable > rejects cancelling once the event has already happened 1ms
 ✓ tests/unit/booking.cancel.test.ts > assertCancellable > rejects cancelling once the event starts exactly now 2ms
 ✓ tests/unit/booking.cancel.test.ts > assertCancellable > checks ownership first, so other users learn nothing about the booking 2ms
 ✓ tests/unit/booking.cancel.test.ts > assertCancellable > reports an already-cancelled booking before a started event 1ms
 ✓ tests/integration/health.test.ts > walking skeleton > responds to GET /api/health 4ms
 ✓ tests/integration/health.test.ts > walking skeleton > is connected to the MongoDB test database running as a replica set 3ms
 ✓ tests/unit/auth.service.test.ts > AuthService.register > reports a conflict when a concurrent registration wins the race for the same email 2ms
 ✓ tests/unit/auth.service.test.ts > AuthService.register > lets unexpected persistence errors propagate unchanged 1ms

 Test Files  21 passed (21)
      Tests  200 passed (200)
   Start at  02:38:05
   Duration  7.90s (tests 82%, setup 8%, import 7%, transform 2%)

```

## Frontend: every test

```text

 RUN  v5.1.2 <repo>/frontend

 ✓ src/features/auth/session.test.ts > session storage > returns the saved session 4ms
 ✓ src/features/auth/session.test.ts > session storage > returns null when nothing is saved 1ms
 ✓ src/features/auth/session.test.ts > session storage > returns null after the session is cleared 2ms
 ✓ src/features/auth/session.test.ts > session storage > ignores stored data that is not a session 2ms
 ✓ src/features/events/filters.test.ts > toEventFilters > sends no parameters for an empty form 4ms
 ✓ src/features/events/filters.test.ts > toEventFilters > trims text, keeps the category and turns prices into numbers 1ms
 ✓ src/features/events/filters.test.ts > toEventFilters > ignores text that is only spaces 1ms
 ✓ src/features/events/filters.test.ts > toEventFilters > covers whole days in local time: from the start of the first day to the end of the last 1ms
 ✓ src/features/bookings/bookingRules.test.ts > eventAvailability > is available when the event is in the future and has seats 3ms
 ✓ src/features/bookings/bookingRules.test.ts > eventAvailability > is sold out when no seats are left 1ms
 ✓ src/features/bookings/bookingRules.test.ts > eventAvailability > is started when the event starts exactly now 1ms
 ✓ src/features/bookings/bookingRules.test.ts > eventAvailability > reports started before sold out 1ms
 ✓ src/features/bookings/bookingRules.test.ts > canBook > allows booking an available event 0ms
 ✓ src/features/bookings/bookingRules.test.ts > canBook > refuses a sold-out event 0ms
 ✓ src/features/bookings/bookingRules.test.ts > canBook > refuses an event that has started 0ms
 ✓ src/features/bookings/bookingRules.test.ts > canCancel > allows cancelling a confirmed booking for a future event 0ms
 ✓ src/features/bookings/bookingRules.test.ts > canCancel > refuses a booking that is already cancelled 1ms
 ✓ src/features/bookings/bookingRules.test.ts > canCancel > refuses once the event has started 1ms
 ✓ src/features/bookings/bookingRules.test.ts > canCancel > refuses when the event no longer exists 0ms
 ✓ src/features/admin/eventForm.test.ts > toNewEvent > converts the form into the create-event request 4ms
 ✓ src/features/admin/eventForm.test.ts > toEventDetails > leaves seats out of an update 3ms
 ✓ src/features/admin/eventForm.test.ts > toFormValues > prefills the form, showing the date in local time 1ms
 ✓ src/lib/apiError.test.ts > getErrorMessage > uses the message from the API error body 3ms
 ✓ src/lib/apiError.test.ts > getErrorMessage > explains a request that got no response 1ms
 ✓ src/lib/apiError.test.ts > getErrorMessage > falls back to a generic message for an unexpected error body 0ms
 ✓ src/lib/apiError.test.ts > getErrorMessage > falls back to a generic message for errors that are not from the API 1ms
 ✓ src/features/auth/guards.test.tsx > RequireAuth > sends a logged-out visitor to the login page 101ms
 ✓ src/features/auth/guards.test.tsx > RequireAuth > shows the page to a logged-in user 16ms
 ✓ src/features/auth/guards.test.tsx > RequireAdmin > sends a regular user back to the events page 13ms
 ✓ src/features/auth/guards.test.tsx > RequireAdmin > sends a logged-out visitor to the login page 8ms
 ✓ src/features/auth/guards.test.tsx > RequireAdmin > shows the page to an admin 7ms
 ✓ src/features/auth/AuthContext.test.tsx > AuthProvider > restores the saved session on load 69ms
 ✓ src/features/auth/AuthContext.test.tsx > AuthProvider > sends the token with API requests 270ms
 ✓ src/features/auth/AuthContext.test.tsx > AuthProvider > logs out and forgets the session 76ms
 ✓ src/features/auth/AuthContext.test.tsx > AuthProvider > logs out when the API rejects the token 103ms
 ✓ src/features/events/EventCard.test.tsx > EventCard > shows the event details and books it 395ms
 ✓ src/features/events/EventCard.test.tsx > EventCard > says "1 seat left" for the last seat 13ms
 ✓ src/features/events/EventCard.test.tsx > EventCard > marks a sold-out event and disables booking 23ms
 ✓ src/features/events/EventCard.test.tsx > EventCard > marks an event that has started and disables booking 29ms
 ✓ src/features/auth/LoginPage.test.tsx > LoginPage > shows validation errors and does not call the API for an empty form 335ms
 ✓ src/features/bookings/MyBookingsPage.test.tsx > MyBookingsPage > lists each booking with its event, tickets, total and status 260ms
 ✓ src/features/admin/AdminEventsPage.test.tsx > AdminEventsPage > lists the events with their code and seats 110ms
 ✓ src/features/bookings/MyBookingsPage.test.tsx > MyBookingsPage > offers to cancel only bookings that can still be cancelled 109ms
 ✓ src/features/bookings/MyBookingsPage.test.tsx > MyBookingsPage > shows a booking whose event was deleted 47ms
 ✓ src/features/events/DashboardPage.test.tsx > DashboardPage > lists the upcoming events 301ms
 ✓ src/App.test.tsx > App routes > sends a logged-out visitor to the login page 209ms
 ✓ src/App.test.tsx > App routes > shows a user the dashboard with links to events and their bookings, but not admin 97ms
 ✓ src/features/events/DashboardPage.test.tsx > DashboardPage > says so when no event matches 48ms
 ✓ src/features/events/DashboardPage.test.tsx > DashboardPage > shows an error when the events cannot be loaded 40ms
 ✓ src/features/events/BookModal.test.tsx > BookModal > shows the total for the chosen number of tickets 338ms
 ✓ src/features/auth/RegisterPage.test.tsx > RegisterPage > requires a name and a password of at least 8 characters 694ms
 ✓ src/App.test.tsx > App routes > shows an admin the admin link and page 69ms
 ✓ src/App.test.tsx > App routes > opens My Bookings 27ms
 ✓ src/features/bookings/MyBookingsPage.test.tsx > MyBookingsPage > cancels a booking after confirmation and reloads the list 214ms
 ✓ src/App.test.tsx > App routes > logs out back to the login page 147ms
 ✓ src/features/auth/LoginPage.test.tsx > LoginPage > logs in, remembers the session and goes to the events page 480ms
 ✓ src/features/events/BookModal.test.tsx > BookModal > does not allow more tickets than seats left 218ms
 ✓ src/App.test.tsx > App routes > sends a logged-in user away from the login page 32ms
 ✓ src/App.test.tsx > App routes > sends unknown addresses to the dashboard 30ms
 ✓ src/features/bookings/MyBookingsPage.test.tsx > MyBookingsPage > keeps the booking when the user changes their mind 155ms
 ✓ src/features/bookings/MyBookingsPage.test.tsx > MyBookingsPage > shows the error when cancelling fails 112ms
 ✓ src/features/bookings/MyBookingsPage.test.tsx > MyBookingsPage > has an empty state that links to the events 26ms
 ✓ src/features/events/BookModal.test.tsx > BookModal > requires at least one whole ticket 171ms
 ✓ src/features/events/DashboardPage.test.tsx > DashboardPage > searches with the chosen filters 382ms
 ✓ src/features/events/DashboardPage.test.tsx > DashboardPage > books an event and reloads the list to show the new seat count 208ms
 ✓ src/features/auth/LoginPage.test.tsx > LoginPage > shows the error returned by the API 390ms
 ✓ src/features/auth/LoginPage.test.tsx > LoginPage > links to the registration page 23ms
 ✓ src/features/events/BookModal.test.tsx > BookModal > books the tickets and closes 157ms
 ✓ src/features/auth/RegisterPage.test.tsx > RegisterPage > creates the account, logs in and goes to the events page 543ms
 ✓ src/features/events/BookModal.test.tsx > BookModal > shows the error from the API and stays open 95ms
 ✓ src/features/events/BookModal.test.tsx > BookModal > closes on cancel without booking 67ms
 ✓ src/features/admin/AdminEventsPage.test.tsx > AdminEventsPage > creates an event 1068ms
 ✓ src/features/admin/AdminEventsPage.test.tsx > AdminEventsPage > validates the new event before sending it 149ms
 ✓ src/features/auth/RegisterPage.test.tsx > RegisterPage > shows the error returned by the API 511ms
 ✓ src/features/auth/RegisterPage.test.tsx > RegisterPage > links to the login page 19ms
 ✓ src/features/admin/AdminEventsPage.test.tsx > AdminEventsPage > shows an API refusal in the form 620ms
 ✓ src/lib/format.test.ts > formatPrice > shows rupees with two decimals 2ms
 ✓ src/lib/format.test.ts > formatPrice > groups thousands 0ms
 ✓ src/lib/format.test.ts > formatDateTime > shows the date including the year 0ms
 ✓ src/features/admin/AdminEventsPage.test.tsx > AdminEventsPage > edits an event without touching its seats 320ms
 ✓ src/features/admin/AdminEventsPage.test.tsx > AdminEventsPage > adds seats to an event 166ms
 ✓ src/features/admin/AdminEventsPage.test.tsx > AdminEventsPage > requires at least one seat to add 190ms
 ✓ src/features/admin/AdminEventsPage.test.tsx > AdminEventsPage > deletes an event after confirmation 137ms
 ✓ src/features/admin/AdminEventsPage.test.tsx > AdminEventsPage > explains when an event with bookings cannot be deleted 129ms

 Test Files  16 passed (16)
      Tests  84 passed (84)
   Start at  02:38:16
   Duration  11.77s (environment 67%, import 13%, setup 10%, tests 8%, transform 1%, worker 1%)

```
