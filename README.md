# Knowledge Arena – Quiz App  

A clean and responsive **React Quiz Application** built as part of an assignment to demonstrate front-end fundamentals, state management, and clean UI/UX. The app fetches multiple-choice questions from the **Open Trivia DB API** and provides scoring, progress tracking, and detailed results.  

---

## 🚀 Features
- **Responsive UI/UX** – Works seamlessly on desktop and mobile.  
- **Dynamic Quiz** – Loads 5–10 multiple choice questions from the [Open Trivia DB](https://opentdb.com/).  
- **One Question at a Time** – Four options with clear navigation (Next, Previous/Skip if implemented).  
- **Score Tracking** – Keeps track of correct/incorrect answers.  
- **Results Page** – Displays final score and summary of all answers (user’s selection vs. correct answer).  
- **Restart Quiz** – Allows retrying the quiz anytime.  
- **Error & Loading States** – Handles no internet, timeouts, or empty data gracefully.  
- **Bonus Enhancements** *(optional/implemented as time permits)*:  
  - Timer per question (30 seconds).  
  - Progress indicator ("Question X of Y").  
  - Difficulty levels (easy/medium/hard).  
  - Persistent high scores via localStorage.  
  - Smooth animations and accessibility support.  

---

## 🛠️ Tech Stack
- **React** (Functional Components + Hooks: `useState`, `useEffect`)  
- **React Router** (for `/quiz` and `/results`)  
- **CSS / TailwindCSS** for styling  
- **Open Trivia DB API** as data source  

---

## ⚙️ Installation & Setup
Clone this repository and run locally:

```bash
# Clone the repository
git clone https://github.com/22f3003012/Knowledge-arena-quiz-app.git

# Navigate into the project
cd Knowledge-arena-quiz-app

# Install dependencies
npm install

# Start the development server
npm start
The app will run on http://localhost:3000/ by default.

📂 Project Structure
my-quiz-app/
│── public/               # Static assets
│── src/
│   ├── components/       # Reusable UI components (QuestionCard, ResultPage, etc.)
│   ├── pages/            # Quiz and Results pages
│   ├── App.js            # Root component with routes
│   ├── index.js          # Entry point
│   └── styles/           # CSS/Tailwind styles
│── package.json
│── README.md
🎮 Usage Flow

1.Load quiz questions (from API).

2.Answer each question → navigate to next.

3.After final question → see score and detailed results.

4.Restart option available at results screen.

📦 Deployment

This project can be deployed easily using:

GitHub Pages

Netlify

Vercel

📝 Assignment Guidelines Covered

✔ Responsive layout
✔ One question per page
✔ Score tracking + results page
✔ React hooks (useState, useEffect)
✔ Props for component communication
✔ Error & loading handling
✔ Restart functionality
✔ API integration with Open Trivia DB

📖 Documentation

Architecture: The app uses React functional components for modularity, React Router for navigation, and centralized state management with hooks.

Design Decisions:

API chosen over static JSON for dynamic experience.

TailwindCSS for quick, clean, responsive UI.

State reset on Restart ensures reusability of components without reloading the app.

Testing Considerations:

Prevent navigation without answering.

Handles empty/invalid API responses.

Mobile-first responsive layout verified.

👨‍💻 Author

Developed by Ritwik Chandra as part of a front-end assignment.
