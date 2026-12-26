# Incidents

## 1. Late-night leads missing from the morning summary

**How I found it:** I used an AI tool to look at `server/lib/digest.js`. Then I added a test with TZ=UTC. It failed: the summary window started at 00:00 UTC (5:30 AM IST), not at 12:00 AM IST.

**Cause:** `start` had no timezone offset, so it used the server's local time. The code assumed Lambda runs in IST because it is in Mumbai, but Lambda's clock is UTC by default. Leads from 12:00 AM to 5:30 AM IST were skipped.

**Fix:** Added `+05:30` to `start`, matching `end`.

## 2. "Leads today" counter drops to zero

**How I found it:** I used an AI tool to look at `server/app.js`. I added a test with two copies of the API: a lead sent to one was not counted by the other.

**Cause:** The count was kept in memory. Lambda runs several copies and shuts idle ones down, so each had its own count, starting at zero.

**Fix:** `/api/stats` now counts today's leads (from IST midnight) in the database.

## 3. Leads list takes several seconds to load

**How I found it:** I used an AI tool to look at the list route in 
`server/app.js`. I added a test that counts database queries: 20 leads needed 42 queries.

**Cause:** For every lead the API ran two more queries (owner name and notes count). With a ~10 ms round trip each, 400 leads take about 8 seconds.

**Fix:** One query now returns the leads with owner name and notes count.

## 4. A sales manager can see Accounts leads

**How I found it:** I used an AI tool to look at `server/lib/access.js` and the lead routes. I added a test where a sales manager lists, opens and comments on an accounts lead.

**Cause:** Managers were treated like admins and got every lead. Also, opening a lead or adding a note by id did not check permissions for anyone.

**Fix:** Managers are limited to their own team, and both by-id routes now use the same access rule as the list.

## 5. Notes show up empty after the migration

**How I found it:** I used an AI tool to look at the migration files. I added a test that writes a note before migration 003 and reads it after: the content was empty.

**Cause:** 003 copied `body` to `content` only `WHERE content IS NOT NULL`. The new column was empty on every row, so nothing was copied. The text was still safe in `body`.

**Fix:** Added migration 004 to copy `body` where `content` is empty. I did not edit 003 because it has already run in production.

## 6. Duplicate leads and duplicate thank-you messages

**How I found it:** I used an AI tool to look at the form and `POST /api/leads`. I added a test that sends the same `submission_id` twice at once: it saved two leads and sent two emails.

**Cause:** The form sends a `submission_id`, but the server never checked it.

**Fix:** Migration 005 makes `submission_id` unique. The lead is saved first, and the email is sent only for a new row. Limitation: if sending the email fails, the lead stays saved and a retry does not resend it.