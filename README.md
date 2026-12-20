# SwiftStep: Lightweight Sport Shoes (MERN + JWT)

Landing page, Signup aur Login (JWT auth). Admin panel nahi hai.

## Structure
```
server/   Express API for local development; Cloudflare Worker for deployment
client/   React (Vite) frontend
```

## Setup

Pehle MongoDB chalu hona chahiye (local ya MongoDB Atlas).

### 1. Backend
```bash
cd server
cp .env.example .env     # JWT_SECRET zaroor badlo
npm install
npm run seed             # sample shoes database me daalta hai
npm run dev              # http://localhost:5000
```

### 2. Frontend (naya terminal)
```bash
cd client
npm install
npm run dev              # http://localhost:5173
```

Vite dev server `/api` requests ko automatically port 5000 par proxy karta hai.

## API
| Method | Route | Auth | Kaam |
|---|---|---|---|
| POST | /api/auth/signup | no | account banao, token milta hai |
| POST | /api/auth/login | no | login, token milta hai |
| GET | /api/auth/me | Bearer token | current user |
| GET | /api/products | no | shoes list |
| GET | /api/products/:productId | no | shoe details |
| POST | /api/products | Bearer token | shared catalog me shoe add karo |
| GET | /api/cart | Bearer token | current user's cart aur orders |
| POST | /api/cart/items | Bearer token | cart me shoe add karo |
| PUT | /api/cart/merge | Bearer token | guest cart ko account cart me merge karo |
| DELETE | /api/cart/items/:productId | Bearer token | cart se shoe remove karo |
| POST | /api/cart/checkout | Bearer token | demo order save karo, payment nahi hota |

Logged-in users `/add-shoe` page se products add kar sakte hain. Products MongoDB me shared catalog ke taur par save hote hain.
Cart aur order history har account ke liye alag MongoDB me save hote hain. Profile page cart pairs, bought pairs, aur order history dikhata hai.

## JWT kaise kaam karta hai
- Signup/login par server JWT deta hai (default 7 din ka).
- Frontend token `localStorage` me rakhta hai aur har request me `Authorization: Bearer <token>` bhejta hai.
- Page reload par `/api/auth/me` se user wapas load hota hai.
- Passwords bcrypt se hash hote hain.

## Cloudflare deployment

Cloudflare Pages hosts the Vite frontend, and a Cloudflare Worker hosts the API. The Worker uses the existing MongoDB Atlas database through a Durable Object, preserving the existing account, catalog, cart, and order collections. Cloudflare documents MongoDB support for Workers with Node.js compatibility and Durable Objects.

### 1. Deploy the API Worker

From `server/`, install dependencies and authenticate:

```powershell
npm install
npx wrangler login
```

Set Worker secrets without putting credentials in source files:

```powershell
npx wrangler secret put MONGO_URI
npx wrangler secret put JWT_SECRET
npx wrangler secret put CLIENT_URL
```

Paste the MongoDB Atlas connection string only into the Wrangler secret prompt. Set `CLIENT_URL` to the exact Pages origin, such as `https://your-project.pages.dev`. `JWT_EXPIRES_IN` defaults to `7d`.

Deploy the Worker and confirm `https://swiftstep-api.<your-account>.workers.dev/api/health` responds with `{"ok":true}`:

```powershell
npm run worker:deploy
```

For local Worker development, copy `.dev.vars.example` to `.dev.vars`, set local values there, then run `npm run worker:dev`. Do not commit `.dev.vars`.

Workers-to-Atlas connections use Cloudflare egress. Atlas network access may require a broad IP rule because Worker egress is not covered by Cloudflare's published IP ranges. Review the Atlas network access tradeoff before enabling it. A Durable Object keeps the MongoDB connection warm between requests; it may still reconnect after the object is idle.

### 2. Deploy the frontend to Cloudflare Pages

Create a Pages project using these build settings:
- Root directory: `client`
- Build command: `npm run build`
- Build output directory: `dist`
- Build environment variable: `VITE_API_BASE_URL=https://swiftstep-api.<your-account>.workers.dev` (Worker origin only; no trailing slash or `/api`)

Set the environment variable for the production build and redeploy after changing it. The `client/public/_redirects` file keeps React Router routes working on direct page loads.

For CLI deployment, create the Pages project once, then build and upload `dist`:

```powershell
cd ..\client
npx wrangler pages project create <project-name>
$env:VITE_API_BASE_URL = "https://swiftstep-api.<your-account>.workers.dev"
npm run build
npx wrangler pages deploy dist --project-name <project-name>
```

For local development, leave `VITE_API_BASE_URL` unset; Vite continues to proxy `/api` requests to `http://localhost:5000`.

## Production secrets

Never commit `.env` files or MongoDB/JWT credentials. Use the hosting provider's secret environment-variable settings for production.
