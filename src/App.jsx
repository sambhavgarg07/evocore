import React, { useMemo, useState } from "react";
import { questData } from "./data/projectData";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import Onboarding from "./pages/Onboarding";
import Home from "./pages/Home";
import QuestsPage from "./pages/Quests";
import Roadmap from "./pages/Roadmap";
import Rewards from "./pages/Rewards";
import Leaderboard from "./pages/Leaderboard";
import Projects from "./pages/Projects";
import Resources from "./pages/Resources";
import Settings from "./pages/Settings";
import Sidebar from "./components/Sidebar";
import QuizModal from "./components/QuizModal";
import CodingModal from "./components/CodingModal";
import "./styles.css";

function App() {
  const [screen, setScreen] = useState("landing");
  const [navStack, setNavStack] = useState([{ screen: "landing", nav: "Home" }]);
  const [navIndex, setNavIndex] = useState(0);
  const [user, setUser] = useState({
    name: "Sam",
    email: "",
    password: "",
    university: "",
    year: "",
    field: "Engineering / Technology",
    branch: "Computer Science / IT",
    specialization: "Artificial Intelligence",
    medicalCourse: "",
  });
  const [onboardStep, setOnboardStep] = useState(1);
  const [authMode, setAuthMode] = useState("login");
  const [activeNav, setActiveNav] = useState("Home");
  const [coins, setCoins] = useState(1310);
  const [xp, setXp] = useState(2450);
  const [level] = useState(12);
  const [completed, setCompleted] = useState(new Set(["video"]));
  const [quizQuest, setQuizQuest] = useState(null);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);
  const [codingOpen, setCodingOpen] = useState(false);
  const [code, setCode] = useState("// Write your answer here\nfunction solve(nums, target) {\n  // your code\n}");
  const [search, setSearch] = useState("");

  const filteredQuests = useMemo(
    () => questData.filter((quest) =>
      `${quest.title} ${quest.subtitle}`.toLowerCase().includes(search.toLowerCase())
    ),
    [search]
  );

  function navigate(nextScreen, nextNav = activeNav) {
    const route = { screen: nextScreen, nav: nextNav };
    setNavStack((prev) => [...prev.slice(0, navIndex + 1), route]);
    setNavIndex((index) => index + 1);
    setScreen(nextScreen);
    setActiveNav(nextNav);
  }

  function goBack() {
    if (navIndex === 0) return;
    const nextIndex = navIndex - 1;
    const route = navStack[nextIndex];
    setNavIndex(nextIndex);
    setScreen(route.screen);
    setActiveNav(route.nav);
  }

  function goForward() {
    if (navIndex >= navStack.length - 1) return;
    const nextIndex = navIndex + 1;
    const route = navStack[nextIndex];
    setNavIndex(nextIndex);
    setScreen(route.screen);
    setActiveNav(route.nav);
  }

  function startQuest(quest) {
    if (completed.has(quest.id)) return;
    if (quest.type === "coding") {
      setCodingOpen(true);
      return;
    }
    setQuizQuest(quest);
    setQuizIndex(0);
    setSelected(null);
    setQuizScore(0);
    setQuizDone(false);
  }

  function answerQuiz() {
    if (selected === null) return;
    const question = quizQuest.quiz[quizIndex];
    const score = quizScore + (selected === question.answer ? 1 : 0);

    if (quizIndex === quizQuest.quiz.length - 1) {
      setQuizScore(score);
      setQuizDone(true);
      if (score >= Math.ceil(quizQuest.quiz.length * 0.6)) {
        setCompleted((prev) => new Set([...prev, quizQuest.id]));
        setCoins((value) => value + getRewardCoins(quizQuest.reward));
        setXp((value) => value + getRewardXp(quizQuest.reward));
      }
      return;
    }

    setQuizScore(score);
    setQuizIndex((index) => index + 1);
    setSelected(null);
  }

  function getRewardCoins(reward) {
    return Number((reward.match(/\+(\d+)\s+coins/) || [])[1] || 0);
  }

  function getRewardXp(reward) {
    return Number((reward.match(/\+(\d+)\s+XP/) || [])[1] || 0);
  }

  if (screen === "landing") {
    return (
      <Landing
        onNext={() => { setAuthMode("login"); navigate("auth"); }}
        onLogin={() => { setAuthMode("login"); navigate("auth"); }}
        onSignup={() => { setAuthMode("signup"); navigate("auth"); }}
      />
    );
  }

  if (screen === "auth") {
    return (
      <Auth
        mode={authMode}
        setMode={setAuthMode}
        user={user}
        setUser={setUser}
        onContinue={() => { setOnboardStep(1); navigate("onboarding"); }}
        onBack={goBack}
      />
    );
  }

  if (screen === "onboarding") {
    return (
      <Onboarding
        user={user}
        setUser={setUser}
        step={onboardStep}
        setStep={setOnboardStep}
        onDone={() => navigate("app")}
        onBack={goBack}
      />
    );
  }

  return (
    <div className="app-shell">
      <Sidebar
        active={activeNav}
        setActive={(name) => navigate("app", name)}
        user={user}
      />

      <main className="main">
        <header className="topbar">
          <div className="page-nav">
            <button className="nav-arrow" onClick={goBack} disabled={navIndex === 0}>←</button>
            <button className="nav-arrow" onClick={goForward} disabled={navIndex === navStack.length - 1}>→</button>
          </div>
          <div>
            <h1>Good morning, {user.name || "Sam"}! 👋</h1>
            <p>Keep learning, keep levelling up.</p>
          </div>
          <div className="top-actions">
            <div className="search">
              <span>⌕</span>
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search anything..." />
            </div>
            <button className="icon-btn">♧<i>2</i></button>
            <div className="coin-pill">🪙 {coins.toLocaleString()}⌄</div>
          </div>
        </header>

        {activeNav === "Quests" ? (
          <QuestsPage
            quests={filteredQuests}
            startQuest={startQuest}
            onQuizHub={() => openQuiz(questData[0])}
          />
        ) : activeNav === "Roadmaps" ? <Roadmap />
          : activeNav === "Rewards" ? <Rewards coins={coins} />
          : activeNav === "Leaderboard" ? <Leaderboard />
          : activeNav === "Projects" ? <Projects />
          : activeNav === "Resources" ? <Resources />
          : activeNav === "Settings" ? <Settings user={user} setUser={setUser} />
          : <Home
              user={user}
              level={level}
              xp={xp}
              completed={completed}
              quests={filteredQuests}
              startQuest={startQuest}
              navigateTo={(name) => navigate("app", name)}
              coins={coins}
            />}
      </main>

      {quizQuest && (
        <QuizModal
          quest={quizQuest}
          index={quizIndex}
          selected={selected}
          setSelected={setSelected}
          score={quizScore}
          done={quizDone}
          answer={answerQuiz}
          close={() => setQuizQuest(null)}
        />
      )}

      {codingOpen && (
        <CodingModal
          code={code}
          setCode={setCode}
          close={() => setCodingOpen(false)}
          onComplete={() => {
            setCodingOpen(false);
            setCompleted((prev) => new Set([...prev, "git"]));
            setCoins((value) => value + 30);
            setXp((value) => value + 120);
          }}
        />
      )}
    </div>
  );

  function openQuiz(quest) {
    setQuizQuest(quest);
    setQuizIndex(0);
    setSelected(null);
    setQuizScore(0);
    setQuizDone(false);
  }
}

export default App;
