# Emergency SOS and Trusted Contacts API

The SOS and contacts API is mounted under `/api/v1` only when `SOS_ENABLED=true`.
All routes require the existing JWT authentication cookie or bearer token.

## Emergency contacts

### List contacts

`GET /api/v1/contacts`

### Create contact

`POST /api/v1/contacts`

```json
{
  "fullName": "Asha Singh",
  "phone": "+919876543211",
  "relationship": "Sister",
  "email": "asha@example.com",
  "isPrimary": true
}
```

### Update contact

`PATCH /api/v1/contacts/:id`

### Delete contact

`DELETE /api/v1/contacts/:id`

### Mark primary

`PATCH /api/v1/contacts/:id/primary`

### Send OTP

`POST /api/v1/contacts/:id/send-code`

Returns the expiry and provider delivery state. The OTP is not returned by the API.
With `SMS_PROVIDER=console`, the code is logged only in the server console and no real
SMS is sent.

### Confirm OTP

`POST /api/v1/contacts/:id/confirm-code`

```json
{
  "code": "123456"
}
```

## SOS

### Activate

`POST /api/v1/sos/activate`

```json
{
  "coordinates": [77.1025, 28.7041],
  "accuracy": 12
}
```

The response contains the SOS and notification records. A failed or skipped SMS never
reverses activation.

### Get active SOS

`GET /api/v1/sos/active`

### Get SOS history

`GET /api/v1/sos/history?skip=0&limit=20`

### Cancel

`PATCH /api/v1/sos/:id/cancel`

### Mark safe / resolve

`PATCH /api/v1/sos/:id/resolve`

### Update location

`PATCH /api/v1/sos/:id/location`

```json
{
  "coordinates": [77.1030, 28.7045],
  "accuracy": 9
}
```

This updates the active SOS but does not send later locations to contacts.

### Explicitly share updated location

`PATCH /api/v1/sos/:id/share-location`

```json
{
  "coordinates": [77.1030, 28.7045],
  "accuracy": 9
}
```

This both updates the SOS and notifies verified contacts once for this kind of update.

## Existing Emergency APIs

- `GET /api/v1/emergency/nearby`
- `PATCH /api/v1/emergency/:id/accept`
- `GET /api/v1/emergency/:id`
- Existing Report Emergency routes remain unchanged.

SOS items are represented by the existing Emergency model with `source: "sos"`,
`type: "other"` and `severity: "critical"`. Nearby responders receive an SOS first,
with approximate coordinates until the SOS is accepted.

## Notification statuses

- `queued`: record created, provider not yet completed
- `sent_to_provider`: accepted by an SMS provider
- `delivered`: only when a confirmed delivery status is available
- `failed`: provider or delivery operation failed
- `skipped`: console provider intentionally did not send a real SMS

The console provider is the default and app works fully for SOS state management
without carrier credentials. Twilio trial accounts can only message numbers that
have been verified with Twilio. SMS to India also requires applicable sender and
regulatory registration/approval.
