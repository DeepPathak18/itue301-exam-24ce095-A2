# MediSlot Backend

## Measuring doctor endpoint response times in Postman

1. Start the backend and open a request for `GET http://localhost:5000/api/v1/doctors`.
2. Run three measurement cycles. At the start of each cycle, make the cache miss by either waiting at least 60 seconds after the last GET or sending an authorized `PATCH /api/v1/doctors/:id` request to toggle a doctor's availability. For PATCH, use a doctor/admin bearer token.
3. Send the GET request. In the response's **Headers** tab, confirm `X-Cache: MISS`; record the response time shown at the top right of Postman as that cycle's MISS.
4. Immediately send the same GET request again without waiting or toggling. Confirm `X-Cache: HIT` in **Headers** and record the top-right response time as that cycle's HIT.
5. After three cycles, fill the table below. You should have exactly three MISS and three HIT measurements.

| Sample | Cache result (`X-Cache`) | Postman response time |
|---|---|---|
| MISS 1 | MISS | ___ ms |
| MISS 2 | MISS | ___ ms |
| MISS 3 | MISS | ___ ms |
| HIT 1 | HIT | ___ ms |
| HIT 2 | HIT | ___ ms |
| HIT 3 | HIT | ___ ms |
