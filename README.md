[Deploy the frontend to Vercel and the API to Render](DEPLOYMENT.md)

<p align="center">

<h1 align="center">📊 Government Complaint & Performance Dashboard</h1>

<p align="center">
  A modern web application to <b>raise complaints against government ministries</b> and analyze their <b>performance, budget allocation, and project progress</b>.
</p>

<p align="center">
  🚨 Raise complaints • 📈 Track complaint status • 💰 Budget transparency • 🏛️ Ministry performance insights
</p>

---

## ✨ Key Features

* 📝 **Raise Complaints** against different government ministries
* 📊 **Track Complaint Status** in real-time
* 🏛️ **Ministry Performance Dashboard** with analytics
* 💰 **Budget Transparency** and allocation insights
* 📁 **Project Tracking System** for ministry initiatives

### Complaint priority and resolution dates

Citizens see an automatic estimate one second after they pause typing with both title and description filled in. Edits trigger a new check. Filing does not require waiting for the preview. The server evaluates priority on submission. Staff can review uncertain cases and override the suggestion.

### Ministry complaint analysis

In the ministry dashboard, select a complaint and click **Analyze complaint**. The panel suggests a priority and next step, counts open and resolved matches, and links to related cases. Analysis is advisory. Staff must save any changes themselves.

Local matching compares words and phrases across up to 100 other recent reports in the same ministry. With Gemini enabled, the model reviews up to 20 of those candidates ranked by text overlap. Counts cover only the reports compared. Matches may refer to separate incidents.

### Gemini setup and ministry reviews

Set `GEMINI_API_KEY` in the ignored `backend/.env` file or the API service's Render environment. Set `COMPLAINT_AI_ENABLED=true` and restart the backend. The default `GEMINI_MODEL` is `gemini-3.1-flash-lite`. Set the enable flag to false to disable external AI. Keep credentials out of Git, frontend settings and `.env.example`.

Gemini suggests a ministry from the directory and explains the choice. Citizens can accept the suggestion or choose another ministry. The selected ministry receives the complaint. Analysis never transfers a case.

Choose **Analyze ministry** for an overview or select a project and choose **Analyze project**. The server computes totals across the ministry. Gemini reviews those totals, up to 30 open complaints prioritized by urgency and missed targets, and either the selected project or up to 20 projects prioritizing overspending and holds. Without Gemini the dashboard still shows recorded totals.

Enable Gemini only when external processing is permitted. Automatic previews send draft titles and descriptions before filing along with directory names and responsibilities. Staff reviews can also send complaint excerpts, project titles, descriptions, pending work, progress and budget figures. The server masks common phone and email patterns and omits account, attachment and location fields. Free text may still identify people. API usage may incur charges.

The server reuses successful results for five minutes in memory and limits calls to 30 per minute per process. Missing credentials, invalid responses, timeouts and rate limits trigger local processing. Local High and Critical estimates cannot be downgraded by the model.

Default estimates run from the filing time. Critical complaints get 1 day, High 3 days, Medium 7 days and Low 14 days. These estimates are configurable and may change after staff review. Changing priority recalculates the estimate unless staff have confirmed a date. A confirmed date runs through the end of that day in India.

To change the defaults, set the corresponding `TARGET_DAYS_*` values in `backend/.env` to whole numbers from 1 through 365 and restart the backend. Existing saved targets stay unchanged until edited. Run `node --test` from `backend` to check classification, dates and staff overrides.

---

## 🔮 Planned Features

* 🤖 **AI-powered Governance Assistant**
* 📱 **Progressive Web App (PWA) Support**
* 📍 **Live Location Sharing for Emergency Cases**
* 📊 **Smart Complaint Recommendations & Insights**

---

## 🛠️ Tech Stack

### 💻 Frontend

* React.js
* Vite
* CSS / Tailwind CSS

### ⚙️ Backend

* Node.js
* Express.js

### 🗄️ Database

* MongoDB

### 📊 Analytics & Visualization

* Python (for data analysis & graphical representation)

---

## 🚀 Getting Started

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/ishansingh7/Government-Analytics-Dashboaard.git
cd Government-Analytics-Dashboaard
```

### 2️⃣ Start the frontend

```bash
cd frontend
npm ci
npm run dev
```

### 3️⃣ Start the backend

Open a second terminal at the repository root. Create `backend/.env` from `backend/.env.example` and fill in the database URI, JWT secret and initial admin password.

```bash
cd backend
npm ci
npm start
```

Startup creates the first super admin automatically. The optional local seeder deletes existing records. Never use it for deployment.
---




## 🌟 Features Overview

| Feature            | Description                    |
| ------------------ | ------------------------------ |
| Complaint System   | Register and manage complaints |
| Dashboard          | Visual analytics of ministries |
| Budget Tracking    | View fund allocation & usage   |
| Project Monitoring | Track ongoing projects         |
| Insights           | Performance-based analytics    |

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create your branch (`git checkout -b feature/new-feature`)
3. Commit your changes (`git commit -m "Add feature"`)
4. Push to GitHub (`git push origin feature/new-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License**.

---

## ⭐ Support

If you like this project, give it a ⭐ on GitHub!

---

## 👨‍💻 Author

**Ishan Singh**
website: http://ishansingh.com.np

---
