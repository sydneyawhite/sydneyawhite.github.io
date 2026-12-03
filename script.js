document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".current-year").forEach((element) => {
    element.textContent = new Date().getFullYear();
  });

  // Additional interactive feature: persistent light/dark theme toggle.
  const themeButtons = document.querySelectorAll(".theme-toggle");
  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "dark") document.body.classList.add("dark-theme");

  themeButtons.forEach((button) => {
    const updateLabel = () => {
      const isDark = document.body.classList.contains("dark-theme");
      button.textContent = isDark ? "☾ Theme" : "☼ Theme";
      button.setAttribute("aria-pressed", String(isDark));
    };
    updateLabel();
    button.addEventListener("click", () => {
      document.body.classList.toggle("dark-theme");
      const theme = document.body.classList.contains("dark-theme") ? "dark" : "light";
      localStorage.setItem("portfolio-theme", theme);
      themeButtons.forEach((otherButton) => {
        otherButton.textContent = theme === "dark" ? "☾ Theme" : "☼ Theme";
        otherButton.setAttribute("aria-pressed", String(theme === "dark"));
      });
    });
  });

  const projectGrid = document.querySelector("#projectGrid");
  if (!projectGrid) return;

  const status = document.querySelector("#projectStatus");
  const error = document.querySelector("#projectError");
  const searchInput = document.querySelector("#projectSearch");
  const filterButtons = [...document.querySelectorAll("[data-filter]")];
  let projects = [];
  let activeCategory = "All";

  const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);

  function renderProjects() {
    const searchTerm = searchInput.value.trim().toLowerCase();
    const filteredProjects = projects.filter((project) => {
      const matchesCategory = activeCategory === "All" || project.category === activeCategory;
      const searchableText = `${project.title} ${project.description} ${project.category} ${project.technologies.join(" ")}`.toLowerCase();
      return matchesCategory && searchableText.includes(searchTerm);
    });

    projectGrid.innerHTML = "";
    status.textContent = `${filteredProjects.length} project${filteredProjects.length === 1 ? "" : "s"} shown`;

    if (filteredProjects.length === 0) {
      projectGrid.innerHTML = '<div class="col-12"><div class="callout">No projects match your filters. Try another category or search term.</div></div>';
      return;
    }

    filteredProjects.forEach((project, index) => {
      const technologyTags = project.technologies
        .map((technology) => `<span class="tech-chip">${escapeHTML(technology)}</span>`)
        .join("");
      const column = document.createElement("div");
      column.className = "col-md-6 col-xl-4";
      column.innerHTML = `
        <article class="project-card">
          <div class="project-topline">
            <span class="project-category">${escapeHTML(project.category)}</span>
            <span class="project-number">${String(index + 1).padStart(2, "0")}</span>
          </div>
          <h2>${escapeHTML(project.title)}</h2>
          <p>${escapeHTML(project.description)}</p>
          <div class="tech-list" aria-label="Technologies used">${technologyTags}</div>
        </article>`;
      projectGrid.appendChild(column);
    });
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.filter;
      filterButtons.forEach((item) => {
        const selected = item === button;
        item.classList.toggle("active", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      renderProjects();
    });
  });

  searchInput.addEventListener("input", renderProjects);

  fetch("projects.json")
    .then((response) => {
      if (!response.ok) throw new Error(`Could not load projects.json (${response.status})`);
      return response.json();
    })
    .then((data) => {
      if (!Array.isArray(data)) throw new Error("Project data should be a JSON array.");
      projects = data.filter((project) =>
        project && typeof project.title === "string" &&
        typeof project.category === "string" &&
        typeof project.description === "string" &&
        Array.isArray(project.technologies)
      );
      renderProjects();
    })
    .catch((fetchError) => {
      console.error("Project loading error:", fetchError);
      status.textContent = "Projects are unavailable.";
      error.classList.remove("d-none");
    });
});
