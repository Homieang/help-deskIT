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
contains the account ID, email, role, and sign-in timestamp; passwords are not
stored in the sign-in session. Clear the key to remove a remembered sign-in.

Users can create an account from the sign-in page. Public registrations always
receive the `employee` role. An administrator who is already signed in can
choose `employee`, `agent`, or `admin` when creating an account. New account
passwords are stored with a random salt and PBKDF2 hash in the local user record.
This is a browser-only demo: client-side role checks and local credentials are
not production authentication or authorization.

The page supports English, French, and Arabic, including right-to-left layout
for Arabic. The artwork is CSS-only.

## Dashboard

The dashboard is available at `/dashboard` and includes period/category filters,
ticket metrics, five charts, and a recent-ticket list. Sign in with either demo
account to navigate there. Dashboard text and labels support English, French,
and Arabic. Its sidebar links to dashboard sections and groups them under
Workspace, Management, and Settings. Profile opens the current demo account,
and Reset data asks for confirmation before restoring sample data.

## Local helpdesk data

The app seeds sample users, tickets, categories, departments, and equipment into
`localStorage` on first load. Data lives under `helpdesk-it-data`; initialization
leaves existing data untouched. Use the store from
`src/services/helpdeskStorage.js` anywhere in the app:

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
resetData() // Replaces app data with the original sample collections.
```

`addItem` generates a string ID when one is not supplied. `getById` and
`updateItem` return `null` when the record is not found; `deleteItem` returns
`false`. `resetData()` resets only helpdesk app data, not the separate sign-in
key. Older saved data is extended with the new dashboard collections without
overwriting existing tickets and users. This browser-only store is intended for
development and demos, not as a replacement for a server database.

## Project structure

- `src/pages/` contains full application pages.
- `src/components/` contains reusable interface pieces.
- `src/services/` contains local persistence and other app services.
- `src/i18n/` contains supported language translations.
- `src/data/` contains seed and demo data.
