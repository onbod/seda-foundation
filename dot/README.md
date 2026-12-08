# Dream Big for Children: Dash dot

A mini app inside Monime's Dash app that lets people donate without leaving Dash.
It's a separate npm project (not part of the pnpm workspace).

```sh
npm install
npm run dev                         # browser simulator at http://localhost:3680
monime dot dev --device             # also serve it to your phone (scan the QR in Dash)
```

The backend must be running (`pnpm dev` at the repo root) on the URL in `.env` (`API_URL`).

## How a donation works

1. `POST /donations/dash` on the API records a **pending** donation and returns its `reference`.
2. The dot opens Dash's payment sheet (`this.dash.payments.request`) with that reference as the order reference.
3. The dot sends the payment's ids to `POST /payments/dash/:reference/confirm`. The API re-reads
   the payment from Monime and checks its reference and amount before marking the donation paid.
   The dot's own result is never trusted.

Code: `pages/index/` (`view.dml`, `state.ts`, `controller.ts`).

## Testing on a phone

`localhost` on the phone is the phone, not this computer. For `--device`:

1. Set `API_URL=http://<this computer's LAN IP>:4000/api/v1` in `.env`.
2. Add that IP to `network.hosts` in `dot.json`.
3. Payments in a live test are **real money**.

## Publishing

1. Deploy the API to a public HTTPS domain. Put it in `.env` (`API_URL`) and in `network.hosts`,
   and remove `localhost` (`monime dot build` refuses local hosts).
2. `monime dot register` (once), then `monime dot publish`, then add testers and `monime dot release`.

## Windows note

If `monime dot …` fails with `'C:\Program' is not recognized`, the Dot tools are calling npm from
`C:\Program Files` without quotes. Put a folder without spaces first on `PATH` containing an
`npm.cmd` that runs `"C:\Program Files\nodejs\npm.cmd" %*`.
