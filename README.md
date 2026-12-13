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
