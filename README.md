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

Citizens can select **Check priority** before filing. The server evaluates priority again on submission. Staff can review uncertain cases and override the suggestion.

### Ministry complaint analysis

In the ministry dashboard, select a complaint and click **Analyze complaint**. The panel suggests a priority and next step, counts open and resolved matches, and links to related cases. Analysis is advisory. Staff must save any changes themselves.

Local matching compares words and phrases across up to 100 other recent reports in the same ministry. With OpenAI enabled, the model reviews up to 20 of those candidates ranked by text overlap. Counts cover only the reports compared. Matches may refer to separate incidents.

To enable OpenAI, set `OPENAI_API_KEY` and `COMPLAINT_AI_ENABLED=true` in the backend environment and restart the API. On Render, use the API service's Environment settings. The default `COMPLAINT_AI_MODEL` is `gpt-4.1-mini`. Keep keys out of frontend settings and Git.

Enable this only if external processing of complaint text is permitted. Preview and filing send the title and description. Staff analysis also sends excerpts of candidate reports. The server masks common email and phone patterns and excludes account, location and attachment fields. Free text may still contain identifying details. Requests use `store: false` and may incur API charges.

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
