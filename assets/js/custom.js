"use strict";

// ---------------- Laboratory Work 11 ----------------

function getFieldError(input) {
  const value = input.value.trim();

  if (!value) return "This field is required.";

  if (input.id === "firstName" || input.id === "lastName") {
    return /^\p{L}+$/u.test(value) ? "" : "Letters only.";
  }

  if (input.id === "email") {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "" : "Enter a valid email address.";
  }

  if (input.id === "phone") {
    return /^\+370 6\d{2} \d{5}$/.test(value) ? "" : "Use Lithuanian format: +370 6xx xxxxx.";
  }

  if (input.id.startsWith("rating")) {
    const rating = Number(value);
    return rating >= 1 && rating <= 10 ? "" : "Rating must be from 1 to 10.";
  }

  return "";
}

function showFieldError(input) {
  const message = getFieldError(input);
  const error = document.getElementById(input.id + "Error");
  input.classList.toggle("input-error", Boolean(message));
  if (error) error.textContent = message;
  return !message;
}

function formatPhone(input) {
  let digits = input.value.replace(/\D/g, "");

  if (digits.startsWith("370")) digits = digits.slice(3);
  digits = digits.slice(0, 8);

  if (!digits) {
    input.value = "";
    return;
  }

  const firstPart = digits.slice(0, 3);
  const secondPart = digits.slice(3, 8);
  input.value = "+370 " + firstPart + (secondPart ? " " + secondPart : "");
}

function setupContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  const inputs = Array.from(form.querySelectorAll("input[required]"));
  const phone = document.getElementById("phone");
  const submitButton = document.getElementById("submitButton");
  const clearButton = document.getElementById("clearButton");
  const formResult = document.getElementById("formResult");
  const averageResult = document.getElementById("averageResult");

  function updateSubmitState() {
    submitButton.disabled = !inputs.every(input => getFieldError(input) === "");
  }

  inputs.forEach(input => {
    input.addEventListener("input", () => {
      if (input === phone) formatPhone(input);
      showFieldError(input);
      updateSubmitState();
    });

    input.addEventListener("blur", () => showFieldError(input));
  });

  form.addEventListener("submit", event => {
    event.preventDefault();

    const valid = inputs.every(input => showFieldError(input));
    if (!valid) {
      updateSubmitState();
      return;
    }

    const data = {
      firstName: document.getElementById("firstName").value.trim(),
      lastName: document.getElementById("lastName").value.trim(),
      email: document.getElementById("email").value.trim(),
      phone: phone.value.trim(),
      address: document.getElementById("address").value.trim(),
      rating1: Number(document.getElementById("rating1").value),
      rating2: Number(document.getElementById("rating2").value),
      rating3: Number(document.getElementById("rating3").value)
    };

    console.log("Form data:", data);

    formResult.textContent =
      `First name: ${data.firstName}\n` +
      `Last name: ${data.lastName}\n` +
      `Email: ${data.email}\n` +
      `Phone number: ${data.phone}\n` +
      `Address: ${data.address}\n` +
      `Rating 1: ${data.rating1}\n` +
      `Rating 2: ${data.rating2}\n` +
      `Rating 3: ${data.rating3}`;

    const average = (data.rating1 + data.rating2 + data.rating3) / 3;
    averageResult.textContent = `${data.firstName} ${data.lastName}: ${average.toFixed(2)}`;
  });

  clearButton.addEventListener("click", () => {
    form.reset();
    formResult.textContent = "";
    averageResult.textContent = "";

    inputs.forEach(input => {
      input.classList.remove("input-error");
      const error = document.getElementById(input.id + "Error");
      if (error) error.textContent = "";
    });

    submitButton.disabled = true;
  });

  updateSubmitState();
}

// ---------------- Laboratory Work 12 ----------------

const initialSkills = [
  { name: "Deep Learning", status: "Planned", xp: 40 },
  { name: "Computer Vision", status: "Planned", xp: 45 },
  { name: "Python", status: "In Progress", xp: 60 },
  { name: "Machine Learning", status: "In Progress", xp: 70 },
  { name: "MATLAB", status: "In Progress", xp: 50 },
  { name: "HTML and CSS", status: "Completed", xp: 55 },
  { name: "Git and GitHub", status: "Completed", xp: 60 }
];

let skills = [];
const storageKey = "skillProgressData";

function loadSkills() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return Array.isArray(saved) && saved.length === initialSkills.length
      ? saved
      : initialSkills.map(skill => ({ ...skill }));
  } catch {
    return initialSkills.map(skill => ({ ...skill }));
  }
}

function saveSkills() {
  localStorage.setItem(storageKey, JSON.stringify(skills));
}

function getLevelInfo(xp) {
  if (xp < 50) return { level: 1, rank: "Beginner", start: 0, next: 50 };
  if (xp < 150) return { level: 2, rank: "Trainee", start: 50, next: 150 };
  if (xp < 300) return { level: 3, rank: "Specialist", start: 150, next: 300 };
  return { level: 4, rank: "Professional", start: 300, next: null };
}

function renderSkills() {
  const containers = {
    Planned: document.getElementById("plannedSkills"),
    "In Progress": document.getElementById("progressSkills"),
    Completed: document.getElementById("completedSkills")
  };

  Object.values(containers).forEach(container => container.innerHTML = "");

  skills.forEach((skill, index) => {
    const card = document.createElement("div");
    card.className = "skill-card";

    const title = document.createElement("h4");
    title.textContent = skill.name;

    const xp = document.createElement("strong");
    xp.textContent = skill.xp + " XP";

    const label = document.createElement("label");
    label.textContent = "Status";

    const select = document.createElement("select");
    ["Planned", "In Progress", "Completed"].forEach(status => {
      const option = document.createElement("option");
      option.value = status;
      option.textContent = status;
      option.selected = status === skill.status;
      select.appendChild(option);
    });

    select.addEventListener("change", () => {
      skills[index].status = select.value;
      saveSkills();
      refreshSkillModule();
    });

    card.append(title, xp, label, select);
    containers[skill.status].appendChild(card);
  });
}

function updateProgress() {
  const totalXp = skills
    .filter(skill => skill.status === "Completed")
    .reduce((sum, skill) => sum + skill.xp, 0);

  const info = getLevelInfo(totalXp);
  const progress = info.level === 4
    ? 100
    : Math.round(((totalXp - info.start) / (info.next - info.start)) * 100);

  document.getElementById("totalXp").textContent = totalXp + " XP";
  document.getElementById("currentLevel").textContent = "Level " + info.level;
  document.getElementById("currentRank").textContent = info.rank;
  document.getElementById("xpPercent").textContent = progress + "%";
  document.getElementById("xpFill").style.width = progress + "%";
}

function updateStatistics() {
  const completed = skills.filter(skill => skill.status === "Completed").length;
  const percentage = Math.round((completed / skills.length) * 100);

  document.getElementById("totalSkills").textContent = skills.length;
  document.getElementById("completedSkills").textContent = completed;
  document.getElementById("completionRate").textContent = percentage + "%";
}

function refreshSkillModule() {
  renderSkills();
  updateProgress();
  updateStatistics();
}

function setupSkillProgress() {
  if (!document.getElementById("skills")) return;
  skills = loadSkills();
  refreshSkillModule();
}

document.addEventListener("DOMContentLoaded", () => {
  setupContactForm();
  setupSkillProgress();
});
