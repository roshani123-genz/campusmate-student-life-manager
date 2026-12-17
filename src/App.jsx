import {useState,useEffect} from "react";
import "./App.css";

import campusLogo from "./assets/campusmate-logo.svg";
function App() {
  const [backendStatus, setBackendStatus] = useState("Checking___");
  const [course, setCourse] = useState(
  () => localStorage.getItem("campusmate-course") || "B.Sc. Information Technology"
);

const [academicYear, setAcademicYear] = useState(
  () => localStorage.getItem("campusmate-year") || "Second Year (SYBSCIT)"
);

  const [activePage, setActivePage]=useState("Dashboard");
  const [assignmentSubject,setAssignmentSubject]=useState("");
  const [showSplash, setShowSplash] =useState(true);
  const [weeklyStudyHours, setWeeklyStudyHours] = useState(() => {
  const defaultDays = [
    { day: "Mon", hours: 0 },
    { day: "Tue", hours: 0 },
    { day: "Wed", hours: 0 },
    { day: "Thu", hours: 0 },
    { day: "Fri", hours: 0 },
    { day: "Sat", hours: 0 },
    { day: "Sun", hours: 0 }
  ];

  try {
    const saved = localStorage.getItem("campusmate-weekly-study");
    const parsed = saved ? JSON.parse(saved) : [];

    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : defaultDays;
  } catch {
    return defaultDays;
  }
});
const [aiMessage, setAiMessage] = useState("");
const [isAiLoading, setIsAiLoading] = useState(false);
const handleSendMessage = async () => {
  if (!aiMessage.trim()) return;
  setIsAiLoading(true);

  const userText = aiMessage.trim();

  setAiMessages((prev) => [
    ...prev,
    { role: "user", text: userText }
  ]);

  setAiMessage("");

  try {
    const response = await fetch("http://localhost:5000/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message: userText })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI response failed");
    }

    setAiMessages((prev) => [
      ...prev,
      { role: "assistant", text: data.reply }
    ]);
  } catch (error) {
    setAiMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        text: error.message || "Unable to connect to AI."
      }
    ]);
  }
  finally {
    setIsAiLoading(false);
  }
};
const exportCampusMateData = () => {
  const keys = [
    "campusmate-name",
    "campusmate-email",
    "campusmate-college",
    "campusmate-course",
    "campusmate-year",
    "campusmate-classes",
    "campusmate-attendance",
    "campusmate-assignments",
    "campusmate-notes",
    "campusmate-exams",
    "campusmate-weekly-study",
    "campusmate-ai-chat",
    "campusmate-events",
    "campusmate-study-history",
    "campusmate-weekly-session-history",
    "campusmate-daily-target",
  ];

  const backup = {};

  keys.forEach((key) => {
    const value = localStorage.getItem(key);

    if (value !== null) {
      backup[key] = value;
    }
  });

  const file = new Blob(
    [JSON.stringify(backup, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(file);
  const link = document.createElement("a");

  link.href = url;
  link.download = "CampusMate-Backup.json";
  link.click();

  URL.revokeObjectURL(url);
};

const importCampusMateData = (event) => {
  const file = event.target.files[0];

  if (!file) return;

  const reader = new FileReader();

  reader.onload = () => {
    try {
      const backup = JSON.parse(reader.result);

      const allowedKeys = [
        "campusmate-name",
        "campusmate-email",
        "campusmate-college",
        "campusmate-course",
        "campusmate-year",
        "campusmate-classes",
        "campusmate-attendance",
        "campusmate-assignments",
        "campusmate-notes",
        "campusmate-exams",
        "campusmate-weekly-study",
        "campusmate-ai-chat",
        "campusmate-events",
        "campusmate-study-history",
        "campusmate-weekly-session-history",
        "campusmate-daily-target",
      ];

      if (
        !backup ||
        typeof backup !== "object" ||
        Array.isArray(backup) ||
        Object.keys(backup).some((key) => !allowedKeys.includes(key)) ||
        Object.values(backup).some((value) => typeof value !== "string")
      ) {
        throw new Error("Invalid backup file");
      }

      if (
        !window.confirm(
          "Import backup? Existing CampusMate data for these sections will be replaced."
        )
      ) {
        event.target.value = "";
        return;
      }

      Object.entries(backup).forEach(([key, value]) => {
        localStorage.setItem(key, value);
      });

      alert("Backup imported successfully! Please refresh the page.");
      window.location.reload();

    } catch {
      alert("Invalid backup file. Please select a valid CampusMate backup.");
    }

    event.target.value = "";
  };

  reader.readAsText(file);
};

const resetCampusMateData = () => {
  const confirmed = window.confirm(
    "Are you sure? This will permanently delete your CampusMate saved data."
  );

  if (!confirmed) return;

  const keys = [
    "campusmate-name",
    "campusmate-email",
    "campusmate-college",
    "campusmate-course",
    "campusmate-year",
    "campusmate-classes",
    "campusmate-attendance",
    "campusmate-assignments",
    "campusmate-notes",
    "campusmate-exams",
    "campusmate-weekly-study",
    "campusmate-ai-chat",
    "campusmate-events",
    "campusmate-study-history",
    "campusmate-weekly-session-history",
    "campusmate-daily-target",
  ];

  keys.forEach((key) => localStorage.removeItem(key));

  alert("CampusMate data has been reset.");
  window.location.reload();
};
const [aiMessages, setAiMessages] = useState(() => {
  try {
    const savedMessages = localStorage.getItem("campusmate-ai-chat");
    return savedMessages ? JSON.parse(savedMessages) : [];
  } catch {
    return [];
  }
});
const [dailyStudyTarget, setDailyStudyTarget] = useState(() => {
  return
  Number(localStorage.getItem("campusmate-daily-target")) || 2;
});
const [studyHistory, setStudyHistory] = useState(() => {
  try {
    const saved = localStorage.getItem("campusmate-study-history");
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
});
useEffect(() => {
  localStorage.setItem(
    "campusmate-study-history",
    JSON.stringify(studyHistory)
  );
}, [studyHistory]);
useEffect(() => {
  localStorage.setItem(
    "campusmate-ai-chat",
    JSON.stringify(aiMessages)
  );
}, [aiMessages]);
useEffect(() => {
  fetch("http://localhost:5000/api/health").then((response) => {
    if(!response.ok) {
      throw new Error("Connection failed");
    }
    return response.json();
  })
  .then((data) => {
    setBackendStatus(data.message);
  })
  .catch(() => {
    setBackendStatus("Backend connection failed");
  })
}, []);
useEffect(() => {
  localStorage.setItem("campusmate-daily-target",dailyStudyTarget);
}, [dailyStudyTarget]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2000);

    return() => clearTimeout(timer);
  }, []);
  const [assignmentName, setAssignmentName] = useState("");
   const [assignmentDate, setAssignmentDate] = useState("");
  const [eventName, setEventName] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [events, setEvents] = useState(() => {
    const saved = localStorage.getItem("campusmate-events");
    return saved ? JSON.parse(saved) : [];
  });
  const [classes, setClasses] = useState(() => {
  const saved = localStorage.getItem("campusmate-classes");
  return saved ? JSON.parse(saved) : [];
});

useEffect(() => {
  localStorage.setItem("campusmate-classes", JSON.stringify(classes));
}, [classes]);
const [attendance, setAttendance] = useState(() => {
  const saved = localStorage.getItem("campusmate-attendance");
  return saved ? JSON.parse(saved) : [];
});
useEffect(() => {
  localStorage.setItem(
    "campusmate-weekly-study",
    JSON.stringify(weeklyStudyHours)
  );
}, [weeklyStudyHours]);
useEffect(() => {
  const today = new Date();
  const dateKey = today.toISOString().split("T")[0];

  const todayName = [
    "Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"
  ][today.getDay()];

  const todayHours =
    weeklyStudyHours.find(item => item.day === todayName)?.hours || 0;

  setStudyHistory(previous => ({
    ...previous,
    [dateKey]: {
      hours: Number(todayHours),
      target: dailyStudyTarget,
      completed: Number(todayHours) >= dailyStudyTarget
    }
  }));
}, [weeklyStudyHours, dailyStudyTarget]);
useEffect(() => {
  localStorage.setItem("campusmate-attendance", JSON.stringify(attendance));
}, [attendance]);
useEffect(() => {
  localStorage.setItem("campusmate-events", JSON.stringify(events));}, [events]);
  const[newSubject, setNewSubject]=useState("");
  const[newTime, setNewTime]=useState("");
  const addClass =() => {
    if (!newSubject.trim() || !newTime.trim()) {
      alert("Please enter subject and time");
      return;
    }

    setClasses([...classes,
      {
        id: Date.now(),
        subject: newSubject,
        time: newTime}
      ]);
      }
      const [assignments, setAssignments] = useState(() => {
  const saved = localStorage.getItem("campusmate-assignments");
  return saved ? JSON.parse(saved) : [];
});

const [newAssignment, setNewAssignment] = useState("");
const [dueDate, setDueDate] = useState("");

useEffect(() => {
  localStorage.setItem("campusmate-assignments", JSON.stringify(assignments));
}, [assignments]);
    
  const [notes, setNotes] = useState(() => {
  const saved = localStorage.getItem("campusmate-notes");
  return saved ? JSON.parse(saved) : [];
});

const [noteTitle, setNoteTitle] = useState("");
const [noteSubject, setNoteSubject] = useState("");
const [noteContent, setNoteContent] = useState("");

useEffect(() => {
  localStorage.setItem("campusmate-notes", JSON.stringify(notes));
}, [notes]);
const [exams, setExams] = useState(() => {
  const saved = localStorage.getItem("campusmate-exams");
  return saved ? JSON.parse(saved) : [];
});

const [examName, setExamName] = useState("");
const [examSubject, setExamSubject] = useState("");
const [examDate, setExamDate] = useState("");

useEffect(() => {
  localStorage.setItem("campusmate-exams", JSON.stringify(exams));
}, [exams]);
useEffect(() => {
  localStorage.setItem("campusmate-course", course);
}, [course]);

useEffect(() => {
  localStorage.setItem("campusmate-year", academicYear);
}, [academicYear]);
const [studentName, setStudentName] = useState(() => {
  return localStorage.getItem("campusmate-name") || "";
});

const [studentEmail, setStudentEmail] = useState(() => {
  return localStorage.getItem("campusmate-email") || "";
});

const [collegeName, setCollegeName] = useState(() => {
  return localStorage.getItem("campusmate-college") || "";
});

const sortedExams = [...exams].sort(
  (a, b) => new Date(a.date) - new Date(b.date)
);
const sortedAssignments = [...assignments].sort (
  (a , b) => new Date(a.date) - new Date(b.date)
);

const completedAssignments = assignments.filter((assignment) =>
assignment.completed).length;
const pendingAssignments = assignments.filter((assignment) => !
assignment.completed).length;
const completionPercentage = assignments.length === 0 ? 0:
Math.round((completedAssignments / assignments.length) *100);
// Study Planner States
const [plannerSubjects, setPlannerSubjects] = useState(() => {
  try {
    return JSON.parse(
      localStorage.getItem("campusmate-planner-subjects")
    ) || [];
  } catch {
    return [];
  }
});

const [plannerHours, setPlannerHours] = useState(
  () => localStorage.getItem("campusmate-planner-hours") || "3"
);
const today = new Date();
today.setHours(0, 0, 0, 0);

const upcomingExams = exams.filter((exam) => {
  if (!exam.date) return false;

  const examDay = new Date( '${exam.date}T00:00:00');
  return examDay >= today;
})
.sort((a, b) =>
a.date.localeCompare(b.date));
// Save Study Planner Data
useEffect(() => {
  localStorage.setItem(
    "campusmate-planner-subjects",
    JSON.stringify(plannerSubjects)
  );
}, [plannerSubjects]);

useEffect(() => {
  localStorage.setItem(
    "campusmate-planner-hours",
    plannerHours
  );
}, [plannerHours]);

const [plannerSessionTimes, setPlannerSessionTimes] = useState(() => {
  try {
    return JSON.parse(
      localStorage.getItem("campusmate-session-times")
    ) || {
      morning: { start: "06:00", end: "10:00" },
      afternoon: { start: "12:00", end: "16:00" },
      evening: { start: "18:00", end: "22:00" }
    };
  } catch {
    return {
      morning: { start: "06:00", end: "10:00" },
      afternoon: { start: "12:00", end: "16:00" },
      evening: { start: "18:00", end: "22:00" }
    };
  }
});

useEffect(() => {
  localStorage.setItem(
    "campusmate-session-times",
    JSON.stringify(plannerSessionTimes)
  );
}, [plannerSessionTimes]);
const [completedSessions, setCompletedSessions] = useState(() => {
  try {
    const saved = JSON.parse(
      localStorage.getItem("campusmate-completed-sessions")
    );

    const today = new Date().toLocaleDateString("en-CA");

    return saved?.date === today
      ? saved.sessions
      : [];
  } catch {
    return [];
  }
});

useEffect(() => {
  const today = new Date().toLocaleDateString("en-CA");

  localStorage.setItem(
    "campusmate-completed-sessions",
    JSON.stringify({
      date: today,
      sessions: completedSessions
    })
  );
}, [completedSessions]);
const [weeklySessionHistory, setWeeklySessionHistory] = useState(() => {
  try {
    return JSON.parse(
      localStorage.getItem("campusmate-weekly-session-history")
    ) || {};
  } catch {
    return {};
  }
});

// Save daily sessions in weekly history
useEffect(() => {
  const today = new Date().toLocaleDateString("en-CA");

  setWeeklySessionHistory((prev) => ({
    ...prev,
    [today]: completedSessions
  }));
}, [completedSessions]);

// Save weekly history
useEffect(() => {
  localStorage.setItem(
    "campusmate-weekly-session-history",
    JSON.stringify(weeklySessionHistory)
  );
}, [weeklySessionHistory]);
if (showSplash) {
  return (
    <div className="splash-screen">
      <img src={campusLogo}
      alt="CampusMate Logo" />
      <h1>CampusMate</h1>
      <p>Study .Plan .Acheive</p>
      <div className="splash-loader"></div>
    </div>
  )
}
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo-container">
  <img src={campusLogo} alt="CampusMate Logo" />
  <div>
    <h2>CampusMate</h2>
    <p>Study • Plan • Achieve</p>
  </div>
</div>
        <p className="menu-title">MENU</p>
       <nav>
  <button className={activePage === "Dashboard" ? "active" : ""}
  onClick={() => setActivePage("Dashboard")}>🏠 Dashboard</button>
  <button className={activePage === "Timetable" ? "active" : ""}
  onClick={() => setActivePage("Timetable")}>🗓️ Timetable</button>
  <button className={activePage === "Attendance" ? "active" : ""}
  onClick={() => setActivePage("Attendance")}>📊 Attendance</button>
 <button className={activePage === "Assignments" ? "active" : ""}
  onClick={() => setActivePage("Assignments")}>📝 Assignments</button>
 <button className={activePage === "Notes" ? "active" : ""}
  onClick={() => setActivePage("Notes")}>📚 Notes</button>
 <button className={activePage === "Exams" ? "active" : ""}
  onClick={() => setActivePage("Exams")}>📅 Exams</button>
 <button className={activePage === "Settings" ? "active" : ""}
  onClick={() => setActivePage("Settings")}>⚙️ Settings</button>
  <button className={activePage === "Notifications" ? "active" : ""}
  onClick={() => setActivePage("Notifications")}>🔔 Notifications</button>
  <button
  className={activePage === "AI Assistant" ? "active" : ""}
  onClick={() => setActivePage("AI Assistant")}
>
  🤖 AI Assistant
</button>
 <button className={activePage === "Calendar" ? "active" : ""}
  onClick={() => setActivePage("Calendar")}>📅Calendar</button>
  <button className={activePage === "Study Planner" ? "active" : ""}
  onClick={() => setActivePage("Study Planner")}>📚Study Planner</button>
</nav>
      </aside>

      <main className="main">
        <header>
          <div>
            <h1>{activePage}</h1>
            
            
           <p>
              {activePage === "Dashboard" && "Your student life at a glance."}
              {activePage === "Timetable" && "Organize your daily class schedule."}
              {activePage === "Attendance" && "Track your daily attendance."}
              {activePage === "Assignments" && "Manage your academic tasks and deadlines."}
              {activePage === "Notes" && "Save and organize your study notes."}
              {activePage === "Exams" && "Stay prepared for your upcoming exams."}
              {activePage === "Settings" && "Manage your student profile."}
              {activePage === "Notifications" && "Stay updated with important reminders."}
              {activePage === "Calendar" && "Plan your academic activities."}
            </p>
          </div>
          <div className="profile">👤 Student</div>
        </header>

        {activePage === "Dashboard" && (
          <>
       <section className="welcome">
  <div className="welcome-content">
    <div>
      <span className="welcome-eyebrow">
        YOUR STUDENT SPACE
      </span>

      <h2>Welcome back, {studentName || "Student"}!</h2>

      <p>Stay organized. Study smart. Achieve more.</p>

      {collegeName && (
        <p className="welcome-college">
          🎓 {collegeName}
        </p>
      )}
    </div>

    <div className="welcome-avatar">
      {(studentName.trim().charAt(0) || "S").toUpperCase()}
    </div>
  </div>
</section>
<section className="student-profile-card">
  <div className="profile-card-top">
    <div className="profile-card-avatar">
      {(studentName.trim().charAt(0) || "S").toUpperCase()}
    </div>

    <div className="profile-card-info">
      <span className="profile-label">STUDENT PROFILE</span>
      <h3>{studentName || "Student Name"}</h3>
      <p>{collegeName || "College Name"}</p>
    </div>

    <span className="profile-status">ACTIVE</span>
  </div>

  <div className="profile-card-details">
    <div>
      <span>COURSE</span>
      <h4>{course || "Add Your Course"}</h4>
    </div>

    <div>
      <span>ACADEMIC YEAR</span>
      <h4>{academicYear || "Add Academic Year"}</h4>
    </div>
  </div>
</section>
        <section className="cards">
          <div className="card">
            <h3>📚 Total Subjects</h3>
            <h2>{new Set(classes.map((item) => item.subject)).size}</h2>
          </div>
          <div className="card">
            <h3>📊 Attendance</h3>
          <h2>{attendance.length === 0 ? 0 : Math.round((attendance.filter((item) => item === 
          "Present").length / attendance.length) * 100)}%</h2>
          <div style={{
            marginTop: "10px",
            width: "100%",
            height: "10px",
            backgroundColor: "#34445E",
            borderRadius: "10px",
            overflow: "hidden"
          }}>
            <div style={{
            width: `${
  attendance.length === 0
    ? 0
    : Math.round(
        (attendance.filter((item) => item === "Present").length /
          attendance.length) * 100
      )
}%`,
height: "100%",
backgroundColor: "var(--gold)",
            borderRadius: "10px"
  }}
/>        </div>
          <p style={{ fontSize: "14px", color: "#333" ,display: "black", marginTop: "10px"}}>
            {attendance.filter((item) => item === "Present").length}
            Present out of {attendance.length} Classes 
          </p>
            
          </div>
      
          <div className="card deadlines-card">
            <h3>⏰ Upcoming Deadlines</h3>
            <h2>
              {sortedAssignments.filter((assignment) =>
              new Date(assignment.date) >=new Date(new Date().toDateString())).length}
            </h2>
          </div>
          <div className="card progress-card">
            <h3>📝 Assignment Progress</h3>

            <h2>{completionPercentage}%</h2>

            <p>✅ Completed:
              {completedAssignments}
            </p>
            <p>📝Pending:
              {pendingAssignments}
            </p>

            <div style={{
              width: "100%",
              height: "10px",
              backgroundColor: "#eee",
              borderRadius: "10px",
              overflow: "hidden"
            }}>

            <div style={{
              width: '${completionPercentage}%',
              height: "100%",
              backgroundColor: "var(--gold)",
              borderRadius: "10px"
            }}>
              </div>
              </div>
          </div>
          <div className="card exams-card">
            <h3>📝 Assignments</h3>
            <h2>{assignments.length}</h2>
          </div>
          <div className="card assignment-card">
            <h3>📖 Upcoming Exams</h3>
            {exams.length > 0 ? (
              sortedExams.map((exam) => (
                <div key={exam.id}>
                  <p>{exam.name}</p>
                  <p>{exam.subject} - {exam.date}</p>
                  </div>
              ))
            ):(
              <p>No upcoming exams</p>
            )}
            <h2>{exams.length}</h2>
          </div>
        </section>
        <section className="quick-access-section">
  <div className="quick-access-heading">
    <div>
      <h2>Quick Access</h2>
      <p>Everything you need, just one click away.</p>
    </div>
    <span>Explore</span>
  </div>

  <div className="quick-access-grid">

    <button className="quick-access-card"
      onClick={() => setActivePage("Timetable")}>
      <span className="quick-icon">📅</span>
      <h3>Timetable</h3>
      <p>Manage your classes</p>
      <span className="quick-arrow">→</span>
    </button>

    <button className="quick-access-card"
      onClick={() => setActivePage("Attendance")}>
      <span className="quick-icon">📊</span>
      <h3>Attendance</h3>
      <p>Track your attendance</p>
      <span className="quick-arrow">→</span>
    </button>

    <button className="quick-access-card"
      onClick={() => setActivePage("Assignments")}>
      <span className="quick-icon">📝</span>
      <h3>Assignments</h3>
      <p>Manage your tasks</p>
      <span className="quick-arrow">→</span>
    </button>

    <button className="quick-access-card"
      onClick={() => setActivePage("Notes")}>
      <span className="quick-icon">📚</span>
      <h3>My Notes</h3>
      <p>Your study materials</p>
      <span className="quick-arrow">→</span>
    </button>

    <button className="quick-access-card"
      onClick={() => setActivePage("Exams")}>
      <span className="quick-icon">🎓</span>
      <h3>Exams</h3>
      <p>Prepare for exams</p>
      <span className="quick-arrow">→</span>
    </button>

    <button className="quick-access-card"
      onClick={() => setActivePage("Calendar")}>
      <span className="quick-icon">🗓️</span>
      <h3>Calendar</h3>
      <p>Plan your activities</p>
      <span className="quick-arrow">→</span>
    </button>

  </div>
</section>
<section className="weekly-study-section">
  <div className="weekly-study-heading">
    <div>
      <h2>📊 Weekly Study Activity</h2>
      <p>Track your daily study hours</p>
    </div>
    <span>{weeklyStudyHours.reduce(
      (total, item) => total + Number(item.hours || 0),0)}
      h TOTAL THIS WEEK</span>
  </div>

<div className="study-summary-grid">

  <div className="study-summary-card">
    <span>📚 Total Study Hours</span>
    <h3>
      {weeklyStudyHours.reduce(
        (total, item) => total + Number(item.hours || 0), 0
      )}h
    </h3>
  </div>

  <div className="study-summary-card">
    <span>⏱️ Daily Average</span>
    <h3>
      {(weeklyStudyHours.reduce(
        (total, item) => total + Number(item.hours || 0), 0
      ) / 7).toFixed(1)}h
    </h3>
  </div>

  <div className="study-summary-card">
    <span>🏆 Most Productive Day</span>
    <h3>
      {weeklyStudyHours.length > 0 &&
      Math.max(...weeklyStudyHours.map(item => Number(item.hours || 0))) > 0
        ? weeklyStudyHours.reduce((best, item) =>
            Number(item.hours || 0) > Number(best.hours || 0)
              ? item
              : best
          ).day
        : "—"}
    </h3>
  </div>
<div className="study-summary-card">
  <span>🔥 Longest Study Streak</span>
  <h3>
    {weeklyStudyHours.reduce(
      (result, item) => {
        const current =
          Number(item.hours || 0) > 0
            ? result.current + 1
            : 0;

        return {
          current,
          best: Math.max(result.best, current)
        };
      },
      { current: 0, best: 0 }
    ).best} Days
  </h3>
</div>
</div>

<div className="daily-goal-card">
  <div className="daily-goal-heading">
    <div>
      <h3>🎯 Daily Study Goal</h3>
      <p>Track your daily study target</p>
    </div>

    <div>
      <label>Daily Target (Hours)</label>
      <input
        type="number"
        min="0.5"
        max="24"
        step="0.5"
        value={dailyStudyTarget}
        onChange={(e) =>
          setDailyStudyTarget(
            Math.max(0.5, Math.min(24, Number(e.target.value) || 0.5))
          )
        }
      />
    </div>
  </div>

  <div className="daily-goal-progress">
    <div className="daily-goal-progress-info">
      <span>Today's Progress</span>
      <strong>
        {weeklyStudyHours.find(
          item =>
            item.day === ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date().getDay()]
        )?.hours || 0}h / {dailyStudyTarget}h
      </strong>
    </div>

    <div className="daily-goal-bar">
      <div
        className="daily-goal-fill"
        style={{
          width: `${Math.min(
            ((weeklyStudyHours.find(
              item =>
                item.day === ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date().getDay()]
            )?.hours || 0) / dailyStudyTarget) * 100,
            100
          )}%`
        }}
      ></div>
    </div>
  </div>
</div>
{(weeklyStudyHours.find(
  item =>
    item.day === ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date().getDay()]
)?.hours || 0) >= dailyStudyTarget && (
  <div className="goal-completed-message">
    🎉 Daily Goal Completed! Great Work!
  </div>
)}
  <div className="study-chart">
    {(Array.isArray(weeklyStudyHours) ? weeklyStudyHours : []).map((item, index) => (
      <div className="study-day" key={item.day}>
        <span className="study-hours">
          {item.hours}h
        </span>

        <div className="study-bar-bg">
          <div
            className="study-bar"
            style={{
              height: `${Math.min((item.hours / 8) * 100, 100)}%`
            }}
          ></div>
        </div>

        <span className="study-day-label">
          {item.day}
        </span>

        <input
          type="number"
          min="0"
          max="24"
          step="0.5"
          value={item.hours}
          onChange={(e) => {
            const updated = [...weeklyStudyHours];
            updated[index].hours = Math.max(
              0,
              Math.min(24, Number(e.target.value))
            );
            setWeeklyStudyHours(updated);
          }}
        />
      </div>
    ))}
  </div>
</section>
<section className="study-history-section">
  <div className="study-history-heading">
    <div>
      <h2>📅 Study Goals History</h2>
      <p>Your daily study performance records</p>
    </div>
    <span>HISTORY</span>
  </div>

  <div className="study-history-stats">
    <div className="history-stat-card">
      <span>✅ Completed Goals</span>
      <h3>
        {Object.values(studyHistory).filter(
          item => item.completed
        ).length}
      </h3>
    </div>

    <div className="history-stat-card">
      <span>❌ Missed Goals</span>
      <h3>
        {Object.values(studyHistory).filter(
          item => !item.completed
        ).length}
      </h3>
    </div>

    <div className="history-stat-card">
      <span>📚 Total Study Hours</span>
      <h3>
        {Object.values(studyHistory).reduce(
          (total, item) => total + Number(item.hours || 0),
          0
        ).toFixed(1)}h
      </h3>
    </div>
  </div>

  <div className="study-history-list">
    {Object.entries(studyHistory)
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([date, item]) => (
        <div className="study-history-item" key={date}>
          <div>
            <strong>{date}</strong>
            <p>{item.hours}h studied / {item.target}h target</p>
          </div>

          <span className={item.completed ? "history-completed" : "history-missed"}>
            {item.completed ? "Completed" : "Missed"}
          </span>
        </div>
      ))}
  </div>
</section>
        <section className="bottom">
          <div className="card">
            <h2>🕐Today's Schedule</h2>
            <p>09:00 AM - Mathematics</p>
            <p>11:00 AM - Computer Science</p>
            <p>02:00 PM - English</p>
          </div>
          <div className="card tasks-card">
            <h2>📌My Tasks</h2>
            <p>☐ Complete assignments</p>
            <p>☐ Study for exams</p>
            <p>☐ Revise notes</p>
          </div>
        </section></>)}
   {activePage === "Timetable" && (
  <section className="timetable-section">
    <div className="timetable-heading">
      <div>
        <h2>📚 My Timetable</h2>
        <p>Organize your classes and manage your daily schedule.</p>
      </div>
      <span className="timetable-count">
        {classes.length} Classes
      </span>
    </div>

    <div className="timetable-form-card">
      <h3>✨ Add New Class</h3>

      <form
        className="timetable-form"
        onSubmit={(e) => {
          e.preventDefault();

          if (!newSubject.trim() || !newTime) return;

          setClasses([
            ...classes,
            {
              id: Date.now(),
              subject: newSubject.trim(),
              time: newTime
            }
          ]);

          setNewSubject("");
          setNewTime("");
        }}
      >
        <div className="timetable-inputs">
          <input
            type="text"
            placeholder="Enter Subject Name"
            value={newSubject}
            onChange={(e) => setNewSubject(e.target.value)}
            required
          />

          <input
            type="time"
            value={newTime}
            onChange={(e) => setNewTime(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="add-class-btn">
          + Add Class
        </button>
      </form>
    </div>

    <div className="timetable-list-card">
      <h3>📖 My Classes</h3>

      {classes.length > 0 ? (
        <div className="timetable-list">
          {classes.map((item) => (
            <div className="timetable-item" key={item.id}>
              <div className="class-icon">📘</div>

              <div className="class-details">
                <h4>{item.subject}</h4>
                <p>🕒 {item.time}</p>
              </div>

              <span className="class-status">Scheduled</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="timetable-empty">
          <span>📅</span>
          <h4>No Classes Added Yet</h4>
          <p>Add your first class to create your timetable.</p>
        </div>
      )}
    </div>
  </section>
)}
{activePage === "Attendance" && (
  <section className="attendance-section">

    <div className="attendance-heading">
      <div>
        <h2>📊 Attendance Management</h2>
        <p>Track and manage your daily attendance.</p>
      </div>
      <span className="attendance-badge">Student</span>
    </div>

    <div className="attendance-stats">

      <div className="attendance-stat-card">
        <span>📚</span>
        <h3>Total Classes</h3>
        <h2>{attendance.length}</h2>
      </div>

      <div className="attendance-stat-card">
        <span>✅</span>
        <h3>Present</h3>
        <h2>
          {attendance.filter((item) => item === "Present").length}
        </h2>
      </div>

      <div className="attendance-stat-card">
        <span>❌</span>
        <h3>Absent</h3>
        <h2>
          {attendance.filter((item) => item === "Absent").length}
        </h2>
      </div>

    </div>

    <div className="attendance-main-card">

      <h3>🎯 Attendance Percentage</h3>

      <h2 className="attendance-percentage">
        {attendance.length === 0
          ? 0
          : Math.round(
              (attendance.filter((item) => item === "Present").length /
                attendance.length) * 100
            )}%
      </h2>

      <div className="attendance-progress">
        <div
          className="attendance-progress-fill"
          style={{
            width: `${
              attendance.length === 0
                ? 0
                : Math.round(
                    (attendance.filter((item) => item === "Present").length /
                      attendance.length) * 100
                  )
            }%`
          }}
        ></div>
      </div>

      <p>Keep attending classes regularly!</p>

    </div>

    <div className="attendance-main-card">

      <h3>📝 Mark Your Attendance</h3>
      <p>Select your attendance status.</p>

      <div className="attendance-actions">
        <button
          className="present-btn"
          onClick={() => setAttendance([...attendance, "Present"])}
        >
          ✓ Present
        </button>

        <button
          className="absent-btn"
          onClick={() => setAttendance([...attendance, "Absent"])}
        >
          ✕ Absent
        </button>
      </div>

    </div>

    <div className="attendance-main-card">

      <h3>📅 Attendance History</h3>

      {attendance.length > 0 ? (
        <div className="attendance-history">

          {attendance.map((item, index) => (
            <div className="attendance-history-item" key={index}>
              <span>Class {index + 1}</span>

              <span className={
                item === "Present" ? "status-present" : "status-absent"
              }>
                {item === "Present" ? "✓ Present" : "✕ Absent"}
              </span>
            </div>
          ))}

        </div>
      ) : (
        <div className="attendance-empty">
          <span>📚</span>
          <h4>No Attendance Records Yet</h4>
          <p>Your attendance history will appear here.</p>
        </div>
      )}

    </div>

  </section>
)}
{activePage === "Assignments" && (
  <section className="assignments-section">

    <div className="assignments-heading">
      <div>
        <h2>📝 My Assignments</h2>
        <p>Organize your tasks and track your academic progress.</p>
      </div>
      <span className="assignments-count">
        {assignments.length} Assignments
      </span>
    </div>

    <div className="assignment-stats">
      <div className="assignment-stat-card">
        <span>📚</span>
        <h3>Total</h3>
        <h2>{assignments.length}</h2>
      </div>

      <div className="assignment-stat-card">
        <span>⏳</span>
        <h3>Pending</h3>
        <h2>{assignments.filter((a) => !a.completed).length}</h2>
      </div>

      <div className="assignment-stat-card">
        <span>✅</span>
        <h3>Completed</h3>
        <h2>{assignments.filter((a) => a.completed).length}</h2>
      </div>
    </div>

    <div className="assignment-form-card">
      <h3>✨ Add New Assignment</h3>

      <form
        className="assignment-form"
        onSubmit={(e) => {
          e.preventDefault();

          if (!assignmentName.trim() || !assignmentSubject.trim() || !assignmentDate) return;

          setAssignments([
            ...assignments,
            {
              id: Date.now(),
              name: assignmentName.trim(),
              subject: assignmentSubject.trim(),
              date: assignmentDate,
              completed: false
            }
          ]);

          setAssignmentName("");
          setAssignmentSubject("");
          setAssignmentDate("");
        }}
      >
        <input
          type="text"
          placeholder="Assignment Name"
          value={assignmentName}
          onChange={(e) => setAssignmentName(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Subject Name"
          value={assignmentSubject}
          onChange={(e) => setAssignmentSubject(e.target.value)}
          required
        />

        <input
          type="date"
          value={assignmentDate}
          onChange={(e) => setAssignmentDate(e.target.value)}
          required
        />

        <button type="submit" className="add-assignment-btn">
          + Add Assignment
        </button>
      </form>
    </div>

    <div className="assignment-list-card">
      <h3>⏳ Pending Assignments</h3>

      {assignments.filter((a) => !a.completed).length > 0 ? (
        assignments.filter((a) => !a.completed).map((assignment) => (
          <div className="assignment-item" key={assignment.id}>
            <div className="assignment-details">
              <h4>{assignment.name}</h4>
              <p>📚 {assignment.subject}</p>
              <p>📅 Due Date: {assignment.date}</p>
              <span className="pending-label">Pending</span>
            </div>

            <div className="assignment-actions">
              <button
                className="complete-btn"
                onClick={() =>
                  setAssignments(assignments.map((a) =>
                    a.id === assignment.id
                      ? { ...a, completed: true }
                      : a
                  ))
                }
              >
                ✓ Complete
              </button>

              <button
                className="delete-assignment-btn"
                onClick={() =>
                  setAssignments(assignments.filter((a) =>
                    a.id !== assignment.id
                  ))
                }
              >
                🗑 Delete
              </button>
            </div>
          </div>
        ))
      ) : (
        <div className="assignment-empty">
          <span>🎉</span>
          <h4>No Pending Assignments</h4>
          <p>All your assignments are completed!</p>
        </div>
      )}
    </div>

    <div className="assignment-list-card">
      <h3>✅ Completed Assignments</h3>

      {assignments.filter((a) => a.completed).length > 0 ? (
        assignments.filter((a) => a.completed).map((assignment) => (
          <div className="assignment-item completed-item" key={assignment.id}>
            <div className="assignment-details">
              <h4>{assignment.name}</h4>
              <p>📚 {assignment.subject}</p>
              <p>📅 Due Date: {assignment.date}</p>
              <span className="completed-label">Completed</span>
            </div>

            <div className="assignment-actions">
              <button
                className="undo-btn"
                onClick={() =>
                  setAssignments(assignments.map((a) =>
                    a.id === assignment.id
                      ? { ...a, completed: false }
                      : a
                  ))
                }
              >
                ↩ Undo
              </button>

              <button
                className="delete-assignment-btn"
                onClick={() =>
                  setAssignments(assignments.filter((a) =>
                    a.id !== assignment.id
                  ))
                }
              >
                🗑 Delete
              </button>
            </div>
          </div>
        ))
      ) : (
        <div className="assignment-empty">
          <span>📋</span>
          <h4>No Completed Assignments</h4>
          <p>Your completed work will appear here.</p>
        </div>
      )}
    </div>

  </section>
)}
{activePage === "Notes" && (
  <section className="notes-section">
    <div className="notes-heading">
      <div>
        <h2>📒 My Notes</h2>
        <p>Save and organize your study notes.</p>
      </div>
      <span className="notes-count">{notes.length} Notes</span>
    </div>

    <div className="notes-form-card">
      <h3>✨ Create New Note</h3>
      <form onSubmit={(e) => {
        e.preventDefault();
        if (!noteTitle.trim() || !noteSubject.trim() || !noteContent.trim()) return;

        setNotes([...notes, {
          id: Date.now(),
          title: noteTitle.trim(),
          subject: noteSubject.trim(),
          content: noteContent.trim()
        }]);

        setNoteTitle("");
        setNoteSubject("");
        setNoteContent("");
      }}>
        <input
          type="text"
          placeholder="Note Title"
          value={noteTitle}
          onChange={(e) => setNoteTitle(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Subject"
          value={noteSubject}
          onChange={(e) => setNoteSubject(e.target.value)}
          required
        />
        <textarea
          placeholder="Write your notes here..."
          value={noteContent}
          onChange={(e) => setNoteContent(e.target.value)}
          required
        />
        <button type="submit">+ Save Note</button>
      </form>
    </div>

    <div className="notes-list-card">
      <h3>📚 Saved Notes</h3>
      {notes.length > 0 ? (
        <div className="notes-grid">
          {notes.map((note) => (
            <div className="note-item" key={note.id}>
              <h4>{note.title}</h4>
              <span>{note.subject}</span>
              <p>{note.content}</p>
              <button onClick={() =>
                setNotes(notes.filter((n) => n.id !== note.id))
              }>
                🗑 Delete
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="notes-empty">
          <span>📒</span>
          <h4>No Notes Yet</h4>
          <p>Create your first study note.</p>
        </div>
      )}
    </div>
  </section>
)}
{activePage === "Exams" && (
  <section className="exams-section">
    <div className="exams-heading">
      <div>
        <h2>🎓 Exam Management</h2>
        <p>Plan your exams and stay prepared.</p>
      </div>
      <span>{exams.length} Exams</span>
    </div>

    <div className="exam-form-card">
      <h3>✨ Add New Exam</h3>
      <form onSubmit={(e) => {
        e.preventDefault();
        if (!examName.trim() || !examSubject.trim() || !examDate) return;

        setExams([...exams, {
          id: Date.now(),
          name: examName.trim(),
          subject: examSubject.trim(),
          date: examDate
        }]);

        setExamName("");
        setExamSubject("");
        setExamDate("");
      }}>
        <input
          type="text"
          placeholder="Exam Name"
          value={examName}
          onChange={(e) => setExamName(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Subject"
          value={examSubject}
          onChange={(e) => setExamSubject(e.target.value)}
          required
        />
        <input
          type="date"
          value={examDate}
          onChange={(e) => setExamDate(e.target.value)}
          required
        />
        <button type="submit">+ Add Exam</button>
      </form>
    </div>

    <div className="exam-list-card">
      <h3>📅 Upcoming Exams</h3>
      {exams.length > 0 ? (
        exams.map((exam) => (
          <div className="exam-item" key={exam.id}>
            <div>
              <h4>🎓 {exam.name}</h4>
              <p>Subject: {exam.subject}</p>
              <p>📅 Date: {exam.date}</p>
            </div>
            <button onClick={() =>
              setExams(exams.filter((e) => e.id !== exam.id))
            }>
              🗑 Delete
            </button>
          </div>
        ))
      ) : (
        <div className="exam-empty">
          <span>🎓</span>
          <h4>No Exams Added</h4>
          <p>Your exam schedule will appear here.</p>
        </div>
      )}
    </div>
  </section>
)}
{activePage === "Settings" && (
  <section className="settings-section">

    <div className="settings-heading">
      <h2>⚙️ Settings</h2>
      <p>Manage your CampusMate profile and account details.</p>
    </div>

    <div className="settings-card">

      <div className="settings-profile-icon">👤</div>

      <h3>Student Profile</h3>
      <p>Keep your personal and college information updated.</p>

      <form
        onSubmit={(e) => {
          e.preventDefault();

          localStorage.setItem("campusmate-name", studentName);
          localStorage.setItem("campusmate-email", studentEmail);
          localStorage.setItem("campusmate-college", collegeName);
          localStorage.setItem("campusmate-course", course);
          localStorage.setItem("campusmate-year", academicYear);

          alert("Profile saved successfully!");
        }}
      >

        <div className="settings-form-grid">

          <div className="settings-field">
            <label>Full Name</label>
            <input
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="Enter your full name"
              required
            />
          </div>

          <div className="settings-field">
            <label>Email Address</label>
            <input
              type="email"
              value={studentEmail}
              onChange={(e) => setStudentEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="settings-field">
            <label>College Name</label>
            <input
              type="text"
              value={collegeName}
              onChange={(e) => setCollegeName(e.target.value)}
              placeholder="Enter your college name"
              required
            />
          </div>

          <div className="settings-field">
            <label>Course</label>
            <input
              type="text"
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              placeholder="Enter your course"
              required
            />
          </div>

          <div className="settings-field">
            <label>Academic Year</label>
            <input
              type="text"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              placeholder="Example: Second Year"
              required
            />
          </div>

        </div>

        <button type="submit" className="settings-save-btn">
          💾 Save Profile
        </button>

      </form>
    </div>
    <div className="settings-card data-management-card">
  <div className="settings-profile-icon">💾</div>

  <h3>Data Management</h3>
  <p>Backup, restore or reset your CampusMate data.</p>

  <div className="data-management-actions">
    <button
      type="button"
      onClick={exportCampusMateData}
    >
      📥 Export Backup
    </button>

    <label className="import-backup-btn">
      📤 Import Backup
      <input
        type="file"
        accept=".json,application/json"
        onChange={importCampusMateData}
        hidden
      />
    </label>

    <button
      type="button"
      className="reset-data-btn"
      onClick={resetCampusMateData}
    >
      🗑 Reset App Data
    </button>
  </div>

  <p className="data-backup-note">
    Keep your backup file safe. Importing a backup replaces
    the saved data in the included sections.
  </p>
</div>
  </section>
)}
{activePage === "Notifications" && (
  <section className="notifications-section">
    <div className="notifications-heading">
      <div>
        <h2>🔔 Notifications</h2>
        <p>Stay updated with your academic activities.</p>
      </div>
      <span>CampusMate Alerts</span>
    </div>

    <div className="notification-stats">
      <div className="notification-stat-card">
        <h3>📝 Assignments</h3>
        <h2>{assignments.filter((a) => !a.completed).length}</h2>
        <p>Pending Tasks</p>
      </div>

      <div className="notification-stat-card">
        <h3>🎓 Exams</h3>
        <h2>{exams.length}</h2>
        <p>Scheduled Exams</p>
      </div>

      <div className="notification-stat-card">
        <h3>📅 Events</h3>
        <h2>{events.length}</h2>
        <p>Upcoming Events</p>
      </div>
    </div>

    <div className="notification-list-card">
      <h3>📝 Assignment Alerts</h3>
      {assignments.filter((a) => !a.completed).length > 0 ? (
        assignments
          .filter((a) => !a.completed)
          .map((assignment) => (
            <div className="notification-item" key={assignment.id}>
              <span>📝</span>
              <div>
                <h4>{assignment.name}</h4>
                <p>{assignment.subject}</p>
                <p>Due Date: {assignment.date}</p>
                <span className="notification-pending">Pending</span>
              </div>
            </div>
          ))
      ) : (
        <p className="notification-empty">No pending assignments.</p>
      )}
    </div>

    <div className="notification-list-card">
      <h3>🎓 Exam Alerts</h3>
      {exams.length > 0 ? (
        exams.map((exam) => (
          <div className="notification-item" key={exam.id}>
            <span>🎓</span>
            <div>
              <h4>{exam.name}</h4>
              <p>{exam.subject}</p>
              <p>Exam Date: {exam.date}</p>
            </div>
          </div>
        ))
      ) : (
        <p className="notification-empty">No upcoming exams.</p>
      )}
    </div>

    <div className="notification-list-card">
      <h3>📅 Event Alerts</h3>
      {events.length > 0 ? (
        events.map((event) => (
          <div className="notification-item" key={event.id}>
            <span>📅</span>
            <div>
              <h4>{event.name}</h4>
              <p>Event Date: {event.date}</p>
            </div>
          </div>
        ))
      ) : (
        <p className="notification-empty">No upcoming events.</p>
      )}
    </div>
  </section>
)}
{activePage === "AI Assistant" && (
  <section className="ai-assistant-page">
    <div className="ai-header">
      <div className="ai-icon">🤖</div>
      <div>
        <h2>CampusMate AI Assistant</h2>
        <p>Your personal AI-powered study companion</p>
        <p>Backend Status: {backendStatus}</p>
      </div>
    </div>

    <div className="ai-chat-box">

      {/* Chat Toolbar */}
      <div className="ai-chat-toolbar">
        <span>💬 Study Chat</span>

        <div>
          <button
            type="button"
            disabled={isAiLoading}
            onClick={() => {
              setAiMessages([]);
              setAiMessage("");
            }}
          >
            ➕ New Chat
          </button>

          <button
            type="button"
            disabled={isAiLoading || aiMessages.length === 0}
            onClick={() => setAiMessages([])}
          >
            🗑 Clear Chat
          </button>
        </div>
      </div>

      {/* Welcome Message */}
      {aiMessages.length === 0 && (
        <div className="ai-welcome-message">
          <span>🤖</span>
          <div>
            <h3>Hello, Student!</h3>
            <p>
              I'm your CampusMate study assistant.
              How can I help you today?
            </p>
          </div>
        </div>
      )}

      {/* Chat Messages */}
      <div className="ai-messages">
        {aiMessages.map((message, index) => (
          <div
            key={index}
            className={`ai-message ${message.role}`}
          >
            <strong>
              {message.role === "user"
                ? "You"
                : "AI Assistant"}
            </strong>

            <p>{message.text}</p>

            {message.role === "assistant" && (
              <button
                type="button"
                onClick={() =>
                  navigator.clipboard.writeText(message.text)
                }
              >
                📋 Copy Response
              </button>
            )}
          </div>
        ))}

        {/* Loading Animation */}
        {isAiLoading && (
          <div className="ai-loading">
            <strong>CampusMate is thinking</strong>

            <div className="ai-loading-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}
      </div>

      {/* AI Suggestions */}
      <div className="ai-suggestions">
        <button
          type="button"
          disabled={isAiLoading}
          onClick={() => setAiMessage("Explain a difficult topic")}
        >
          Explain a difficult topic
        </button>

        <button
          type="button"
          disabled={isAiLoading}
          onClick={() => setAiMessage("Create a study plan")}
        >
          Create a study plan
        </button>

        <button
          type="button"
          disabled={isAiLoading}
          onClick={() => setAiMessage("Help me prepare for exams")}
        >
          Help me prepare for exams
        </button>

        <button
          type="button"
          disabled={isAiLoading}
          onClick={() => setAiMessage("Summarize my notes")}
        >
          Summarize my notes
        </button>
      </div>

      {/* Message Input */}
      <div className="ai-input-area">
        <input
          type="text"
          placeholder="Ask your study question..."
          value={aiMessage}
          disabled={isAiLoading}
          onChange={(e) => setAiMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !isAiLoading) {
              handleSendMessage();
            }
          }}
        />

        <button
          type="button"
          onClick={handleSendMessage}
          disabled={isAiLoading || !aiMessage.trim()}
        >
          {isAiLoading ? "..." : "➤"}
        </button>
      </div>

      <p className="ai-disclaimer">
        AI responses will be available after connecting the AI service.
      </p>

    </div>
  </section>
)}
{activePage === "Calendar" && (
  <section className="calendar-section">
    <div className="calendar-heading">
      <div>
        <h2>📅 Calendar & Study Planner</h2>
        <p>Plan your important academic activities.</p>
      </div>
      <span>{events.length} Events</span>
    </div>

    <div className="calendar-form-card">
      <h3>✨ Add New Event</h3>
      <form onSubmit={(e) => {
        e.preventDefault();
        if (!eventName.trim() || !eventDate) return;

        setEvents([...events, {
          id: Date.now(),
          name: eventName.trim(),
          date: eventDate
        }]);

        setEventName("");
        setEventDate("");
      }}>
        <input
          type="text"
          placeholder="Event Name"
          value={eventName}
          onChange={(e) => setEventName(e.target.value)}
          required
        />
        <input
          type="date"
          value={eventDate}
          onChange={(e) => setEventDate(e.target.value)}
          required
        />
        <button type="submit">+ Add Event</button>
      </form>
    </div>

    <div className="calendar-list-card">
      <h3>📌 My Events</h3>
      {events.length > 0 ? (
        [...events]
          .sort((a, b) => a.date.localeCompare(b.date))
          .map((event) => (
            <div className="calendar-event" key={event.id}>
              <div>
                <h4>📌 {event.name}</h4>
                <p>📅 {event.date}</p>
              </div>
              <button onClick={() =>
                setEvents(events.filter((e) => e.id !== event.id))
              }>
                🗑 Delete
              </button>
            </div>
          ))
      ) : (
        <div className="calendar-empty">
          <span>📅</span>
          <h4>No Events Yet</h4>
          <p>Add your important events here.</p>
        </div>
      )}
    </div>
  </section>
)}
{activePage === "Study Planner" && (
  <section className="study-planner-section">
    <div className="section-header">
      <h2>📚 My Study Planner</h2>
      <p>Plan your studies and prepare for exams.</p>
    </div>

    <div className="settings-card">
      <h3>➕ Add New Subject</h3>

      <input
        type="text"
        placeholder="Enter subject name"
        id="plannerSubject"
      />

      <label>Exam Date</label>
      <input type="date" id="plannerExamDate" />

      <button
        type="button"
        onClick={() => {
          const name = document.getElementById("plannerSubject").value.trim();
          const date = document.getElementById("plannerExamDate").value;

          if (!name || !date) {
            alert("Please enter subject name and exam date.");
            return;
          }

          setPlannerSubjects((prev) => [
            ...prev,
            { id: Date.now(), name, date, completed: false }
          ]);

          document.getElementById("plannerSubject").value = "";
          document.getElementById("plannerExamDate").value = "";
        }}
      >
        Add Subject
      </button>
    </div>

    <div className="settings-card">
      <h3>⏰ Daily Study Target</h3>

      <input
        type="number"
        min="1"
        max="12"
        value={plannerHours}
        onChange={(e) => setPlannerHours(e.target.value)}
      />

      <p>Hours per day</p>
    </div>
<div className="settings-card">
  <h3>📊 Today's Study Progress</h3>

  <div className="study-progress-stats">
    <div>
      <h2>3</h2>
      <p>Total Sessions</p>
    </div>

    <div>
      <h2>{completedSessions.length}</h2>
      <p>Completed</p>
    </div>

    <div>
      <h2>{3 - completedSessions.length}</h2>
      <p>Remaining</p>
    </div>
  </div>

  <div className="study-progress-bar">
    <div
      className="study-progress-fill"
      style={{
        width: `${(completedSessions.length / 3) * 100}%`
      }}
    />
  </div>

  <p>
    {Math.round((completedSessions.length / 3) * 100)}% Daily Goal Completed
  </p>
</div>
{/* STUDY ANALYTICS DASHBOARD */}
<div className="settings-card study-analytics-card">
  <h3>📈 Study Analytics Dashboard</h3>
  <p>Understand your study performance.</p>

  {(() => {
    const lastSevenDays = Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - index));

      const dateKey = date.toLocaleDateString("en-CA");
      const sessions = weeklySessionHistory[dateKey] || [];

      return {
        label: date.toLocaleDateString("en-IN", {
          weekday: "short"
        }),
        completed: sessions.length
      };
    });

    const totalSessions = Object.values(weeklySessionHistory)
      .reduce((total, sessions) => total + sessions.length, 0);

    const weeklySessions = lastSevenDays.reduce(
      (total, day) => total + day.completed,
      0
    );

    const activeDays = lastSevenDays.filter(
      (day) => day.completed > 0
    ).length;

    const bestDay = lastSevenDays.reduce(
      (best, day) =>
        day.completed > best.completed ? day : best,
      { label: "Not yet", completed: 0 }
    );

    const consistency = Math.round((activeDays / 7) * 100);

    return (
      <>
        <div className="study-progress-stats">
          <div>
            <h2>{totalSessions}</h2>
            <p>Total Sessions</p>
          </div>

          <div>
            <h2>{weeklySessions}</h2>
            <p>This Week</p>
          </div>

          <div>
            <h2>{consistency}%</h2>
            <p>Consistency</p>
          </div>
        </div>

        <div className="analytics-highlight">
          <h4>🏆 Best Study Day</h4>
          <h2>{bestDay.label}</h2>
          <p>{bestDay.completed} sessions completed</p>
        </div>

        <h4>📊 Weekly Performance</h4>

        {lastSevenDays.map((day) => (
          <div className="weekly-day-row" key={day.label}>
            <div className="weekly-day-info">
              <span>{day.label}</span>
              <span>{day.completed}/3 sessions</span>
            </div>

            <div className="study-progress-bar">
              <div
                className="study-progress-fill"
                style={{
                  width: `${(day.completed / 3) * 100}%`
                }}
              />
            </div>
          </div>
        ))}
      </>
    );
  })()}
</div>
{/* WEEKLY STUDY REPORT */}
<div className="settings-card weekly-report-card">
  <h3>📊 Weekly Study Report</h3>
  <p>Your last 7 days of study progress.</p>

  {(() => {
    const lastSevenDays = Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - index));

      const dateKey = date.toLocaleDateString("en-CA");
      const sessions = weeklySessionHistory[dateKey] || [];

      return {
        dateKey,
        label: date.toLocaleDateString("en-IN", {
          weekday: "short",
          day: "numeric"
        }),
        completed: sessions.length,
        percentage: Math.round((sessions.length / 3) * 100)
      };
    });

    const totalCompleted = lastSevenDays.reduce(
      (total, day) => total + day.completed,
      0
    );

    const weeklyPercentage = Math.round(
      (totalCompleted / 21) * 100
    );

    return (
      <>
        <div className="study-progress-stats">
          <div>
            <h2>{totalCompleted}</h2>
            <p>Sessions Done</p>
          </div>

          <div>
            <h2>{weeklyPercentage}%</h2>
            <p>Weekly Progress</p>
          </div>

          <div>
            <h2>{7 - lastSevenDays.filter(day => day.completed === 3).length}</h2>
            <p>Days Incomplete</p>
          </div>
        </div>

        <h4>Last 7 Days</h4>

        {lastSevenDays.map((day) => (
          <div className="weekly-day-row" key={day.dateKey}>
            <div className="weekly-day-info">
              <span>{day.label}</span>
              <span>
                {day.completed}/3 Sessions ({day.percentage}%)
              </span>
            </div>

            <div className="study-progress-bar">
              <div
                className="study-progress-fill"
                style={{ width: `${day.percentage}%` }}
              />
            </div>
          </div>
        ))}

        <p>
          🏆 Keep studying consistently and improve your weekly progress!
        </p>
      </>
    );
  })()}
</div>
    {/* DAILY TIMETABLE */}
    <div className="settings-card">
      <h3>🗓️ My Daily Timetable</h3>
      <p>Study sessions for the whole day.</p>

      {[
        {
          key: "morning",
          title: "🌅 Morning Session",
          activity: "Difficult topics, learning and focused study."
        },
        {
          key: "afternoon",
          title: "☀️ Afternoon Session",
          activity: "New topics, assignments and practical practice."
        },
        {
          key: "evening",
          title: "🌙 Evening Session",
          activity: "Revision, practice questions and exam preparation."
        }
      ].map((session, index) => {
        const exam = upcomingExams.length
          ? upcomingExams[index % upcomingExams.length]
          : null;

        return (
          <div className="calendar-event" key={session.key}>
            <h3>{session.title}</h3>

            <p>{session.activity}</p>

            <label>Start Time</label>
            <input
              type="time"
              value={plannerSessionTimes[session.key].start}
              onChange={(e) =>
                setPlannerSessionTimes((prev) => ({
                  ...prev,
                  [session.key]: {
                    ...prev[session.key],
                    start: e.target.value
                  }
                }))
              }
            />

            <label>End Time</label>
            <input
              type="time"
              value={plannerSessionTimes[session.key].end}
              onChange={(e) =>
                setPlannerSessionTimes((prev) => ({
                  ...prev,
                  [session.key]: {
                    ...prev[session.key],
                    end: e.target.value
                  }
                }))
              }
            />

            <p>
              ⏰ {plannerSessionTimes[session.key].start}
              {" - "}
              {plannerSessionTimes[session.key].end}
            </p>

            {exam ? (
              <p>📚 Suggested Subject: {exam.subject || exam.name}</p>
            ) : (
              <p>📚 Add exams to get subject suggestions.</p>
            )}

            <p>🎯 Daily Study Target: {plannerHours} hours</p>
            <button
  type="button"
  onClick={() => {
    setCompletedSessions((prev) =>
      prev.includes(session.key)
        ? prev.filter((item) => item !== session.key)
        : [...prev, session.key]
    );
  }}
>
  {completedSessions.includes(session.key)
    ? "Undo Completion"
    : "✓ Mark as Complete"}
</button>

<p>
  {completedSessions.includes(session.key)
    ? "✅ Session Completed"
    : "⏳ Session Pending"}
</p>
          </div>
        );
      })}
    </div>

    {/* AUTOMATIC EXAM SCHEDULE */}
    <div className="settings-card automatic-schedule-card">
      <h3>📅 Upcoming Exam Schedule</h3>
      <p>Your upcoming exams from the Exams page.</p>

      {upcomingExams.length === 0 ? (
        <p>No upcoming exams added yet. Add exams from the Exams page.</p>
      ) : (
        upcomingExams.map((exam, index) => (
          <div className="calendar-event" key={exam.id}>
            <h4>Exam {index + 1}: {exam.subject || exam.name}</h4>
            <p>📅 Exam Date: {exam.date}</p>
            <p>⏰ Daily Study Target: {plannerHours} hours</p>
            <p>📚 Status: Pending</p>
          </div>
        ))
      )}
    </div>

    {/* STUDY PROGRESS */}
    <div className="settings-card study-progress-card">
      <h3>📊 Study Progress</h3>

      <div className="study-progress-stats">
        <div>
          <h2>{plannerSubjects.length}</h2>
          <p>Total Subjects</p>
        </div>

        <div>
          <h2>{plannerSubjects.filter((s) => s.completed).length}</h2>
          <p>Completed</p>
        </div>

        <div>
          <h2>{plannerSubjects.filter((s) => !s.completed).length}</h2>
          <p>Pending</p>
        </div>
      </div>

      <div className="study-progress-bar">
        <div
          className="study-progress-fill"
          style={{
            width: `${
              plannerSubjects.length
                ? Math.round(
                    (plannerSubjects.filter((s) => s.completed).length /
                      plannerSubjects.length) * 100
                  )
                : 0
            }%`
          }}
        />
      </div>

      <p>
        {plannerSubjects.length
          ? Math.round(
              (plannerSubjects.filter((s) => s.completed).length /
                plannerSubjects.length) * 100
            )
          : 0}% Study Completed
      </p>
    </div>

    {/* MY SUBJECTS */}
    <div className="settings-card">
      <h3>📖 My Subjects</h3>

      {plannerSubjects.length === 0 ? (
        <p>No subjects added yet. Add your first subject above.</p>
      ) : (
        plannerSubjects
          .slice()
          .sort((a, b) => a.date.localeCompare(b.date))
          .map((subject) => (
            <div className="calendar-event" key={subject.id}>
              <div>
                <h4>{subject.name}</h4>

                <p>
                  {(() => {
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);

                    const examDate = new Date(subject.date + "T00:00:00");
                    const daysLeft = Math.ceil(
                      (examDate - today) / (1000 * 60 * 60 * 24)
                    );

                    if (daysLeft < 0) return "⚠️ Exam date passed";
                    if (daysLeft === 0) return "🔔 Exam is today!";
                    if (daysLeft === 1) return "⏳ Exam tomorrow!";

                    return `📅 ${daysLeft} days left for exam`;
                  })()}
                </p>

                <p>📅 Exam: {subject.date}</p>
                <p>{subject.completed ? "Completed" : "Pending"}</p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setPlannerSubjects((prev) =>
                    prev.map((s) =>
                      s.id === subject.id
                        ? { ...s, completed: !s.completed }
                        : s
                    )
                  )
                }
              >
                {subject.completed ? "Undo" : "Complete"}
              </button>

              <button
                type="button"
                onClick={() =>
                  setPlannerSubjects((prev) =>
                    prev.filter((s) => s.id !== subject.id)
                  )
                }
              >
                Delete
              </button>
            </div>
          ))
      )}
    </div>
  </section>
)}
<nav className="mobile-bottom-nav">
  <button
    className={activePage === "Dashboard" ? "active" : ""}
    onClick={() => setActivePage("Dashboard")}
  >
    <span>⌂</span>
    Home
  </button>

  <button
    className={activePage === "Timetable" ? "active" : ""}
    onClick={() => setActivePage("Timetable")}
  >
    <span>▦</span>
    Timetable
  </button>

  <button
    className={activePage === "Assignments" ? "active" : ""}
    onClick={() => setActivePage("Assignments")}
  >
    <span>✓</span>
    Tasks
  </button>

  <button
    className={activePage === "Settings" ? "active" : ""}
    onClick={() => setActivePage("Settings")}
  >
    <span>⚙</span>
    Profile
  </button>
</nav>
  </main>
    </div>
  );

}
export default App;