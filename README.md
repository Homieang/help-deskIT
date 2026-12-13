# Helpdesk IT

A responsive React sign-in page for an IT helpdesk and ticket management app.

## Run locally

```sh
npm install
npm run dev
```

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@app.com` | `admin123` |
| User | `user@app.com` | `user123` |

This front-end demo validates against the accounts above; it is not production
authentication. When **Remember me** is selected, the signed-in account is
saved in `localStorage` under `helpdesk-it-auth`. Otherwise, it is saved in
`sessionStorage` and cleared when the browser session ends. The stored JSON
contains the account email, role, and sign-in timestamp; passwords are never
stored. Clear the key to remove a remembered sign-in.

The page supports English, French, and Arabic, including right-to-left layout
for Arabic. The artwork is CSS-only.

## Local helpdesk data

The app seeds sample users, tickets, and assets into `localStorage` on first
load. Data lives under `helpdesk-it-data`; initialization leaves existing data
untouched. Use the store from `src/services/helpdeskStorage.js` anywhere in the app:

```js
import {
  addItem,
  deleteItem,
  getAll,
  getById,
  resetData,
  updateItem,
} from './services/helpdeskStorage.js'

const tickets = getAll('tickets')
const ticket = getById('tickets', 'ticket-1001')
const newTicket = addItem('tickets', {
  subject: 'Printer is offline',
  status: 'open',
  priority: 'normal',
})
const updatedTicket = updateItem('tickets', newTicket.id, {
  status: 'in_progress',
})
const wasDeleted = deleteItem('tickets', newTicket.id)
resetData() // Replaces app data with the original sample users, tickets, and assets.
```

`addItem` generates a string ID when one is not supplied. `getById` and
`updateItem` return `null` when the record is not found; `deleteItem` returns
`false`. `resetData()` resets only helpdesk app data, not the separate sign-in
key. This browser-only store is intended for development and demos, not as a
replacement for a server database.

## Project structure

- `src/pages/` contains full application pages.
- `src/components/` contains reusable interface pieces.
- `src/services/` contains local persistence and other app services.
- `src/i18n/` contains supported language translations.
- `src/data/` contains seed and demo data.
