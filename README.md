# Nathara -

Nathara is a mobile-first girls' occasionwear and frocks storefront. The site is built with React and Vite, uses Supabase for customer accounts, saved carts, product data, image storage, and admin permissions, and sends checkout requests to WhatsApp. An optional self-hosted AI virtual try-on runs in a separate Python backend.

> **Important:** WhatsApp checkout is an order request, not an online payment or an automatically confirmed order. Nathara must confirm stock, delivery, and the final total in WhatsApp.

## What the project includes

- Responsive storefront with the Nathara branding, home page, collections, product details, filters, and product images.
- Search/filter-friendly product metadata: collection, dress type, fabric, occasion, sizes, colours, price, and availability.
- Customer email/password accounts through Supabase Auth.
- A saved cart per signed-in customer. Supabase Row Level Security (RLS) restricts each customer to their own cart.
- Checkout that opens WhatsApp `+94 71 129 1392` with the customer's contact information and cart items filled in.
- `/admin` product management for active/hidden products, descriptions, categories, image galleries, and stock by size and colour.
- Optional AI virtual try-on using FASHN VTON 1.5, hosted by you on a machine capable of running the model.
- Responsive motion and smooth scrolling, with reduced-motion support.

There is **no online payment gateway** and no automatic order/stock deduction. After a customer sends the WhatsApp message, a person at Nathara confirms the order and adjusts inventory as needed.

## Technologies used

### Storefront

- **React 19** — component-based user interface and page components.
- **Vite 8** — local development server and production bundler.
- **Tailwind CSS 4** — utility-first styling and responsive layouts.
- **Framer Motion** — scroll-linked parallax, page/element transitions, and reduced-motion-aware animation.
- **Lenis** — smooth scrolling on devices where reduced motion is not requested.
- **React Router 7** — client-side routes for the home page, collections, products, account, cart, and admin dashboard.
- **Supabase JavaScript client** — browser connection to Supabase Auth, Postgres, and Storage.
- **Lucide React** — interface icons.
- **Cormorant Garamond and Jost** — display and interface typography.

### Data, accounts, and product images

- **Supabase Auth** — email/password customer accounts and sessions.
- **Supabase Postgres** — product catalog, size/colour stock, and account-owned cart records.
- **Postgres Row Level Security (RLS)** — database-enforced access rules for carts and admin-only product changes.
- **Supabase Storage** — product photo uploads and public product-image delivery.
- **WhatsApp click-to-chat** — opens a prefilled order request; it is not a payment provider or an automated order-processing system.

### Optional AI try-on service

- **Python 3.10–3.12 and FastAPI** — HTTP API for accepting an image and returning the generated try-on image.
- **FASHN VTON 1.5** — virtual try-on model.
- **PyTorch** — model inference, using CUDA when available, then Apple Silicon MPS, otherwise CPU.
- **Pillow and HTTPX** — image validation/transforms and retrieval of allowed product images.
- **Uvicorn** — local and hosted ASGI server for the FastAPI app.

### Development and quality checks

- **npm** — frontend dependency installation and scripts.
- **Oxlint** — JavaScript/JSX linting (`npm run lint`).
- **Git** — source control/deployment workflow; downloaded model files, weights, local environment files, and build output are excluded by `.gitignore`.

## Project layout

```text
Nathara/
├── README.md
├── .gitignore
├── frontend/
│   ├── .env.example             # Safe template; copy to .env.local
│   ├── package.json             # npm scripts and dependencies
│   ├── vite.config.js           # Vite config and local /api proxy
│   ├── public/                  # Static files
│   ├── supabase/schema.sql      # Tables, RLS, storage bucket and policies
│   └── src/
│       ├── components/          # Navbar, footer, product UI, try-on, etc.
│       ├── context/             # Authentication, cart and catalog state
│       ├── data/                # Initial/sample products and filter choices
│       ├── hooks/               # Shared React hooks
│       ├── pages/               # Account, admin, collection, product and cart
│       ├── assets/              # Local images, including the Nathara logo
│       └── lib/                 # Supabase client and shared utilities
└── backend/
    ├── app.py                   # FastAPI try-on endpoints
    ├── requirements.txt         # Python dependencies
    ├── setup.sh                 # Installs model code and downloads weights
    ├── vendor/                  # Downloaded model source (ignored by Git)
    └── weights/                 # Downloaded model weights (ignored by Git)
```

The Supabase catalog is the source of truth when it is configured. Add real products in `/admin`. The app uses sample catalog data when Supabase is not configured or a catalog request fails; an empty Supabase catalog will otherwise show no products.

The starter catalog also references Pexels sample images. Replace these with Nathara product photos you own or are licensed to use before launch.

## Run locally

### Requirements

- Node.js LTS and npm.
- A Supabase project for customer accounts, saved carts, product catalog, and admin features.
- Python 3.10–3.12 and Git only if you want to run the optional virtual try-on backend.

### 1. Configure the frontend

From the project root:

```bash
cd frontend
npm install
cp .env.example .env.local
```

Edit `frontend/.env.local` and set the URL and **publishable** key from your Supabase project's API settings:

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

The publishable key is intended to be visible in the browser. **Never** put a Supabase `service_role` or secret key in a `VITE_` variable, the frontend, or a checked-in file. Do not share or commit `.env.local`.

### 2. Start the website

In the `frontend/` directory:

```bash
npm run dev
```

Vite prints the local URL (normally `http://localhost:5173`). Useful commands, also from `frontend/`:

```bash
npm run lint
npm run build
npm run preview
```

`npm run build` creates the production site in `frontend/dist/`. `npm run preview` serves that build locally; it is not a production hosting service.

## Supabase setup

### Configure the project and database

1. Create a Supabase project and open its dashboard.
2. In **Authentication → Providers**, enable email/password sign-in.
3. In **SQL Editor**, run [`frontend/supabase/schema.sql`](frontend/supabase/schema.sql). It creates:
   - `cart_items` and a guarded function for adding items to a signed-in customer's cart.
   - `products` and `product_variants` for catalog details and inventory.
   - RLS policies for customer carts, public active products, and admin-only product changes.
   - The public `product-images` storage bucket (JPG, PNG, or WebP; maximum 8 MB per image) and admin-only upload/update/delete policies.
4. In **Authentication → URL Configuration**, set the local Site URL to `http://localhost:5173` while developing. Add these Redirect URLs:
   - `http://localhost:5173/account`
   - The production account URL after deployment, for example `https://YOUR_DOMAIN/account`.
5. In **Project Settings → API**, copy the project URL and publishable key into `frontend/.env.local`, then restart Vite.

The signup flow sends confirmation links back to `/account`. A signed-in user can add items with size and colour selections; the cart is associated with that user's Supabase account. The frontend does not contain a database service-role key.

### Give an account admin access

1. Create and confirm the account that should manage the shop.
2. In the Supabase SQL Editor, assign the admin role to that account. Replace the example email with the exact administrator email:

   ```sql
   update auth.users
   set raw_app_meta_data =
     coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where lower(email) = lower('YOUR_ADMIN_EMAIL');
   ```

3. Verify that the account has the role:

   ```sql
   select email, raw_app_meta_data ->> 'role' as role
   from auth.users
   where lower(email) = lower('YOUR_ADMIN_EMAIL');
   ```

4. Sign out of Nathara and sign in again so the browser receives a fresh token. Visit `/admin`.

Only the Supabase project owner should run the role-assignment SQL. The app checks the protected `app_metadata` role, and database policies independently enforce admin permissions. A regular user cannot grant themselves admin access from the storefront.

In `/admin`, add a product, select its collection/dress type/fabric/occasion, enter sizes and colours, and set stock for each size/colour combination. Upload product images and mark the product active when it is ready to appear in the storefront. Hidden products remain available to an administrator. The collection filters include values currently used by products, so custom legacy values can still be found.

## Why “email rate limit exceeded” appears

This is normally Supabase Auth throttling **email sends**, not a problem with the new customer's email address. Creating an account with confirmation enabled sends an email; resending a confirmation or requesting a password reset also sends an email.

Supabase's built-in email sender is intended for testing. The current Supabase documentation says it is limited to **2 emails per project per hour**, can only deliver to pre-authorized team addresses, and may change. There is also a per-address cooldown (currently 60 seconds) for repeated signup-confirmation, OTP, and password-reset requests. Repeatedly clicking Sign up or Resend will not clear the limit and can keep the user waiting.

### Fix it for a real store

1. If this is a test, wait for the applicable limit window and avoid repeated signup/resend attempts. Check whether the account already exists or is confirmed; if it is, sign in instead of creating it again.
2. Set up a transactional email provider that supports SMTP, such as Resend, Postmark, Brevo, AWS SES, or SendGrid. Follow that provider's current instructions.
3. Verify a domain or sending subdomain with the email provider and add the DNS records it supplies (typically SPF and DKIM; configure DMARC as recommended).
4. In Supabase, open **Authentication → SMTP Settings**, enable custom SMTP, and enter the provider's SMTP host, port, username, password, sender name, and verified sender address. Keep these SMTP credentials in Supabase settings, not in frontend code.
5. Send a test confirmation email. If needed, review/change the Auth email-send limit in Supabase's rate-limit settings; custom SMTP increases the available sending capacity, but the limit still applies.
6. To reduce bot abuse, enable CAPTCHA in Supabase Auth and keep email confirmation enabled.

Supabase currently documents a 30-email-per-hour default when custom SMTP is enabled in the dashboard; it can be adjusted, and your SMTP provider may apply its own quota. The built-in sender's low limit applies even if the project plan is upgraded. For a live shop, configure custom SMTP before inviting customers. Official references: [Supabase Auth rate limits](https://supabase.com/docs/guides/auth/rate-limits), [custom SMTP setup](https://supabase.com/docs/guides/auth/auth-smtp), and [CAPTCHA](https://supabase.com/docs/guides/auth/auth-captcha).

## Host the frontend

The React/Vite storefront is a static website. A straightforward option is Vercel; Netlify, Cloudflare Pages, or another static host can also serve it.

### Deploy with Vercel

1. Put the project in a GitHub repository and push it. Do not include `.env.local`, Supabase secrets, Python virtual environments, model weights, or the downloaded model source. These are excluded by the root `.gitignore`.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Set **Root Directory** to `frontend`.
4. Use these build settings:
   - Framework preset: **Vite**
   - Build command: `npm run build`
   - Output directory: `dist`
   - Install command: `npm install`
5. Add the production environment variables in the Vercel project settings:

   ```dotenv
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
   ```

   Redeploy after changing environment variables. `VITE_` values are compiled into the browser bundle; only put public values such as the Supabase publishable key there.
6. Configure a **single-page-app fallback** so direct visits and browser refreshes on `/account`, `/admin`, `/cart`, `/products/...`, and `/collections/...` serve the app's `index.html`. For Vercel, add `frontend/vercel.json` with:

   ```json
   {
     "rewrites": [
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```

   Other hosts have equivalent SPA fallback settings (for example, Netlify uses a `/* /index.html 200` redirect rule).
7. Test the deployed home page, refresh `/account`, sign in, open `/admin` with an admin account, and confirm the product catalog and images load.

The frontend is static and needs no always-running Node server. **The virtual try-on is separate** and is not deployed by this frontend build.

## Buy and connect a domain

1. Choose a domain name and buy/register it through a domain registrar. The registrar and the website host can be different companies. A country-code domain such as `.lk` may have separate local registration requirements.
2. In the website host's domain settings, add the domain (and optionally its `www` version). The host will show the exact DNS records to use.
3. At the registrar, add or update those DNS records exactly as the host specifies. Commonly this means an `A`/`ALIAS` record for the root domain and a `CNAME` for `www`; **do not guess the values**.
4. Choose whether the root domain or `www` is the primary address and redirect the other to it. Wait for DNS changes to propagate and for the host to provision HTTPS.
5. In Supabase **Authentication → URL Configuration**, set **Site URL** to the primary HTTPS domain, for example `https://YOUR_DOMAIN`, and add the account redirect URL `https://YOUR_DOMAIN/account`. If both root and `www` are valid, add the corresponding account URL for each.
6. Test signup confirmation, sign-in, password reset if enabled, and admin login from the live domain. If confirmation links return to localhost or fail, check Supabase's Site URL and Redirect URLs.

Purchasing the domain reserves its name; it does not by itself host the website or provide email sending. Custom SMTP is configured separately as described above.

## Virtual try-on backend (optional)

The try-on uses [FASHN VTON 1.5](https://github.com/fashn-AI/fashn-vton-1.5). The browser asks for consent and uploads the chosen person photo to the configured backend. The backend downloads the selected product image, generates a result, and returns it without intentionally saving the uploaded or generated user photos. The model source and weights are large (about 2 GB); the first inference can take much longer because the model and parser load lazily. A compatible GPU is strongly recommended for a production service. CPU inference can be very slow.

### Run the backend locally

From the project root:

```bash
bash backend/setup.sh
backend/.venv/bin/uvicorn app:app --app-dir backend --host 127.0.0.1 --port 8000
```

`setup.sh` creates a Python virtual environment, installs dependencies, downloads the model source and weights, and requires Python 3.10–3.12 plus Git. The model/parser have separate license terms; review them before commercial deployment.

In a second terminal, start the frontend from `frontend/`:

```bash
npm run dev
```

During local development, Vite forwards `/api` requests to `http://127.0.0.1:8000`. To use another local backend address, set `VITE_TRYON_BACKEND_URL` before starting Vite. This Vite proxy setting is for development; it does **not** configure a production proxy.

### Host the backend in production

The current frontend sends try-on requests to the same-origin path `/api/try-on`. Production hosting must route `/api/*` to the FastAPI service, preserving the `/api` path. Use a persistent machine/container with enough RAM and preferably a GPU, persistent storage for model weights, HTTPS, long request timeouts, and a reverse proxy. Serverless platforms or free web tiers may terminate a try-on request before model inference completes.

The backend API does not include customer authentication or request-rate limiting. Do not expose it as an unrestricted public service: put it behind an appropriately secured proxy/gateway, set request limits and long timeouts, and monitor compute usage. Keep the model API off the public internet where possible.

Example backend start command on a host that provides the environment:

```bash
backend/.venv/bin/uvicorn app:app --app-dir backend --host 0.0.0.0 --port 8000
```

The host's reverse proxy must make `/api/try-on` and `/api/try-on/health` reachable from the frontend origin. For product photos stored in Supabase Storage, configure the backend with the **hostname only** from `VITE_SUPABASE_URL`:

```bash
TRYON_PRODUCT_IMAGE_HOSTS=YOUR_PROJECT_REF.supabase.co
```

Pexels product images are allowed by default. Other image hosts must be added explicitly. The backend accepts person/product images up to 10 MB, validates image type and dimensions, and returns a JPEG. Its health endpoint is `GET /api/try-on/health`; `ready: false` is normal before the first inference because the model loads lazily.

The backend selects CUDA when available, then Apple Silicon MPS, otherwise CPU. You can explicitly set `TRYON_DEVICE=cuda`, `mps`, or `cpu` if the host supports it. A production backend must remain available independently of the frontend host.

## Common troubleshooting

| Problem | Check |
| --- | --- |
| “Email rate limit exceeded” | Use custom SMTP for production; see [Why the email rate limit appears](#why-email-rate-limit-exceeded-appears). Avoid repeatedly requesting signup/resend emails. |
| Sign-in/account setup says Supabase is not configured | Check `frontend/.env.local` locally or the hosting provider's environment settings. Confirm both `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`, then restart/redeploy. |
| Confirmation link returns to the wrong page | Set Supabase Site URL and Redirect URLs for the exact local or production `/account` URL. |
| `/admin` says access denied | Run the admin-role SQL for the correct account, then sign out and back in. Check that the signed-in email is the one granted the role. |
| Admin cannot upload a photo | Rerun/check `frontend/supabase/schema.sql`; use JPG, PNG, or WebP under 8 MB; check that the signed-in user has the admin role. |
| Catalog is empty | Add an active product in `/admin`; the database starts empty. Set image URLs, sizes, colours, and stock. |
| Customer cart fails to load or save | Check Supabase configuration, confirm `schema.sql` ran successfully, and ensure the customer is signed in. RLS intentionally blocks access to another customer's cart. |
| WhatsApp does not open | Allow pop-ups for the site and check the browser's WhatsApp/app handoff. Checkout opens a prefilled message; the customer still has to send it. |
| Try-on cannot reach the server | Start/deploy the FastAPI backend and route `/api/*` from the production site to it. The Vite proxy only works during local development. |
| Try-on is very slow | First inference loads large model weights and parser; CPU is especially slow. Use a persistent GPU machine and check its logs/device. |
| A nested route returns 404 after deployment | Configure the host's SPA fallback to serve `index.html` for frontend routes. |

## Useful references

- [Supabase Auth rate limits](https://supabase.com/docs/guides/auth/rate-limits)
- [Supabase custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp)
- [Supabase Auth CAPTCHA](https://supabase.com/docs/guides/auth/auth-captcha)
- [Vercel Vite deployment](https://vercel.com/docs/frameworks/frontend/vite)
- [FASHN VTON 1.5 source and license](https://github.com/fashn-AI/fashn-vton-1.5)


# Nathara 2.0 – System Improvements & Development Roadmap

## 1. Security Enhancements

- [ ] Implement secure authentication and authorization.
- [ ] Strengthen password policies and password reset functionality.
- [ ] Implement Role-Based Access Control (RBAC).
- [ ] Review and strengthen Supabase Row Level Security (RLS) policies.
- [ ] Prevent unauthorized access to customer accounts and data.
- [ ] Secure admin dashboard routes and backend operations.
- [ ] Implement API authentication and authorization.
- [ ] Add API rate limiting and request throttling.
- [ ] Implement CAPTCHA protection for authentication endpoints.
- [ ] Protect against SQL Injection, Cross-Site Scripting (XSS), CSRF and other common web vulnerabilities.
- [ ] Implement secure session management and expiration.
- [ ] Enforce HTTPS across the application.
- [ ] Configure security headers.
- [ ] Secure environment variables and API credentials.
- [ ] Ensure Supabase Service Role keys and private secrets are never exposed in frontend code.
- [ ] Implement security event logging and monitoring.
- [ ] Configure automated database backups and recovery procedures.

## 2. Backend & API Improvements

- [ ] Strengthen FastAPI backend architecture.
- [ ] Implement centralized API authentication and authorization.
- [ ] Add request validation and standardized error handling.
- [ ] Implement API rate limiting.
- [ ] Add request-size and processing-time restrictions.
- [ ] Validate uploaded files using MIME types, file signatures and image dimensions.
- [ ] Implement secure API communication between frontend and backend.
- [ ] Add structured application logging.
- [ ] Implement API health monitoring.
- [ ] Improve database query performance.
- [ ] Implement appropriate database constraints and indexes.
- [ ] Add database transaction handling for order and inventory operations.
- [ ] Implement API versioning where required.

## 3. AI Virtual Try-On Improvements

- [ ] Secure the AI Virtual Try-On API.
- [ ] Implement authenticated access to the AI backend.
- [ ] Add per-user and IP-based request limits.
- [ ] Validate uploaded customer photographs and product images.
- [ ] Restrict image file types and dimensions.
- [ ] Implement secure temporary image processing.
- [ ] Automatically delete temporary uploaded and generated images.
- [ ] Prevent unauthorized access to customer photographs.
- [ ] Avoid storing personal image information in application logs.
- [ ] Add explicit customer consent before image processing.
- [ ] Implement AI request monitoring and usage tracking.
- [ ] Configure processing timeouts and resource limits.
- [ ] Protect the AI inference server from unauthorized usage.
- [ ] Review AI model licensing and commercial usage requirements.

## 4. Customer Privacy & Data Protection

- [ ] Implement a comprehensive Privacy Policy.
- [ ] Add a clear customer consent mechanism for AI image processing.
- [ ] Protect customer contact information and account data.
- [ ] Restrict access to personal customer information.
- [ ] Use private storage for temporary customer photographs.
- [ ] Use short-lived signed URLs for private image access.
- [ ] Establish data retention and deletion policies.
- [ ] Implement secure logout and session invalidation.
- [ ] Avoid collecting unnecessary customer information.
- [ ] Review third-party data processing and privacy policies.
- [ ] Provide customers with appropriate account and data deletion options.

## 5. E-Commerce Functionality Improvements

- [ ] Implement a complete order management system.
- [ ] Generate unique order reference numbers.
- [ ] Store customer order history.
- [ ] Implement order status management.
- [ ] Add order confirmation functionality.
- [ ] Implement inventory reservation and stock management.
- [ ] Prevent duplicate orders and inventory inconsistencies.
- [ ] Add order cancellation functionality.
- [ ] Implement delivery and shipping information management.
- [ ] Integrate a trusted online payment gateway.
- [ ] Implement payment verification and transaction status handling.
- [ ] Add customer order tracking.
- [ ] Implement automated order notifications.
- [ ] Add invoice and order receipt generation.
- [ ] Implement refund and return management.
- [ ] Improve WhatsApp checkout integration.

### Order Status Management

- Pending
- Confirmed
- Processing
- Shipped
- Delivered
- Cancelled
- Refunded

## 6. Admin Dashboard Improvements

- [ ] Develop an advanced admin dashboard.
- [ ] Implement secure role-based admin permissions.
- [ ] Add product management functionality.
- [ ] Add order management functionality.
- [ ] Improve inventory and stock management.
- [ ] Add customer management functionality.
- [ ] Implement sales analytics and reporting.
- [ ] Add revenue and order statistics.
- [ ] Display popular and best-selling products.
- [ ] Add low-stock notifications.
- [ ] Implement admin activity logs.
- [ ] Add secure product image management.
- [ ] Implement dashboard filtering and search.
- [ ] Add export functionality for reports.

## 7. Customer Experience Improvements

- [ ] Implement a customer wishlist.
- [ ] Add product reviews and ratings.
- [ ] Implement verified-purchase reviews.
- [ ] Improve product search and filtering.
- [ ] Add product availability indicators.
- [ ] Implement stock availability by size and colour.
- [ ] Add customer order history.
- [ ] Improve mobile responsiveness.
- [ ] Optimize product images and loading performance.
- [ ] Improve accessibility.
- [ ] Add loading indicators and meaningful error messages.
- [ ] Implement customer notification preferences.
- [ ] Improve navigation and shopping experience.

## 8. Notification System

- [ ] Integrate a transactional email service.
- [ ] Implement email verification.
- [ ] Add password reset notifications.
- [ ] Send order confirmation emails.
- [ ] Send order status update notifications.
- [ ] Add shipping and delivery notifications.
- [ ] Configure secure SMTP credentials.
- [ ] Implement notification failure handling.
- [ ] Add notification logs.

## 9. Quality Assurance & Software Testing

- [ ] Implement frontend unit testing.
- [ ] Implement backend unit testing.
- [ ] Add API integration testing.
- [ ] Implement end-to-end testing.
- [ ] Perform database security testing.
- [ ] Test Supabase RLS policies.
- [ ] Test authentication and authorization.
- [ ] Test admin access restrictions.
- [ ] Test customer data isolation.
- [ ] Perform file upload security testing.
- [ ] Conduct OWASP Top 10 security testing.
- [ ] Perform vulnerability scanning.
- [ ] Conduct performance and load testing.
- [ ] Test error handling and recovery scenarios.
- [ ] Implement automated regression testing.

### Recommended Testing Tools

- Vitest – Frontend unit testing.
- Playwright – End-to-end testing.
- OWASP ZAP – Web application security testing.
- Postman – API testing.
- npm audit – Dependency vulnerability checking.
- Pytest – Python backend testing.
- GitHub Actions – Automated testing and CI/CD.

## 10. Performance & Reliability

- [ ] Optimize frontend rendering performance.
- [ ] Implement lazy loading for images and components.
- [ ] Optimize database queries.
- [ ] Implement appropriate caching strategies.
- [ ] Optimize AI inference performance.
- [ ] Configure API timeouts and retries.
- [ ] Implement error monitoring.
- [ ] Add application health checks.
- [ ] Configure database backup schedules.
- [ ] Test backup restoration procedures.
- [ ] Implement production resource monitoring.
- [ ] Improve application scalability.

## 11. DevOps & Deployment

- [ ] Configure production and development environments separately.
- [ ] Implement CI/CD pipelines using GitHub Actions.
- [ ] Automate build and test processes.
- [ ] Configure secure production environment variables.
- [ ] Configure HTTPS and custom domain.
- [ ] Implement deployment health checks.
- [ ] Configure production database backups.
- [ ] Secure backend deployment infrastructure.
- [ ] Implement dependency and secret scanning.
- [ ] Configure application monitoring and alerts.
- [ ] Document deployment and rollback procedures.

## 12. Documentation & Maintenance

- [ ] Maintain an updated README.md.
- [ ] Document system architecture.
- [ ] Document database schema and relationships.
- [ ] Document API endpoints.
- [ ] Document authentication and authorization.
- [ ] Document deployment instructions.
- [ ] Document environment variable configuration.
- [ ] Maintain a security policy.
- [ ] Document backup and recovery procedures.
- [ ] Maintain a changelog.
- [ ] Document known issues and limitations.

---

## Development Priority

| Phase | Focus | Priority |
|---|---|---|
| Phase 1 | Security audit and vulnerability fixes | Critical |
| Phase 2 | Backend and API security | Critical |
| Phase 3 | Customer privacy and AI security | Critical |
| Phase 4 | Order and inventory management | High |
| Phase 5 | Admin dashboard improvements | High |
| Phase 6 | Payment and notification integration | High |
| Phase 7 | Customer experience enhancements | Medium |
| Phase 8 | Testing, performance and CI/CD | High |

## Production Readiness Goals

- Secure authentication and authorization.
- Protected customer information.
- Secure AI image processing.
- Database-level access control.
- Reliable order and inventory management.
- Secure payment processing.
- Automated testing and monitoring.
- Backup and disaster recovery.
- Production deployment with HTTPS.

**Important:** All checklist items above represent planned improvements unless explicitly implemented and verified. Completion should be based on code review and testing, not simply marking a task as done.

**Project Goal:** Transform Nathara into a secure, scalable, reliable and customer-friendly e-commerce platform with AI-powered virtual try-on capabilities.