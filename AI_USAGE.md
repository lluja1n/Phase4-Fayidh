# AI Usage Declaration

## Phase 4 – Front-End

This document records the use of generative AI tools during the development, testing, integration, and documentation of the Fayidh front-end application.

### AI Tools Used

| ID | Team Member | AI Tool / Model | Purpose | Files Affected |
|---|---|---|---|---|
| C04 | Sarah Alsuwaybi (M1) | Claude | Code generation, debugging, form validation, styling, routing, Git/GitHub guidance (commits, pull requests, and merge conflict resolution), and testing. Assisted with authentication and profile pages, selected the final App.jsx during merge conflict resolution, and supported build, lint, unit, and browser testing. | `src/pages/m1-auth/*.jsx`, `src/styles/global.css`, `src/main.jsx`, `src/App.jsx` |
| C02 | Lujain Albelaihed (M2) | ChatGPT | React implementation, search and filtering, listing details, admin listing management, debugging, error handling, UI styling adjustments, and testing. Assisted with reviewing and testing listing visibility, user eligibility, filters, and admin listing management. | `src/pages/m2-browse/*.jsx`, `src/data/mockListings.js` |
| C03 | Nora Alqahtani (M3) | ChatGPT (OpenAI, GPT-6) | Assistance with React components, seller listing creation, viewing, editing and removal, form validation, image uploads and previews, debugging, UI styling, routing, Git/GitHub workflows, testing, and project documentation. | `src/pages/m3-listings/*.jsx`, `src/pages/m3-listings/SellerListings.css`, `README.md`, `AI_USAGE.md` |
| C01 | Deemah Alzuabi (M4) | ChatGPT | Assistance with React components, purchase and donation request forms, seller request management, request acceptance and rejection, input validation, request status updates, inventory quantity handling, access control, routing, debugging, testing, and integration with other modules. | `src/pages/m4-requests/RequestForm.jsx`, `src/pages/m4-requests/SellerRequests.jsx`, `src/pages/m4-requests/SellerRequestDetails.jsx`, `src/data/mockRequests.js`, `src/context/AppContext.jsx`, `src/utils/rules.js`, `src/App.jsx` |
| A01 | Deemah Alzuabi (M4) | Claude | Creation of a Figma design reference and UI guidelines to help the team maintain a consistent design across the project. | Project-wide UI/UX design reference and guidelines |
| C05 | Deemah Alrashed (M5) | ChatGPT | Assistance with React components, admin login and dashboard, user management, account suspension and reactivation, category management, form validation, creating mock categories, routing, debugging, and testing. | `src/pages/m5-admin/AdminLogin.jsx`, `src/pages/m5-admin/AdminDashboard.jsx`, `src/pages/m5-admin/UserManagement.jsx`, `src/pages/m5-admin/UserDetails.jsx`, `src/pages/m5-admin/CategoryManagement.jsx`, `src/data/mockCategories.js` |

## Phase 5 – Back-End

Most of the Phase 5 back-end code (Express server, MongoDB models, API routes, tests) and the front-end API connection were generated with **Claude (Anthropic, Claude Opus 5.5)** in one shared conversation started by Sarah Alsuwaybi, then split so each member commits and reviews her own part. The full conversation is in the Phase 5 AI Evidence ZIP. Database connection strings and other secrets were never shared with the AI tool.

### Sarah Alsuwaybi (M1)
- **AI tool / model:** Claude (Anthropic, Claude Opus 5.5)
- **Purpose:** Generating the server setup (Express app, MongoDB connection, error handling, login check, roles, validation), the User model, auth / profile / My Requests APIs, API tests, the front-end API connection (`src/api/client.js`, `AppContext.jsx`), README back-end documentation; testing.
- **Files affected:** `server/package.json`, `server/.env.example`, `server/src/app.js`, `server/src/server.js`, `server/src/config/*`, `server/src/middleware/*`, `server/src/utils/*`, `server/src/models/User.js`, `server/src/models/toJSON.js`, `server/src/controllers/authController.js`, `server/src/controllers/userController.js`, `server/src/routes/index.js`, `server/src/routes/auth.routes.js`, `server/src/routes/users.routes.js`, `server/src/routes/myRequests.routes.js`, `server/tests/helpers.js`, `server/tests/auth.test.js`, `server/tests/myRequests.test.js`, `src/api/client.js`, `src/context/AppContext.jsx`, `src/pages/m1-auth/*`, `src/components/Layout.jsx`, `src/App.jsx`, `src/styles/global.css`, `vite.config.js`, `package.json`, `README.md`

### Lujain Albelaihed (M2)
- **AI tool / model:** Claude (Anthropic, Claude Opus 5.5), from the team's shared conversation
- **Purpose:** Generating the browse / search / filter / listing-details API and the admin listing moderation API, their tests and README section, and connecting the admin listing pages to the API; I reviewed and tested my part.
- **Files affected:** `server/src/controllers/listingController.js`, `server/src/routes/listings.routes.js`, `server/src/routes/adminListings.routes.js`, `server/tests/listings.test.js`, `src/pages/m2-browse/AdminListings.jsx`, `src/pages/m2-browse/AdminListingDetails.jsx`, `README.md` (M2 API section)

### Nora Alqahtani (M3)
- **AI tool / model:** Claude (Anthropic, Claude Opus 5.5), from the team's shared conversation
- **Purpose:** Generating the Listing model, the seller listing API (create, view, edit, remove, image and field validation), its tests and README section, and connecting the seller listing pages to the API; I reviewed and tested my part.
- **Files affected:** `server/src/models/Listing.js`, `server/src/controllers/sellerListingController.js`, `server/src/routes/sellerListings.routes.js`, `server/tests/sellerListings.test.js`, `src/pages/m3-listings/CreateListing.jsx`, `src/pages/m3-listings/EditListing.jsx`, `src/pages/m3-listings/MyListings.jsx`, `README.md` (M3 API section)

### Deemah Alzuabi (M4)

- **AI tools / models:** Claude (Anthropic, Claude Opus 5.5), from the team's shared conversation, and ChatGPT (OpenAI, GPT-6.2).
- **Purpose:** Generating the Request model, the purchase / donation request API and the accept / reject API (stock updates, eligibility rules), their tests and README section, and connecting the request pages to the API. ChatGPT was used to understand Phase 5 requirements, execute implementation scripts on macOS, troubleshoot PowerShell and Git issues, and review submission requirements.
- **Files affected:** `server/src/models/Request.js`, `server/src/controllers/requestController.js`, `server/src/routes/requests.routes.js`, `server/src/routes/sellerRequests.routes.js`, `server/tests/requests.test.js`, `src/pages/m4-requests/RequestForm.jsx`, `src/pages/m4-requests/SellerRequestDetails.jsx`, `README.md` (M4 API section), `AI_USAGE.md`.
- **Review and verification:** I reviewed the generated code, installed PowerShell, resolved file path and untracked file issues, and completed the implementation steps for my assigned module.
- **AI evidence:** C01 (shared Claude conversation) and C02 (`C02.txt` – ChatGPT conversation).

### Deemah Alrashed (M5)
- **AI tool / model:** Claude (Anthropic, Claude Opus 5.5), from the team's shared conversation
- **Purpose:** Generating the Category model, the category and admin APIs (dashboard numbers, users, suspend / reactivate), the seed data and seed script, their tests and README section, and connecting the admin pages to the API; I reviewed and tested my part.
- **Files affected:** `server/src/models/Category.js`, `server/src/controllers/categoryController.js`, `server/src/controllers/adminController.js`, `server/src/routes/categories.routes.js`, `server/src/routes/admin.routes.js`, `server/src/seed/*`, `server/tests/admin.test.js`, `src/pages/m5-admin/AdminLogin.jsx`, `src/pages/m5-admin/UserDetails.jsx`, `src/pages/m5-admin/CategoryManagement.jsx`, `README.md` (M5 API section)

