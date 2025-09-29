import {
  topics,
  questions,
  shortcuts,
  notes,
  glossary,
  adminCredentials,
  messages,
  leaderboard,
} from './data.js';

// Note: Add this script tag in index.html to include html2canvas: <script src="https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js"></script>
const app = document.getElementById('app');
let user = localStorage.getItem('user')
  ? JSON.parse(localStorage.getItem('user'))
  : null;
let progress = localStorage.getItem('progress')
  ? JSON.parse(localStorage.getItem('progress'))
  : { completed: [], day: 1, timeSpent: 0, mockScores: [] };
let answersLog = localStorage.getItem('answersLog')
  ? JSON.parse(localStorage.getItem('answersLog'))
  : { correct: 0, wrong: 0, mocksAttended: 0, topicDifficulty: {} };

function renderLogin() {
  app.innerHTML = `
    <h1 class="text-2xl font-bold text-center mb-4">StudyWithLove 💖</h1>
    <div class="bg-white p-4 rounded-lg shadow">
      <input id="username" class="w-full p-2 mb-2 border rounded" placeholder="Username">
      <input id="password" type="password" class="w-full p-2 mb-2 border rounded" placeholder="Password">
      <button id="loginBtn" class="w-full bg-blue-500 text-white p-2 rounded">Login</button>
    </div>
  `;
  document.getElementById('loginBtn').addEventListener('click', () => {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    if (username === 'sravana' && password === 'sravana123') {
      user = { role: 'student', name: 'sravana' };
    } else if (
      username === adminCredentials.username &&
      password === adminCredentials.password
    ) {
      user = { role: 'admin', name: 'Vineed' };
    }
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
      renderDashboard();
    } else alert('Invalid credentials');
  });
}

function renderDashboard() {
  if (user.role === 'student') {
    const allTopics = [
      ...topics['Forensic Medicine'],
      ...topics['Pathology & Microbiology'],
    ];
    app.innerHTML = `
      <h1 class="text-2xl font-bold text-center mb-4">Hi ${
        user.name
      }, Study Today!</h1>
      <div class="bg-white p-4 rounded-lg shadow mb-4">
        <h2 class="text-xl font-semibold">Progress: ${(
          (progress.completed.length / allTopics.length) *
          100
        ).toFixed(0)}%</h2>
        <div class="progress-bar mt-2"><div class="progress" style="width: ${
          (progress.completed.length / allTopics.length) * 100
        }%"></div></div>
        <p>Time Spent: ${Math.floor(progress.timeSpent / 60)}m ${
      progress.timeSpent % 60
    }s</p>
      </div>
      <div class="bg-white p-4 rounded-lg shadow mb-4">
        <h2 class="text-xl font-semibold">Topics</h2>
        <ul class="list-disc pl-5">
          ${allTopics
            .map(
              (t) => `
            <li class="mb-2">${t} 
              ${
                progress.completed.includes(t)
                  ? '<span class="text-green-500">✔ Completed</span>'
                  : '<button class="ml-2 bg-green-500 text-white px-2 py-1 rounded" onclick="completeTopic(\'' +
                    t.replace(/'/g, "\\'") +
                    '\')">✅ Complete</button>'
              }
            </li>
          `,
            )
            .join('')}
        </ul>
      </div>
      <div class="bg-white p-4 rounded-lg shadow mb-4">
        <h2 class="text-xl font-semibold">Daily Mock Test (20 Qs)</h2>
        <button class="bg-blue-500 text-white px-4 py-2 rounded" onclick="startMockTest()">Start Test</button>
        <p id="timer" class="mt-2"></p>
      </div>
      <div class="bg-white p-4 rounded-lg shadow mb-4">
        <h2 class="text-xl font-semibold">Random Question</h2>
        <p id="randomQ"></p>
        <input id="randomAnswer" class="w-full p-2 border rounded mt-2" placeholder="Answer">
        <button class="bg-purple-500 text-white px-4 py-2 rounded mt-2" onclick="checkRandomAnswer()">Submit</button>
      </div>
      <div class="bg-white p-4 rounded-lg shadow mb-4">
        <h2 class="text-xl font-semibold">Exam Prediction Quiz</h2>
        <button class="bg-yellow-500 text-white px-4 py-2 rounded" onclick="startExamQuiz()">Start Quiz</button>
      </div>
      <div class="bg-white p-4 rounded-lg shadow mb-4">
        <h2 class="text-xl font-semibold">Answering Tips</h2>
        <ul class="list-disc pl-5">
          <li>Start with definition.</li>
          <li>Use bullets for clarity.</li>
          <li>Add diagrams for LAQs.</li>
        </ul>
      </div>
      <div class="bg-white p-4 rounded-lg shadow mb-4">
        <h2 class="text-xl font-semibold">Shortcuts</h2>
        <ul class="list-disc pl-5">
          ${Object.entries(shortcuts)
            .flatMap(([subject, sc]) =>
              Object.entries(sc).map(
                ([key, value]) => `<li class="mb-2">${key}: ${value}</li>`,
              ),
            )
            .join('')}
        </ul>
      </div>
      <div class="bg-white p-4 rounded-lg shadow mb-4">
        <h2 class="text-xl font-semibold">Notes</h2>
        <select id="noteTopic" class="w-full p-2 border rounded mb-2" onchange="loadNotes()">
          <option value="">Select Topic</option>
          ${[
            ...topics['Forensic Medicine'],
            ...topics['Pathology & Microbiology'],
          ]
            .map((t) => `<option value="${t}">${t}</option>`)
            .join('')}
        </select>
        <pre id="notesContent" class="whitespace-pre-wrap"></pre>
      </div>
      <div class="bg-white p-4 rounded-lg shadow mb-4">
        <h2 class="text-xl font-semibold">Glossary</h2>
        <select id="glossaryTerm" class="w-full p-2 border rounded mb-2" onchange="loadGlossary()">
          <option value="">Select Term</option>
          ${Object.keys(glossary)
            .map((term) => `<option value="${term}">${term}</option>`)
            .join('')}
        </select>
        <p id="glossaryDef"></p>
      </div>
      <div class="bg-white p-4 rounded-lg shadow mb-4">
        <h2 class="text-xl font-semibold">Leaderboard</h2>
        <p>Score: ${progress.mockScores.reduce((a, b) => a + b, 0) || 0}/20</p>
      </div>
      <div class="bg-white p-4 rounded-lg shadow mb-4">
        <h2 class="text-xl font-semibold">Motivational Video</h2>
        <a href="https://www.youtube.com/watch?v=dQw4w9WgXcQ" target="_blank" class="text-blue-500">Watch Today’s Video</a>
      </div>
      <div class="bg-white p-4 rounded-lg shadow">
        <button class="bg-green-500 text-white px-4 py-2 rounded" onclick="generateReport()">Export Daily Report</button>
      </div>
      <div id="notification" class="notification"></div>
      <div id="reminder" class="notification mt-4" style="display: none;">Time to take your mock test!</div>
    `;
    loadRandomQuestion();
    startTimer();
    checkNotifications();
    setReminder();
    loadNotes();
  } else if (user.role === 'admin') {
    renderAdminDashboard();
  }
}

function completeTopic(topic) {
  if (!progress.completed.includes(topic)) {
    progress.completed.push(topic);
    answersLog.topicDifficulty[topic] =
      (answersLog.topicDifficulty[topic] || 0) + 1;
    localStorage.setItem('progress', JSON.stringify(progress));
    localStorage.setItem('answersLog', JSON.stringify(answersLog));
    renderDashboard();
  }
}

function startTimer() {
  let time = 0;
  const timer = setInterval(() => {
    time++;
    progress.timeSpent = time;
    localStorage.setItem('progress', JSON.stringify(progress));
    if (user.role === 'student')
      document.getElementById('timer').textContent = `Study Time: ${Math.floor(
        time / 60,
      )}m ${time % 60}s`;
  }, 1000);
  return timer;
}

function startMockTest() {
  const mockQuestions = [...questions]
    .sort(() => 0.5 - Math.random())
    .slice(0, 20);
  let currentQ = 0;
  let score = 0;
  app.innerHTML = `<h1 class="text-2xl font-bold text-center mb-4">Mock Test</h1><p id="question"></p><input id="answer" class="w-full p-2 border rounded mt-2" placeholder="Answer"><button class="bg-blue-500 text-white px-4 py-2 rounded mt-2" onclick="nextQuestion()">Submit</button><p id="result"></p>`;
  function nextQuestion() {
    if (currentQ < mockQuestions.length) {
      const q = mockQuestions[currentQ];
      document.getElementById('question').textContent = q.q;
      const answer = document.getElementById('answer').value;
      if (currentQ > 0) {
        const isCorrect = q.a.some(
          (a) => a.toLowerCase() === answer.toLowerCase(),
        );
        if (isCorrect) score++;
        answersLog.correct += isCorrect ? 1 : 0;
        answersLog.wrong += isCorrect ? 0 : 1;
      }
      currentQ++;
      document.getElementById('answer').value = '';
      if (currentQ === mockQuestions.length) {
        answersLog.mocksAttended++;
        progress.mockScores.push(score);
        leaderboard.push({ name: user.name, score });
        localStorage.setItem('answersLog', JSON.stringify(answersLog));
        localStorage.setItem('progress', JSON.stringify(progress));
        localStorage.setItem('leaderboard', JSON.stringify(leaderboard));
        document.getElementById('result').textContent = `Score: ${score}/20 (${(
          (score / 20) *
          100
        ).toFixed(0)}%)`;
      }
    }
  }
  window.nextQuestion = nextQuestion; // Expose nextQuestion to global scope
  nextQuestion();
}

function startExamQuiz() {
  const highPriority = questions
    .filter((q) => ['LAQ', 'SAQ'].includes(q.type))
    .slice(0, 10);
  let currentQ = 0;
  let score = 0;
  app.innerHTML = `<h1 class="text-2xl font-bold text-center mb-4">Exam Prediction Quiz</h1><p id="question"></p><input id="answer" class="w-full p-2 border rounded mt-2" placeholder="Answer"><button class="bg-yellow-500 text-white px-4 py-2 rounded mt-2" onclick="nextExamQuestion()">Submit</button><p id="result"></p>`;
  function nextExamQuestion() {
    if (currentQ < highPriority.length) {
      const q = highPriority[currentQ];
      document.getElementById('question').textContent = q.q;
      const answer = document.getElementById('answer').value;
      if (currentQ > 0) {
        const isCorrect = q.a.some(
          (a) => a.toLowerCase() === answer.toLowerCase(),
        );
        if (isCorrect) score++;
        answersLog.correct += isCorrect ? 1 : 0;
        answersLog.wrong += isCorrect ? 0 : 1;
      }
      currentQ++;
      document.getElementById('answer').value = '';
      if (currentQ === highPriority.length) {
        localStorage.setItem('answersLog', JSON.stringify(answersLog));
        document.getElementById('result').textContent = `Score: ${score}/10 (${(
          (score / 10) *
          100
        ).toFixed(0)}%)`;
      }
    }
  }
  window.nextExamQuestion = nextExamQuestion; // Expose nextExamQuestion to global scope
  nextExamQuestion();
}

function loadRandomQuestion() {
  const randomQ = questions[Math.floor(Math.random() * questions.length)];
  document.getElementById('randomQ').textContent = randomQ.q;
}

function checkRandomAnswer() {
  const answer = document.getElementById('randomAnswer').value;
  const randomQ = questions.find(
    (q) => q.q === document.getElementById('randomQ').textContent,
  );
  const isCorrect = randomQ.a.some(
    (a) => a.toLowerCase() === answer.toLowerCase(),
  );
  if (isCorrect) answersLog.correct++;
  else answersLog.wrong++;
  localStorage.setItem('answersLog', JSON.stringify(answersLog));
  alert(isCorrect ? 'Correct!' : 'Wrong, try again!');
  loadRandomQuestion();
  document.getElementById('randomAnswer').value = '';
}

function loadNotes() {
  const topic = document.getElementById('noteTopic').value;
  document.getElementById('notesContent').textContent =
    notes['Forensic Medicine'][topic] ||
    notes['Pathology & Microbiology'][topic] ||
    'No notes available.';
}

function loadGlossary() {
  const term = document.getElementById('glossaryTerm').value;
  document.getElementById('glossaryDef').textContent =
    glossary[term] || 'No definition available.';
}

function renderAdminDashboard() {
  app.innerHTML = `
    <h1 class="text-2xl font-bold text-center mb-4">Admin Dashboard - ${
      user.name
    }</h1>
    <div class="bg-white p-4 rounded-lg shadow mb-4">
      <h2 class="text-xl font-semibold">Progress Overview</h2>
      <p>Completed: ${progress.completed.length}/${
    [...topics['Forensic Medicine'], ...topics['Pathology & Microbiology']]
      .length
  }</p>
      <p>Progress: ${(
        (progress.completed.length /
          [
            ...topics['Forensic Medicine'],
            ...topics['Pathology & Microbiology'],
          ].length) *
        100
      ).toFixed(0)}%</p>
      <p>Time Spent: ${Math.floor(progress.timeSpent / 60)}m ${
    progress.timeSpent % 60
  }s</p>
    </div>
    <div class="bg-white p-4 rounded-lg shadow mb-4">
      <h2 class="text-xl font-semibold">Answers Log</h2>
      <p>Correct: ${answersLog.correct}</p>
      <p>Wrong: ${answersLog.wrong}</p>
      <p>Mock Tests: ${answersLog.mocksAttended}</p>
      <p>Topic Difficulty: ${JSON.stringify(answersLog.topicDifficulty)}</p>
    </div>
    <div class="bg-white p-4 rounded-lg shadow mb-4">
      <h2 class="text-xl font-semibold">Send Message</h2>
      <input id="adminMessage" class="w-full p-2 mb-2 border rounded" placeholder="Type message">
      <button class="bg-purple-500 text-white px-4 py-2 rounded" onclick="sendMessage()">Send</button>
    </div>
    <div class="bg-white p-4 rounded-lg shadow">
      <button class="bg-red-500 text-white px-4 py-2 rounded" onclick="logout()">Logout</button>
    </div>
  `;
}
function logout() {
  localStorage.removeItem('user');
  window.location.reload();
}

function sendMessage() {
  const message = document.getElementById('adminMessage').value;
  if (message) {
    messages.push({ text: message, timestamp: new Date().toLocaleString() });
    localStorage.setItem('messages', JSON.stringify(messages));
    document.getElementById('adminMessage').value = '';
    if (user.role === 'admin') checkNotifications();
  }
}

function checkNotifications() {
  const lastCheck = localStorage.getItem('lastNotificationCheck') || 0;
  if (new Date().getTime() - lastCheck > 60000 && user.role === 'student') {
    const newMessages = messages.filter(
      (m) => !localStorage.getItem('seenMessages')?.includes(m.timestamp),
    );
    if (newMessages.length) {
      const notification = document.getElementById('notification');
      notification.textContent = `New Message: ${newMessages[0].text}`;
      notification.style.display = 'block';
      setTimeout(() => (notification.style.display = 'none'), 5000);
      localStorage.setItem(
        'seenMessages',
        JSON.stringify(messages.map((m) => m.timestamp)),
      );
    }
    localStorage.setItem('lastNotificationCheck', new Date().getTime());
  }
}

function setReminder() {
  if (user.role === 'student' && progress.day === new Date().getDate()) {
    setTimeout(() => {
      document.getElementById('reminder').style.display = 'block';
      setTimeout(
        () => (document.getElementById('reminder').style.display = 'none'),
        5000,
      );
    }, 1800000); // 30 mins
  }
}

function generateReport() {
  const report = document.createElement('div');
  report.innerHTML = `
    <div style="background: white; padding: 20px; border-radius: 10px; width: 300px; font-family: Arial;">
      <h2>Daily Report - ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString(
    'en-IN',
    { hour: '2-digit', minute: '2-digit' },
  )}</h2>
      <p>Student: Her Name</p>
      <p>Progress: ${(
        (progress.completed.length /
          [
            ...topics['Forensic Medicine'],
            ...topics['Pathology & Microbiology'],
          ].length) *
        100
      ).toFixed(0)}%</p>
      <p>Completed Topics: ${progress.completed.join(', ') || 'None'}</p>
      <p>Time Spent: ${Math.floor(progress.timeSpent / 60)}m ${
    progress.timeSpent % 60
  }s</p>
      <p>Mock Tests: ${answersLog.mocksAttended}</p>
      <p>Motivation: "You’re on Day 1 – great start! 💪"</p>
    </div>
  `;
  document.body.appendChild(report);

  html2canvas(report).then((canvas) => {
    const link = document.createElement('a');
    link.download = 'daily-report.png';
    link.href = canvas.toDataURL();
    link.click();

    if (navigator.share) {
      canvas.toBlob((blob) => {
        navigator
          .share({
            title: 'Daily Study Report',
            files: [new File([blob], 'report.png', { type: 'image/png' })],
          })
          .catch((err) => console.log('Sharing failed', err));
      });
    }
    document.body.removeChild(report);
  });
}

// Initialize
if (!user) renderLogin();
else renderDashboard();

window.completeTopic = completeTopic;
window.startMockTest = startMockTest;
window.checkRandomAnswer = checkRandomAnswer;
window.startExamQuiz = startExamQuiz; // Corrected to reference startExamQuiz
window.loadNotes = loadNotes;
window.loadGlossary = loadGlossary;
window.sendMessage = sendMessage;
window.logout = logout;
