# Deploy GovAnalytics

Use one private GitHub repository for both services. Vercel serves the React app, Render runs Express and MongoDB Atlas holds records and new complaint photos.

## 1. Prepare the repository and Atlas

- Extract GovAnalytics-deploy.zip into a new directory. Publish the extracted contents to a private GitHub repository. With GitHub Desktop, create a repository in that directory, review the files, commit and choose Publish repository. Check that render.yaml, frontend and backend appear at the repository root. Do not upload the ZIP itself.
- Keep backend/.env, local uploads and credentials out of GitHub. The .env.example files are templates. If you previously shared a real database password, rotate it in Atlas, then update your private local .env. Removing a file does not remove earlier Git history.
- In [Atlas](https://cloud.mongodb.com/), use a database user with read/write access to the intended database. Get the driver URI from Connect > Drivers. URL-encode special characters in the username and password. Never paste secrets into chat or frontend variables.
- For your existing users, preserve the database selection in your working URI. Your local URI omitted the database path at setup time, so check the collection names in Atlas before choosing a different database. A new database starts empty. Use a separate database for a clean production start.
- Use a strong, unique administrator password. If a super admin already exists, startup leaves that account and password unchanged.

The old local seeder contained the previous admin password. If keeping that account, first confirm the target database in backend/.env. Set SUPER_ADMIN_PASSWORD there to a fresh random 24-character password and save it in a password manager. From backend run `node rotateAdmin.js superadmin@gov.com` once. This updates only the named super admin. It does not revoke existing sessions. Use the new Render signing secret for production.

## 2. Deploy the API

1. Open [Render](https://dashboard.render.com/), choose New > Blueprint and connect the repository. Select the branch containing render.yaml. Review the free web service before applying.
2. Enter these three values when prompted.

| Render variable | Value |
| --- | --- |
| MONGO_URI | Complete Atlas connection string |
| SUPER_ADMIN_PASSWORD | Strong initial password for an empty database |
| FRONTEND_URL | Exact HTTPS production origin on Vercel. If unknown, temporarily use https://pending.invalid and replace it in step 3. |

The [Blueprint](https://render.com/docs/blueprint-spec) generates JWT_SECRET, sets the initial email to superadmin@gov.com, and uses backend as the root with npm ci --omit=dev and npm start. Render supplies PORT. Keep the generated signing secret stable across releases.

3. Once the service exists, open Connect > Outbound and copy its [outbound IP ranges](https://render.com/docs/outbound-ip-addresses). Add each range to the Atlas project IP access list. Keep the local IP entry if you still use local development. Retry the Render deploy if the first connection timed out.
4. Copy the actual service URL, including any suffix. Open its /health path and confirm HTTP 200 with {"ready":true}. The [free service](https://render.com/docs/free) sleeps after 15 idle minutes and may take about a minute to wake. Choose an always-on plan if you need uninterrupted availability.

## 3. Deploy the frontend

1. Open [Vercel New Project](https://vercel.com/new), import the same repository, and set Root Directory to frontend. Use Vite with Node 24. The included vercel.json uses npm ci, npm run build and dist, with [SPA rewrites](https://vercel.com/docs/frameworks/frontend/vite) for direct page loads.
2. Leave VITE_API_URL unset or set it to `/api` to use the Vercel proxy. The first rule in frontend/vercel.json forwards API requests to https://govanalytics-api.onrender.com/api before the SPA fallback. If deploying a separate instance, change that destination to your own backend before deploying. For direct browser access instead, set VITE_API_URL to the full Render URL ending in /api. Redeploy after changing Vercel variables.
3. Copy the stable production origin from Vercel Domains, for example https://your-project.vercel.app. In Render > Environment, replace FRONTEND_URL with that origin, without /login or /api. Save and redeploy the API. Only that origin is configured for browser access. Update it again if you use a custom domain.
4. Refresh /login directly. Choose Super admin and sign in. Create a ministry on an empty database, submit a test complaint as a citizen and verify its photo from the admin dashboard. With the proxy, the browser Network tab shows /api requests on the Vercel domain. A 405 on login can indicate that the SPA fallback handled the POST. Check the deployed commit and confirm the Vercel root directory is frontend.

## 4. Existing photos

New photos are stored with authenticated access in MongoDB. JPEG, PNG, GIF and WebP uploads are limited to 5 MB each. Monitor Atlas storage. Removed or abandoned uploads are not automatically cleaned up.

Existing local files stay on your computer. If you reuse the database with the original complaints, confirm backend/.env points to that database. In the original project directory with the uploads present, run this once using an IP allowed by Atlas.

```powershell
cd backend
npm run import:uploads
```

The importer copies only photos linked by old localhost complaint URLs and skips already imported files. It leaves the original records and files in place. Check any missing-file count before retiring the local copy. Skip this step for a new database.

## Future releases

Push changes to the connected production branch. Review each provider's deployment logs. Never run the destructive development seeder against live data. Back up the database before migrations.
