const cells = [...document.querySelectorAll("#cells button")];
const readCode = document.querySelector("#read-code");
const writeCode = document.querySelector("#write-code");
const valueOutput = document.querySelector("#value");
const memoryStatus = document.querySelector("#memory-status");

const originalValues = cells.map((cell) =>
  Number(cell.querySelector("strong").textContent)
);

let values = [...originalValues];
let selectedIndex = 0;

function renderMemory() {
  cells.forEach((cell, index) => {
    cell.querySelector("strong").textContent = values[index];
    cell.setAttribute("aria-pressed", String(index === selectedIndex));
    cell.setAttribute("aria-label", `index ${index} ، القيمة ${values[index]}`);
  });

  readCode.textContent = `cout << marks[${selectedIndex}];`;
  writeCode.textContent = `marks[${selectedIndex}] = 99;`;
  valueOutput.textContent = values[selectedIndex];
}

cells.forEach((cell, index) => {
  cell.addEventListener("click", () => {
    selectedIndex = index;
    memoryStatus.textContent = "";
    renderMemory();
  });
});

document.querySelector("#write").addEventListener("click", () => {
  values[selectedIndex] = 99;
  renderMemory();
  memoryStatus.textContent = "قيمة الخانة اللي اخترتها صارت 99";
});

document.querySelector("#reset").addEventListener("click", () => {
  values = [...originalValues];
  selectedIndex = 0;
  renderMemory();
  memoryStatus.textContent = "رجعت القيم الأصلية";
});

renderMemory();

// رقم الخيار الصح ببلش من صفر
const questions = [
  {
    title: "كم خانة حجزنا بهالسطر؟",
    code: "int marks[5];",
    choices: ["4", "5", "6"],
    correct: 1,
    explanation: "الرقم بين الأقواس وقت التعريف هو عدد الخانات ، يعني 5"
  },
  {
    title: "كيف بنقرأ أول خانة؟",
    choices: ["marks[0]", "marks[1]", "marks[5]"],
    correct: 0,
    explanation: "العد ببلش من صفر ، فأول خانة رقمها 0"
  },
  {
    title: "كم خانة رح يكون فيها scores؟",
    code: "int scores[] = {80, 90, 75};",
    choices: ["2", "4", "3"],
    correct: 2,
    explanation: "المترجم بشوف ثلاث قيم فبعمل ثلاث خانات"
  },
  {
    title: "شو قيمة marks[2]؟",
    code: "int marks[4] = {80, 90};",
    choices: ["80", "90", "0"],
    correct: 2,
    explanation: "عطينا أول خانتين قيم ، فالخانتين الباقيات بياخذوا صفر"
  },
  {
    title: "أي سطر بغيّر قيمة الخانة الثالثة لـ 99؟",
    choices: ["marks[2] = 99;", "marks[3] = 99;", "marks[99] = 2;"],
    correct: 0,
    explanation: "الخانة الثالثة رقمها 2 ، ومنحط القيمة الجديدة يمين إشارة المساواة"
  },
  {
    title: "إذا حجم الأراي 4 ، أي index برا الحدود؟",
    choices: ["0", "4", "3"],
    correct: 1,
    explanation: "الأربع خانات أرقامها 0 و1 و2 و3"
  },
    {
    title: "شو بصير بقيمة marks[0] بعد السطر الثاني؟",
    code: "int marks[] = {80, 90, 75};\nmarks[0] = marks[2];",
    choices: ["80", "90", "75"],
    correct: 2,
    explanation: "السطر الثاني بنسخ قيمة الخانة الثالثة للخانة الأولى ، فبتصير قيمة marks[0] هي 75"
  },
  {
    title: "شو بطبع الكود بعد ما يعدل الخانة؟",
    code: "int a[] = {3, 6, 9};\na[1] = a[0] + a[2];\ncout << a[1];",
    choices: ["12", "9", "15"],
    correct: 0,
    challenge: true,
    explanation: "بجمع 3 و9 وبحط الناتج 12 بالخانة اللي رقمها 1"
  },
  {
    title: "شو مجموع الخانات اللي مرّت عليها الحلقة؟",
    code: "int a[] = {2, 4, 6, 8};\nint sum = 0;\nfor (int i = 1; i < 4; i += 2) {\n    sum += a[i];\n}\ncout << sum;",
    choices: ["8", "12", "20"],
    correct: 1,
    challenge: true,
    explanation: "العد ببلش من 1 وبيزيد 2 كل مرة ، فبنقرأ a[1] وa[3] وبنجمع 4 و8"
  },
  {
    title: "شو الناتج لما نجمع القيمتين من الجدول؟",
    code: "int grid[2][3] = {{4, 7, 9}, {2, 5, 8}};\ncout << grid[0][2] + grid[1][0];",
    choices: ["9", "12", "11"],
    correct: 2,
    challenge: true,
    explanation: "أول قيمة 9 من الصف الأول والعمود الثالث ، والثانية 2 من الصف الثاني والعمود الأول"
  }
];

const questionList = document.querySelector("#questions");
const scoreText = document.querySelector("#score-text");
const scoreBar = document.querySelector("#score-bar");
const restart = document.querySelector("#restart");
const chosenAnswers = new Map();
const arabicNumber = new Intl.NumberFormat("ar", { numberingSystem: "arab" });

function makeElement(tag, className, text) {
  const node = document.createElement(tag);

  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;

  return node;
}

function updateScore() {
  const correctCount = questions.filter(
    (question, index) => chosenAnswers.get(index) === question.correct
  ).length;

  scoreBar.value = correctCount;
  scoreText.textContent =
    `${arabicNumber.format(correctCount)} من ${arabicNumber.format(questions.length)} صح`;
  restart.hidden = chosenAnswers.size === 0;
}

function renderQuestion(question, index) {
  const card = makeElement("article", question.challenge ? "question challenge" : "question");
  const label = makeElement("div", "question-label", `سؤال ${arabicNumber.format(index + 1)}`);
  const title = makeElement("h3", "", question.title);
  const choices = makeElement("div", "choices");
  const note = makeElement("p", "answer-note");

  title.id = `question-${index + 1}`;
  choices.setAttribute("role", "group");
  choices.setAttribute("aria-labelledby", title.id);
  note.setAttribute("role", "status");

  if (question.challenge) {
    label.append(makeElement("span", "level", "تتبّع الكود"));
  }

  card.append(label, title);

  if (question.code) {
    const pre = makeElement("pre");
    pre.dir = "ltr";
    pre.append(makeElement("code", "", question.code));
    card.append(pre);
  }

  question.choices.forEach((choice, choiceIndex) => {
    const button = makeElement("button", "", choice);
    button.type = "button";
    button.dir = /[\u0600-\u06ff]/.test(choice) ? "rtl" : "ltr";
    button.setAttribute("aria-pressed", "false");

    button.addEventListener("click", () => {
      chosenAnswers.set(index, choiceIndex);

      for (const option of choices.children) {
        option.classList.remove("correct", "incorrect");
        option.setAttribute("aria-pressed", String(option === button));
      }

      const correct = choiceIndex === question.correct;
      button.classList.add(correct ? "correct" : "incorrect");

      if (correct) {
        note.textContent = `صح ، ${question.explanation}`;
      } else {
        note.textContent = question.challenge
          ? "جرب امشِ مع الكود سطر سطر واكتب القيم اللي بتطلع معك"
          : "جرب مرة ثانية ، وارجع للمثال اللي فوق إذا احتجت";
      }

      updateScore();
    });

    choices.append(button);
  });

  card.append(choices, note);
  return card;
}

function renderQuestions() {
  questionList.replaceChildren(...questions.map(renderQuestion));
  updateScore();
}

scoreBar.max = questions.length;
renderQuestions();

restart.addEventListener("click", () => {
  chosenAnswers.clear();
  document.querySelector("#practice-title").focus();
  renderQuestions();
});

const backTop = document.querySelector("#back-top");
const scrollProgress = document.querySelector("#scroll-progress");
const pageStart = document.querySelector("#start");

function updateScrollControls() {
  const distance = document.documentElement.scrollHeight - window.innerHeight;
  const progress = distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0;

  scrollProgress.style.transform = `scaleX(${progress})`;
  backTop.hidden = window.scrollY < 360;
}

backTop.addEventListener("click", () => {
  pageStart.focus({ preventScroll: true });
});

window.addEventListener("scroll", updateScrollControls, { passive: true });
window.addEventListener("resize", updateScrollControls);
window.addEventListener("load", updateScrollControls);

const pageSize = new ResizeObserver(updateScrollControls);
pageSize.observe(document.body);
updateScrollControls();