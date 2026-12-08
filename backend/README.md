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

## Appointment Postman tests

Set `baseUrl` to `http://localhost:5000`. Use bearer-token variables for accounts with the indicated roles and a seeded doctor; use a date in `YYYY-MM-DD` format that is today or later.

| Test | Request | Expected result |
|---|---|---|
| Book appointment | `POST {{baseUrl}}/api/v1/appointments`, Bearer `{{patientToken}}`; JSON body `{"doctorId":"{{doctorId}}","date":"{{futureDate}}","timeSlot":"10:00","visitType":"in-person","fee":1}` | **201**; response has `success: true` and an appointment in `data`. The saved fee comes from the doctor's consultation fee, not the submitted `fee`. |
| Double-book same slot | Repeat the booking with the same doctor, date, and time slot | **409**, `This time slot is already booked for the selected doctor`. |
| Past date | `POST {{baseUrl}}/api/v1/appointments` with the patient token; use the previous local date as `date` | **400** with an `errors` array. |
| Invalid slot | `POST {{baseUrl}}/api/v1/appointments` with the patient token; use a valid doctor and future date, but `timeSlot: "08:00"` | **400** with an `errors` array. |
| Unavailable doctor | First toggle the doctor unavailable using `PATCH {{baseUrl}}/api/v1/doctors/{{doctorId}}` with a doctor/admin token. Then POST a valid booking for that doctor | **400**, `Doctor not found or not available`. |
| Cancel another patient's appointment | Create an appointment using patient A, then `PATCH {{baseUrl}}/api/v1/appointments/{{appointmentId}}/cancel` with patient B's token | **403**, `You can only cancel your own appointment`. |
| Skip a status | For a booked appointment, `PATCH {{baseUrl}}/api/v1/appointments/{{appointmentId}}/status` with a doctor token and JSON body `{"status":"in-consultation"}` | **400**, `Invalid transition from booked to in-consultation (forward, one step only)`. |

For the reminder-order check, submit a successful booking and inspect the backend console. The request logger should finish the POST before the delayed reminder's `done` line:

```text
[REMINDER] start 2026-12-08T08:00:00.000Z for MS...
[POST] [/api/v1/appointments] [201] [12.34 ms]
[REMINDER] done 2026-12-08T08:00:02.000Z – SMS sent: MS... with Dr. ... on YYYY-MM-DD at 10:00
```

The timestamps, appointment number, doctor name, URL, and request duration will vary. The reminder runs asynchronously and should complete about two seconds after its `start` log.
