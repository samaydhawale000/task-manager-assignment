# 📚 EduTask AI – Task Manager with AI Feedback

EduTask AI is a full-stack task management platform built for **Students and Instructors**, featuring **AI-powered instant feedback**, role-based dashboards, and secure authentication.

🔗 **Live Application**: [https://task-manager-assignment-five.vercel.app/](https://task-manager-assignment-five.vercel.app/)

🔗 **GitHub Repository**: [https://github.com/samaydhawale000/task-manager-assignment](https://github.com/samaydhawale000/task-manager-assignment)

---

## 🚀 Features

### 🔐 Authentication

* Login & Register pages
* Secure authentication using JWT
* Role-based access control (Student / Instructor)

---

### 👨‍🏫 Instructor Portal

* Create tasks
* Update tasks
* Delete tasks
* View student submissions
* Automatic AI evaluation of submissions
* Instructor dashboard with insights

---

### 👨‍🎓 Student Portal

* View assigned tasks
* Submit answers
* Receive **instant AI feedback**
* Automatic scoring system
* Student dashboard to track performance

---

### 🤖 AI Integration

* Integrated with OpenAI / Gemini AI
* Evaluates student answers automatically
* Returns structured feedback, score, and suggestions

---

### 📊 Dashboards

* Separate dashboards for Students and Instructors
* Task overview
* Submission status
* Performance insights

---

## 🧪 Demo Credentials

### 👨‍🏫 Instructor Login

```
Email: samaydhawale1@gmail.com
Password: Samay@123
```

### 👨‍🎓 Student Login

* Register a new student account
* Login using registered credentials

---

## 🛠 Tech Stack

### Frontend

* Next.js (App Router)
* React
* TypeScript
* Tailwind CSS
* shadcn/ui
* React Hook Form + Zod
* Axios

### Backend

* Next.js API Routes
* Node.js
* MongoDB with Mongoose
* JWT Authentication

### AI

* OpenAI / Google Gemini AI
* Automated feedback & scoring

### Deployment

* Vercel
* MongoDB Atlas

---

## 📂 Project Structure

```
src/
├── app/
│   ├── api/
│   ├── auth/
│   ├── dashboard/
│   ├── tasks/
│   └── submissions/
├── components/
├── hooks/
├── lib/
├── models/
└── validators/
```

---

## ⚙️ Environment Variables

Create a `.env.local` file in the root directory:

```env
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
GOOGLE_GENERATIVE_AI_API_KEY=your_ai_key
```

---

## 🧑‍💻 Run Project Locally

```bash
git clone https://github.com/samaydhawale000/task-manager-assignment.git
cd task-manager-assignment
npm install
npm run dev
```

Open in browser:
👉 [http://localhost:3000](http://localhost:3000)

---

## 📌 Future Enhancements

* File upload submissions
* Task deadlines & reminders
* Admin analytics dashboard
* Pagination & advanced filters
* AI feedback optimization

---

## 👤 Author

**Samay Dhawale**
Full-Stack Developer
GitHub: [https://github.com/samaydhawale000](https://github.com/samaydhawale000)

---

