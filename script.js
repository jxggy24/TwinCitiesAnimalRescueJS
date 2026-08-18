"use strict";

const helpOptions = [
  {
    id: "adopt",
    label: "I want to adopt",
    title: "Adoption may be your next step.",
    text: "Browse rescue animals, review the adoption process, and contact our team to discuss a thoughtful match.",
    link: "contact.html",
    linkText: "Ask about adoption"
  },
  {
    id: "foster",
    label: "I want to foster",
    title: "Foster care creates a safe bridge to a permanent home.",
    text: "Foster families provide temporary care, patience, and daily observations that help animals become adoption ready.",
    link: "contact.html",
    linkText: "Start a foster conversation"
  },
  {
    id: "volunteer",
    label: "I want to volunteer",
    title: "Your time can make rescue work possible.",
    text: "Choose from enrichment, transport, community events, or administrative support based on your schedule and skills.",
    link: "contact.html",
    linkText: "Share your volunteer interests"
  },
  {
    id: "donate",
    label: "I want to donate or partner",
    title: "Community support helps animals receive care.",
    text: "Donations and local partnerships help provide food, supplies, veterinary care, and safe temporary housing.",
    link: "contact.html",
    linkText: "Connect with our team"
  }
];

const roleDetails = {
  enrichment: "Support walks, play, socialization, and calm interaction under staff guidance.",
  transport: "Help animals travel safely to veterinary appointments, foster homes, or adoption events.",
  events: "Welcome visitors and share clear information about adoption and fostering at community events.",
  administrative: "Assist with records, outreach, supply organization, or other behind-the-scenes tasks."
};

function getElement(id) {
  return document.getElementById(id);
}

function renderHelpRecommendation(option) {
  const result = getElement("help-result");
  if (!result) return;

  result.innerHTML = "";
  const heading = document.createElement("h3");
  heading.textContent = option.title;
  const paragraph = document.createElement("p");
  paragraph.textContent = option.text;
  const link = document.createElement("a");
  link.href = option.link;
  link.textContent = option.linkText;
  result.append(heading, paragraph, link);
  result.hidden = false;
}

function saveHelpChoice(choice) {
  localStorage.setItem("tcarHelpChoice", choice);
}

function loadHelpChoice() {
  const savedChoice = localStorage.getItem("tcarHelpChoice");
  const selector = getElement("help-choice");
  if (!selector || !savedChoice) return;

  const savedOption = helpOptions.find((option) => option.id === savedChoice);
  if (savedOption) {
    selector.value = savedChoice;
    renderHelpRecommendation(savedOption);
    const savedNote = getElement("saved-choice-note");
    if (savedNote) savedNote.textContent = "Your previous interest has been restored from this browser.";
  }
}

function setupHelpSelector() {
  const selector = getElement("help-choice");
  const button = getElement("help-button");
  if (!selector || !button) return;

  button.addEventListener("click", () => {
    const selectedOption = helpOptions.find((option) => option.id === selector.value);
    if (!selectedOption) {
      getElement("help-result").textContent = "Please choose an interest so we can suggest a next step.";
      getElement("help-result").hidden = false;
      return;
    }

    saveHelpChoice(selectedOption.id);
    renderHelpRecommendation(selectedOption);
    const savedNote = getElement("saved-choice-note");
    if (savedNote) savedNote.textContent = "Saved in this browser so your choice can be restored later.";
  });

  loadHelpChoice();
}

function setupRoleDetails() {
  const roleButtons = document.querySelectorAll("[data-role]");
  const roleResult = getElement("role-result");
  if (!roleButtons.length || !roleResult) return;

  roleButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const role = button.dataset.role;
      roleResult.textContent = roleDetails[role] || "Choose a role to learn more.";
      roleResult.hidden = false;
    });
  });
}

function showFieldError(field, message) {
  const error = getElement(`${field.id}-error`);
  field.setAttribute("aria-invalid", "true");
  if (error) error.textContent = message;
}

function clearFieldError(field) {
  const error = getElement(`${field.id}-error`);
  field.removeAttribute("aria-invalid");
  if (error) error.textContent = "";
}

function validateName(name) {
  if (name.value.trim().length < 2) {
    showFieldError(name, "Please enter your name using at least two characters.");
    return false;
  }
  clearFieldError(name);
  return true;
}

function validateEmail(email) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email.value.trim())) {
    showFieldError(email, "Please enter a valid email address, such as name@example.com.");
    return false;
  }
  clearFieldError(email);
  return true;
}

function validateRequiredText(field, label) {
  if (field.value.trim().length < 10) {
    showFieldError(field, `${label} must contain at least 10 characters.`);
    return false;
  }
  clearFieldError(field);
  return true;
}

function saveContactPreference(name, interest) {
  localStorage.setItem("tcarContactPreference", JSON.stringify({ name, interest }));
}

function loadContactPreference() {
  const storedPreference = localStorage.getItem("tcarContactPreference");
  if (!storedPreference) return;

  try {
    const preference = JSON.parse(storedPreference);
    const name = getElement("name");
    const interest = getElement("interest");
    const note = getElement("contact-storage-note");
    if (name && preference.name) name.value = preference.name;
    if (interest && preference.interest) interest.value = preference.interest;
    if (note) note.textContent = "Your name and interest were restored from your previous visit.";
  } catch (error) {
    localStorage.removeItem("tcarContactPreference");
  }
}

function setupContactForm() {
  const form = getElement("interest-form");
  if (!form) return;

  const name = getElement("name");
  const email = getElement("email");
  const experience = getElement("experience");
  const message = getElement("message");
  const status = getElement("form-status");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const validName = validateName(name);
    const validEmail = validateEmail(email);
    const validExperience = validateRequiredText(experience, "Pet experience");
    const validMessage = validateRequiredText(message, "Your message");

    if (!validName || !validEmail || !validExperience || !validMessage || !form.checkValidity()) {
      status.textContent = "Please correct the highlighted fields before sending your interest.";
      status.className = "form-status error-status";
      return;
    }

    saveContactPreference(name.value.trim(), getElement("interest").value);
    status.textContent = "Thank you. Your interest is ready to be sent to a rescue coordinator.";
    status.className = "form-status success-status";
  });

  [name, email, experience, message].forEach((field) => {
    field.addEventListener("input", () => clearFieldError(field));
  });

  loadContactPreference();
}

document.addEventListener("DOMContentLoaded", () => {
  setupHelpSelector();
  setupRoleDetails();
  setupContactForm();
});
