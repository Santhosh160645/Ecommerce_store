# ShopHub

React + Vite ecommerce dashboard with an Express/Supabase backend.

## Frontend

- DummyJSON products API for the dashboard catalog
- Category and price filters
- Tailwind CSS layout utilities
- Bootstrap Toast notifications
- Cart quantity, stock and count handling

```bash
npm install
npm run dev
```

Set `VITE_API_URL` to the deployed Express backend URL.

## Backend

```bash
cd server
npm install
npm start
```

Copy `server/.env.example` to `server/.env` and set:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `FRONTEND_URL`
- `ADMIN_EMAIL`

Run `server/supabase-migration.sql` against the Supabase database before starting the backend.
