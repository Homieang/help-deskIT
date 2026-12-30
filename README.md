# Helpdesk IT

A responsive React IT helpdesk app with a public landing page and ticket
management workspace.

## Run locally

```sh
npm install
npm run dev
```

The public landing page is available at `/`. It introduces the project and
links to its features, workflow, sign-in, and account registration. The
application sign-in page is available at `/login`. The landing page supports
English, French, and Arabic (with right-to-left layout), plus light and dark
themes. Its language and theme preferences are saved in `localStorage` under
`helpdesk-language` and `helpdesk-it-theme`.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@app.com` | `admin123` |
| User | `user@app.com` | `user123` |

This front-end demo validates against the accounts above; it is not production
authentication. When **Remember me** is selected, the signed-in account is
saved in `localStorage` under `helpdesk-it-auth`. Otherwise, it is saved in
`sessionStorage` and cleared when the browser session ends. The stored JSON
contains the user ID, account email, role, and sign-in timestamp; passwords are
never stored. Clear the key to remove a remembered sign-in. The selected interface
language is stored separately under `helpdesk-language`.
contains the account ID, email, role, and sign-in timestamp; passwords are not
stored in the sign-in session. Clear the key to remove a remembered sign-in.

Users can create an account from the sign-in page. Public registrations always
receive the `employee` role. An administrator who is already signed in can
choose `employee`, `agent`, or `admin` when creating an account. New account
passwords are stored with a random salt and PBKDF2 hash in the local user record.
This is a browser-only demo: client-side role checks and local credentials are
not production authentication or authorization.

The artwork is CSS-only.

## Dashboard

The dashboard is available at `/dashboard` and includes period/category filters,
ticket metrics, five charts, and a recent-ticket list. Sign in with either demo
account to navigate there. Dashboard text and labels support English, French,
and Arabic. Its sidebar links to dashboard sections and groups them under
Workspace, Management, and Settings. Profile opens the current demo account,
and Reset data asks for confirmation before restoring sample data. Dashboard,
ticket, and department routes share the same app shell, so navigating between
them swaps content without reloading the page. The sidebar collapses on desktop
and slides in as a drawer on mobile. The light/dark theme preference is saved
under `helpdesk-it-theme`.

## Ticket workflow

The ticket pages are available at `/tickets`, `/tickets/new`,
`/tickets/:ticketId`, and `/tickets/:ticketId/edit`. Administrators can browse
all tickets or their own, filter and export results, create tickets for
employees, assign agents, and manage the status flow. Employees can only see
their own tickets, create requests, and edit them while they are open. Ticket
comments include staff-only internal notes, and details can be printed or saved
as PDF from the browser.

Ticket records use `id`, `title`, `description`, `category`, `priority`,
`status`, `createdBy`, `assignedTo`, `department`, `equipmentId`, timestamps,
`comments`, and `statusHistory`. Use `src/services/ticketService.js` for
role-aware ticket operations; it checks ownership and allowed status changes.
The app is still a browser-only demo, so these checks are not a substitute for
server-side authorization in a production deployment.

## Department management

Administrators can manage departments at `/departments`, create or edit
department metadata, and view assigned employees and ticket statistics.
Department managers must be existing users, names are unique, and department
deletion is blocked while users or tickets still reference it. Employee counts
are derived from users. Users and tickets keep the department ID, so renaming a
department updates its displayed name without changing its relationships.
Inactive departments are omitted from ticket department choices; employees see
their own department in their profile and ticket form.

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
const existingTicket = getById('tickets', 'TCK-001')
const newUser = addItem('users', {
  name: 'Jordan Lee',
  email: 'jordan@example.com',
  role: 'employee',
  departmentId: 'department-it',
})
const updatedUser = updateItem('users', newUser.id, {
  name: 'Jordan Lee (IT)',
})
const wasDeleted = deleteItem('users', newUser.id)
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
