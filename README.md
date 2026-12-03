# ART BEAST Mobile — Beta 0.4

Mobile-first prompt studio with an optional cloud image-generation path.

## What works in this package
- Responsive mobile web app.
- Prompt builder with style, composition, lighting and aspect-ratio controls.
- Positive and negative prompts.
- Image-generation request UI and result preview.
- Cloudflare Worker proxy for Replicate's official `black-forest-labs/flux-schnell` model.
- Provider API token stays server-side.

## Important
This does not make the phone run a large image model locally. The model runs in Replicate's cloud. Usage may be billed by the provider. Check the model's current pricing and your account billing before generating.

## Setup using only your phone

### 1. Create a Replicate token
1. Open https://replicate.com/ and create/sign in to your account.
2. Open your account API tokens page: https://replicate.com/account/api-tokens
3. Create a token. Keep it private; do not paste it into the app's HTML or send it in chat.

### 2. Create the Cloudflare Worker
1. Open https://dash.cloudflare.com/ in your phone browser and sign in/create an account.
2. Open **Workers & Pages** and create a Worker.
3. Choose the option to edit/deploy code in the browser dashboard.
4. Replace the starter code with the contents of `worker/worker.js`, then deploy.
5. Open the Worker settings → **Variables and Secrets**.
6. Add a secret named `REPLICATE_API_TOKEN` with your Replicate token.
7. Add a secret named `APP_ACCESS_CODE` with a new long random passphrase that you choose. This is the app-to-worker access code. Do not reuse your account password.
8. Deploy the updated Worker and copy its `https://...workers.dev` address.

Cloudflare documents adding secrets in the dashboard here:
https://developers.cloudflare.com/workers/configuration/secrets/

### 3. Connect the app
1. Open `index.html` from a hosted HTTPS location (or publish the project using a static hosting service).
2. In the app, enter your Worker URL.
3. Enter the `APP_ACCESS_CODE` you chose.
4. Write an image prompt and tap **СОЗДАТЬ ИЗОБРАЖЕНИЕ**.

### 4. Hosting the app
For a proper installable PWA, publish the folder on an HTTPS static host. You can upload the files through a browser-based GitHub repository or another static host. Opening the HTML directly from a ZIP may allow prompt building, but browser restrictions can prevent API calls and PWA installation.

## API behavior
- `POST /generate` accepts `{prompt, aspect_ratio}`. The app also builds a negative-prompt suggestion for manual use, but FLUX Schnell does not expose a separate negative-prompt input.
- `GET /status/{prediction_id}` polls Replicate for completion.
- The Worker checks `APP_ACCESS_CODE` and uses `REPLICATE_API_TOKEN` server-side.
- The current model is set at the top of `worker/worker.js`. Replicate currently lists FLUX Schnell at $3 per 1,000 output images (about $0.003/image); check the live model page before use because pricing can change. Model input schemas can change; consult the selected model's page if Replicate returns a validation error.

## Security notes
- Never put `REPLICATE_API_TOKEN` in frontend code.
- Use a unique, long `APP_ACCESS_CODE`.
- The Worker uses permissive CORS for simple browser deployment; CORS is not authentication. The access code is checked on every request. For a public production app, add Cloudflare rate limiting and restrict allowed origins.
- Do not share your Worker access code.

## License
MIT.
