# Nathara

Premium fashion storefront built with React and Vite.

## Project structure

- `frontend/` — React, Vite, storefront source, and Supabase client/schema.
- `backend/` — self-hosted virtual try-on API and model setup.

## Run the website

```bash
cd frontend
npm install
npm run dev
```

## Email accounts, saved carts, and WhatsApp orders

Customer accounts and saved carts use Supabase. Each signed-in customer can only access their own cart, enforced by the row-level security policy in `frontend/supabase/schema.sql`. Customer email and cart data are stored in the Supabase project you configure.

1. Create a Supabase project and enable email/password sign-in. Configure its site URL and redirect URLs for your local site (for example `http://localhost:5173/account`) and your production domain.
2. In the Supabase SQL Editor, run (or rerun) `frontend/supabase/schema.sql`. It creates the customer cart, product catalogue, per-size-and-colour inventory, product photo storage, and access policies.
3. Add the project URL and publishable key from Supabase project API settings to `frontend/.env.local`. If that file does not exist yet, copy `frontend/.env.example` to create it:

   ```dotenv
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
   ```

4. Restart the frontend from the `frontend/` directory with `npm run dev`. Customers can create an account or sign in from the account icon. They can add items with size and colour choices, and their cart follows their account.
5. In the cart, customers enter their name, phone number, and delivery address. **Send order on WhatsApp** opens a prefilled order for `+94 71 129 1392`. This is an order request only—no payment is collected, and the order is not confirmed until Nathara replies.

### Product admin dashboard

1. Create an account with the email you want to use as the store administrator.
2. After running `frontend/supabase/schema.sql`, use the Supabase SQL Editor to assign the protected admin role to that account:

   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where lower(email) = lower('YOUR_ADMIN_EMAIL');
   ```

   Replace `YOUR_ADMIN_EMAIL` with the account email. The query should update one row. Sign out and sign back in to refresh the account token.
3. Open `/admin` while signed in. Add/edit products, upload multiple JPG/PNG/WebP photos (up to 8 MB each), set sizes and colours, and enter stock for every size/colour combination. Products saved as active are shown in the shop; hidden products stay available in the dashboard.

Only the Supabase project owner should assign this role. The dashboard and database policies both check the server-managed `app_metadata` role; regular customers cannot grant themselves admin access. Product photos are publicly viewable, while only admins can upload, replace, or delete them.

Do not put a Supabase service-role key in the website or `frontend/.env.local`; the browser must use only the publishable key. Check product prices and availability before confirming orders received through WhatsApp.

## Self-hosted virtual try-on

The try-on uses [FASHN VTON 1.5](https://github.com/fashn-AI/fashn-vton-1.5), an open-source model that can generate a person wearing a garment. The person photo is sent only to the backend you configure; it is not sent to Pexels or a hosted try-on API. The backend processes images for the request and does not persist uploaded or generated images.

The model needs Python 3.10-3.12 and downloads about 2 GB of model weights. On first inference, its human parser may also download its weights. These are model files, not user photos.

1. Install Python 3.12 and Git.
2. From the project root, set up the model:

   ```bash
   bash backend/setup.sh
   ```

3. If you want try-on to support photos uploaded to Supabase Storage, allow your Supabase project host explicitly (use only the hostname from `VITE_SUPABASE_URL`):

   ```bash
   export TRYON_PRODUCT_IMAGE_HOSTS="your-project-ref.supabase.co"
   ```

   Pexels product images remain allowed by default. Then start the inference API:

   ```bash
   backend/.venv/bin/uvicorn app:app --app-dir backend --host 127.0.0.1 --port 8000
   ```

4. Start the website in another terminal from the frontend directory:

   ```bash
   cd frontend
   npm run dev
   ```

The Vite development server in `frontend/` proxies `/api` requests to `http://127.0.0.1:8000`. For a different backend, set `VITE_TRYON_BACKEND_URL` in the frontend environment before starting Vite. In production, configure the web server to proxy `/api` to your self-hosted inference server; do not expose the model server directly to the public internet.

The browser asks for consent before sending a photo. The backend accepts product-image URLs from `images.pexels.com` and any explicitly configured `TRYON_PRODUCT_IMAGE_HOSTS`, limits image uploads, processes dresses as one-piece garments, and returns the generated image without storing it. If the backend or model weights are missing, the try-on flow displays an error instead of a simulated result.

### Hardware

The model automatically uses NVIDIA CUDA when available, then Apple Silicon MPS, and otherwise CPU. Pose detection and human parsing still use CPU on Apple Silicon. The model loads lazily on the first try-on, so that request takes longer; later requests reuse the loaded model. Forcing a device is possible with `TRYON_DEVICE` before starting the API.

### Model source

FASHN VTON 1.5 is distributed under Apache-2.0. Review the model repository and the separate human-parser license before commercial deployment.
