# Catering Website Builder

The local dashboard lets you manage customers, edit a website, preview it, and generate a standalone project. The customer-facing website and FastAPI backend remain available separately.

## Start the visual builder on Windows

1. Install Python 3.13 and Node.js 24 if they are not already installed.
2. Double-click **Start-Builder.cmd**. The first run may download dependencies. The launcher opens http://127.0.0.1:5176 and starts the isolated preview on port 5177. Leave its window open while using the dashboard.
3. Choose **New customer project**, select a theme, and edit the customer details, wording, images, menu, appearance, and SEO using the sidebar. New projects start with sample content.
4. Check the live preview and save. **Generate Website** saves your valid draft and creates a new folder under generated/ with its own README. Each export contains just the selected theme and customer-facing API. Preview quotes and chat use sample responses.
5. Close the launcher window when finished. Saved projects, revisions, and images stay under builder_data/. Generated copies stay under generated/.

The existing Traditional website remains at http://127.0.0.1:5173 when started separately. You can still use the master preview and the Python generator with the commands below.

## Register a theme

Add a theme under frontend/src/themes/ with an index.jsx entry and a theme.json manifest. Use an existing manifest as an example. Give the theme a unique ID matching its directory and list its entry, required files, frontend HTML template, and supported appearance controls. The builder and generator discover the same manifests. Restart the launcher to rebuild the previews after adding a theme.

## Project layout

| Path | Purpose |
| --- | --- |
| `config/` | Shared public configuration and validation schema |
| `frontend/src/` | React pages, components, the sample menu and Bootstrap-based styles |
| `frontend/public/img/` | Original placeholder artwork for the demo |
| `backend/feast_api/` | FastAPI application, validation, storage, notifications and chat |
| `backend/data/quotes.db` | Local SQLite file created on first startup and ignored by Git |
| `frontend/.env.example` and `backend/.env.example` | Safe local configuration examples |

## Requirements

- Node.js 24 and npm for React, Vite and the frontend tools including Ajv
- Python 3.13 for FastAPI, Uvicorn, Pydantic, psycopg and jsonschema
- SQLite comes with Python.

## Start the backend

In PowerShell, open the project folder and run these commands.

```powershell
cd backend
python -m venv .venv
 .\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
.\.venv\Scripts\python.exe server.py
```

Setup and copying the example are one-time steps. Use a fresh local terminal and keep the database URL, SMTP and AI provider settings empty. If those variables are already set in the terminal, clear them first because shell settings take priority over the example. The backend listens at http://127.0.0.1:8000. Open http://127.0.0.1:8000/health to check that it can query SQLite. Quotes are saved locally and email delivery is disabled with the sample settings. Chat uses its built-in responses.

PostgreSQL support is available for a future deployment through `DATABASE_URL` and, optionally, `DATABASE_URL_UNPOOLED` for migrations.

## Start the frontend

Open a second PowerShell window in the project folder.

```powershell
cd frontend
npm.cmd ci
Copy-Item .env.example .env
npm.cmd run dev -- --host 127.0.0.1 --strictPort
```

Open http://127.0.0.1:5173. Browse the homepage and `/menus`, open the quote form at `/quote`, or use the Ask Us chat button. Vite forwards quote, chat and health requests to the backend on port 8000. Leave `VITE_API_BASE_URL` blank to use the proxy. Press Ctrl+C in each terminal to stop the servers.

## Customize a catering business

Edit the three public JSON files in the root `config/` folder. React and FastAPI read these same files.

| File | What to edit |
| --- | --- |
| `businessConfig.json` | Business name, optional logo, public contact details, SEO metadata and quote notification subject |
| `menuConfig.json` | Currency, dishes, daily prices, package names and prices, meal options and quote event choices |
| `contentConfig.json` | Tagline, about copy, statistics, services, booking policies, dietary copy, chat prompts and image paths |
| `publicConfig.schema.json` | Validation rules for the public JSON files |

1. Enter your business name and contact details. Use an international phone number such as `+12025550101`. An empty public email or WhatsApp number hides that link. Social links use a `label` and an `http` or `https` URL.
2. Place images in `frontend/public/img/` and refer to them as `/img/filename.webp`. An empty image path uses the configured placeholder. An empty logo path uses the existing brand mark.
3. Give each dish a unique ID. Put those IDs in `featuredDishes` and `dailyMenu` in the order they should appear. A daily menu item needs a numeric `dailyPrice`. Use an ISO currency code such as `INR` and a display prefix such as ₹. Optional packages have a `name` and numeric `price`.
4. Keep event IDs stable so new submissions use the same codes as older quotes. You can change visitor-facing labels. The six demo IDs are `wedding`, `corporate`, `private-party`, `cocktail`, `buffet` and `plated`.
5. Save, refresh the website and restart FastAPI. Restart Vite if you changed the configuration directory. Rebuild the frontend for a production release. Vite validates the files when starting or building and FastAPI validates them when starting. Errors identify the file, field or invalid menu reference to fix.

Use `{businessName}` where the SEO title should insert the name. Descriptions and configured greetings can also use `{address}`, `{contactName}`, and `{mealOptions}`. The email subject supports `{businessName}`, `{quoteId}` and `{eventType}`. Keep SMTP credentials, database URLs and chat provider keys in backend environment settings. The public email shown in the footer is independent of the SMTP sender and recipient.

## Configuration for future customer projects

The root folder is the authoritative source. Vite reads the JSON at build time and embeds public values in the website. FastAPI reads it at startup and uses it for chat, event validation and quote subjects. Both accept an optional shell setting named `CATERING_CONFIG_DIR` pointing to an absolute directory with the four files. FastAPI also reads that setting from its local `.env`.

A future Project Generator can write one customer configuration, build the selected frontend using it, and package the same files with the customer’s backend. If both Vercel projects use the same repository, the [Vercel monorepo build setting](https://vercel.com/docs/monorepos/monorepo-faq#can-i-share-source-files-between-projects-are-shared-packages-supported) can make shared files available to the frontend build. For a standalone backend deployment, place the configuration inside the deployed project and make sure it is included in the runtime bundle. Set `CATERING_CONFIG_DIR` if the runtime layout differs from the local checkout. Verify that packaging when deploying the generated customer project.


## Traditional theme

The React entry point in frontend/src/main.jsx starts App.jsx. App loads the Traditional theme directly from frontend/src/themes/traditional/index.jsx. The theme owns the pages, section routes, presentation components, and its three stylesheets. Its styles load in this order: Bootstrap, style.css, then site.css. The configurable placeholder image stays in frontend/public/img/.

The frontend/src/shared/ directory holds the API client, quote form workflow and chat workflow. The theme supplies the markup, when to focus an input, and how to open or close the chat. The shared modules work independently of the theme. The root config/ directory and frontend/src/businessConfig.js still provide the common business data.

To package Traditional later, include its theme directory, the shared frontend modules, the React and Vite entry files, the customer configuration, and the public assets those files reference. The backend uses the same public configuration.


## Modern theme

Start FastAPI using the backend instructions above. In a second PowerShell window, run these commands from the frontend folder:

```powershell
npm.cmd run dev:modern -- --host 127.0.0.1 --port 5174 --strictPort
```

Open http://127.0.0.1:5174. The Modern homepage uses the same API proxy, menu, and public business configuration as Traditional. Open /menus to see prices and packages, and /quote to submit an enquiry. The standard npm run dev command still opens Traditional.

Run npm.cmd run build:modern to build Modern to frontend/dist-modern. Run npm.cmd run preview:modern -- --host 127.0.0.1 --port 4174 to check that build locally. The standard build still writes Traditional to frontend/dist.

Modern has a separate HTML and React entry in frontend/modern/ and its presentation in frontend/src/themes/modern/. It imports the shared configuration and quote and chat modules. Its demo hero uses original AI-generated food imagery. Set the existing homeHero or menuHero setting in contentConfig.json to use your own image.


## Master theme preview

Start FastAPI as usual. From the frontend directory, run:

```powershell
npm.cmd run dev:master -- --host 127.0.0.1 --port 5175 --strictPort
```

Open http://127.0.0.1:5175. Traditional opens by default. Use the **Theme** control to switch between Traditional and Modern. The selection follows you as you browse or refresh in the same tab. Use **Open preview** to see the current page without the toolbar in a new tab. To send a direct preview link, include the theme in the URL, for example http://127.0.0.1:5175/menus?theme=modern. An unknown theme falls back to Traditional.

Run `npm.cmd run build:master` to build both previews to frontend/dist-master, then run `npm.cmd run preview:master -- --host 127.0.0.1 --port 4175` to serve that build locally. Each preview page loads the selected theme and its CSS. The standalone build commands remain available for each individual theme.


## Generate a standalone customer project

Use the builder backend Python environment from the project root. Start with the three public JSON files from config/ and edit a copy for the customer. The generator validates the customer files against the builder schema.

```powershell
Copy-Item config customer-config -Recurse
.\backend\.venv\Scripts\python.exe generate_project.py --theme modern --config-dir customer-config --output generated/example-catering
```

Choose traditional or modern. Supply --assets customer-public when the configuration refers to local images. For example, put customer-public/img/logo.webp on disk and use /img/logo.webp in the public JSON. The generator copies referenced local images, includes the standard placeholder when referenced, and retains external image URLs. Use only images approved for the customer site.

The config, assets and output paths must stay inside the builder. The output must be new. The generator validates and stages the files before publishing the project. Its README explains setup. Each output includes one selected theme, the shared frontend, the common backend and one public config. Credentials and existing database files stay outside the output. Each customer backend creates a fresh SQLite database on first local startup.

## Deployment readiness for generated sites

Follow the deployment section in the generated README. Each customer needs separate frontend and backend endpoints, a separate PostgreSQL database, and that database's credentials. For a backend deployment, stage server.py, requirements.txt, .python-version, feast_api/, and the customer's config/ at the deployment root. For a Vercel frontend rooted at frontend/, allow the build to read the sibling config/ directory and set VITE_API_BASE_URL to that customer's backend. The generator includes the frontend rewrite for direct links.

The configured homepage metadata is built into index.html. Direct menu links use the same HTML shell, and the browser applies the configured menu metadata after React loads.

Before releasing a customer site, use an authorized preview to check the actual runtime bundle, /health, a direct /menus link, chat, and a test quote stored in the intended database. Deploy with synthetic data and email disabled for the preview checks.
