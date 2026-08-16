const CONFIG = {
  github: "https://github.com/Hankkk111",
  linkedin: "",
  resume: "resume.pdf",
  classBellRepo: "https://github.com/Hankkk111/class-bell",
};

function applyConfig() {
  const setLink = (id, url) => {
    const el = document.getElementById(id);
    if (el) el.href = url;
  };

  setLink("githubLink", CONFIG.github);
  setLink("githubLink2", CONFIG.github);
  setLink("projectsGithub", CONFIG.github);
  setLink("resumeLink", CONFIG.resume);

  const linkedinEl = document.getElementById("linkedinLink");
  if (!CONFIG.linkedin) {
    if (linkedinEl) linkedinEl.style.display = "none";
  } else {
    setLink("linkedinLink", CONFIG.linkedin);
    const linkedinValue = document.querySelector("#linkedinLink .contact-value");
    if (linkedinValue) {
      linkedinValue.textContent = CONFIG.linkedin.replace("https://www.linkedin.com/in/", "linkedin.com/in/");
    }
  }

  const githubValue = document.querySelector("#githubLink2 .contact-value");
  if (githubValue) {
    githubValue.textContent = CONFIG.github.replace("https://github.com/", "github.com/");
  }

  const repoLinks = document.querySelectorAll(".project-link");
  if (repoLinks[0]) {
    repoLinks[0].href = CONFIG.classBellRepo || CONFIG.github;
  }
}

applyConfig();

function pulseAnimation() {
  const path = document.getElementById("pulsePath");
  if (!path) return;
  path.style.strokeDasharray = "1400";
  path.style.strokeDashoffset = "1400";
  path.getBoundingClientRect();
  path.style.transition = "stroke-dashoffset 2.2s ease-out";
  path.style.strokeDashoffset = "0";
}
window.addEventListener("load", pulseAnimation);

const navbar = document.querySelector(".navbar");
window.addEventListener("scroll", () => {
  navbar.style.boxShadow = window.scrollY > 8
    ? "0 2px 14px -8px rgba(11,30,45,0.25)"
    : "none";
});
