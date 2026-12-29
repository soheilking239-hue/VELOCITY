# VELOCITY

VELOCITY is an independent bilingual (English/Persian) automotive editorial and demonstration marketplace. Sample listings and photographs are illustrative, not verified vehicles for sale. No manufacturer affiliation is implied.

## Run locally

Requires Python 3.10 or later; the application uses only the Python standard library.

```powershell
cd C:\Users\soheil\Documents\VELOCITY
python server.py
```

Open [http://127.0.0.1:8083](http://127.0.0.1:8083). The SQLite database is created at `data\velocity.sqlite3` and seeded with demonstration content on first launch.

## Administrator setup

Create an administrator interactively; the password is not stored in the command history:

```powershell
python server.py --create-admin admin@example.com
```

Use the chosen email and password on the Account page, then open `#/admin`. Admin accounts are not seeded or hard-coded.

## Features and limitations

- Search, filtering, sorting, brand browsing, vehicle detail galleries, comparison and saved vehicles.
- Responsive English and Persian interfaces with RTL layout; guest saved vehicles and comparisons use browser local storage.
- SQLite-backed account registration/login, profile updates, favorites, inquiries, administrator inventory controls and journal article management.
- Inquiry requests are persisted for administrator review. Email delivery and password-reset email are not configured.
- The application is a local demonstration, not a production marketplace. Do not enter sensitive personal or payment information.

## Tests

```powershell
python -m unittest discover -s tests -v
```
