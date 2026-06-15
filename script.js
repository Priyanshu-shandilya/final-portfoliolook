class TerminalResume {
  constructor() {
    this.output = document.getElementById("output");
    this.input = document.getElementById("command-input");
    this.terminal = document.querySelector(".terminal");
    this.terminalContainer = document.querySelector(".terminal-container");
    this.contextMenu = document.querySelector(".context-menu");

    this.terminals = [{ input: this.input, history: [], historyIndex: -1 }];
    this.activeTerminal = 0;
    this.currentTheme = localStorage.getItem("theme") || "default";

    this.themeModal = document.getElementById("theme-modal");
    this.projectsModal = document.getElementById("projects-modal");
    this.skillsModal = document.getElementById("skills-modal");
    this.themeToggle = document.getElementById("theme-toggle");

    this.projects = [];
    this.skills = {};

    this.setupEventListeners();
    this.loadProjects();
    this.loadSkills();
    this.init();
  }

  init() {
    this.handleThemeChange(this.currentTheme);

    document.querySelectorAll(".close-button").forEach((button) => {
      button.addEventListener("click", () => {
        this.closeModal(button.closest(".modal"));
      });
    });

    if (this.themeToggle) {
      this.themeToggle.addEventListener("click", () => {
        this.showModal(this.themeModal);
      });
    }

    const languageToggle = document.getElementById("language-toggle");
    if (languageToggle && languageToggle.parentElement) {
      languageToggle.parentElement.style.display = "none";
    }

    document.querySelectorAll(".theme-option").forEach((option) => {
      option.addEventListener("click", () => {
        this.handleThemeChange(option.dataset.theme);
      });
    });

    this.printWelcomeMessage();
    this.input.focus();
  }

  setupEventListeners() {
    this.terminalContainer.addEventListener("click", (e) => {
      const terminalContent = e.target.closest(".terminal-content");
      if (terminalContent) {
        const input = terminalContent.querySelector("input");
        if (input) input.focus();
      }
    });

    this.setupInputHandlers(this.input);
  }

  setupInputHandlers(inputElement) {
    inputElement.addEventListener("keydown", (e) => {
      const terminal = this.terminals.find((t) => t.input === inputElement);
      if (!terminal) return;

      if (e.key === "Enter") {
        this.handleCommand(inputElement);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        this.navigateHistory("up", terminal);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        this.navigateHistory("down", terminal);
      } else if (e.key === "Tab") {
        e.preventDefault();
        this.handleTabCompletion(inputElement);
      } else if (e.key === "l" && e.ctrlKey) {
        e.preventDefault();
        const outputElement = inputElement
          .closest(".terminal-content")
          .querySelector("[id^='output']");
        outputElement.innerHTML = "";
        this.printWelcomeMessage(outputElement);
      }
    });
  }

  handleTabCompletion(inputElement) {
    const currentInput = inputElement.value.toLowerCase().trim();

    const commands = [
      "help",
      "about",
      "skills",
      "experience",
      "education",
      "contact",
      "clear",
      "projects",
      "skills-visual",
      "matrix",
      "stop-matrix",
      "calc",
      "calculate",
      "pdf",
      "linkedin-cover",
    ];

    const matches = commands.filter((cmd) => cmd.startsWith(currentInput));

    if (matches.length === 1) {
      inputElement.value = matches[0];
    } else if (matches.length > 1 && currentInput) {
      const outputElement = inputElement
        .closest(".terminal-content")
        .querySelector("[id^='output']");
      this.printToOutput(
        outputElement,
        `\nPossible commands:\n${matches.join("  ")}`,
        "info"
      );
    }
  }

  navigateHistory(direction, terminal) {
    if (
      direction === "up" &&
      terminal.historyIndex < terminal.history.length - 1
    ) {
      terminal.historyIndex++;
    } else if (direction === "down" && terminal.historyIndex > -1) {
      terminal.historyIndex--;
    }

    if (
      terminal.historyIndex >= 0 &&
      terminal.historyIndex < terminal.history.length
    ) {
      terminal.input.value =
        terminal.history[terminal.history.length - 1 - terminal.historyIndex];
    } else {
      terminal.input.value = "";
    }
  }

  handleCommand(inputElement) {
    const terminal = this.terminals.find((t) => t.input === inputElement);
    if (!terminal) return;

    const command = inputElement.value.trim().toLowerCase();
    const outputElement = inputElement
      .closest(".terminal-content")
      .querySelector("[id^='output']");

    this.printToOutput(outputElement, `➜ ${command}`, "command");

    if (command) {
      terminal.history.push(command);
    }

    terminal.historyIndex = -1;
    inputElement.value = "";

    const [cmd, ...args] = command.split(" ");

    switch (cmd) {
      case "help":
        this.showHelp(outputElement);
        break;
      case "about":
        this.showAbout(outputElement);
        break;
      case "experience":
        this.showExperience(outputElement);
        break;
      case "education":
        this.showEducation(outputElement);
        break;
      case "skills":
        this.showSkills(outputElement);
        break;
      case "contact":
        this.showContact(outputElement);
        break;
      case "projects":
        this.showProjects();
        break;
      case "skills-visual":
        this.showSkillsVisualization();
        break;
      case "clear":
        outputElement.innerHTML = "";
        this.printWelcomeMessage(outputElement);
        break;
      case "matrix":
        this.startMatrixEffect(outputElement);
        break;
      case "stop-matrix":
        this.stopMatrixEffect();
        this.printToOutput(outputElement, "Matrix effect stopped.", "info");
        break;
      case "calc":
      case "calculate":
        this.calculate(args.join(" "), outputElement);
        break;
      case "pdf":
        this.generatePDF(outputElement);
        break;
      case "linkedin-cover":
        this.generateLinkedInCover(outputElement);
        break;
      case "":
        break;
      default:
        this.printToOutput(
          outputElement,
          `Command not found: ${command}. Type 'help' for available commands.`,
          "error"
        );
    }

    this.scrollToBottom(outputElement.closest(".terminal-content"));
  }

  printWelcomeMessage(outputElement = this.output) {
    const asciiArt = `██████╗ ██████╗ ██╗██╗   ██╗ █████╗ ███╗   ██╗███████╗██╗  ██╗██╗   ██╗
██╔══██╗██╔══██╗██║╚██╗ ██╔╝██╔══██╗████╗  ██║██╔════╝██║  ██║╚██╗ ██╔╝
██████╔╝██████╔╝██║ ╚████╔╝ ███████║██╔██╗ ██║███████╗███████║ ╚████╔╝
██╔═══╝ ██╔══██╗██║  ╚██╔╝  ██╔══██║██║╚██╗██║╚════██║██╔══██║  ╚██╔╝
██║     ██║  ██║██║   ██║   ██║  ██║██║ ╚████║███████║██║  ██║   ██║
╚═╝     ╚═╝  ╚═╝╚═╝   ╚═╝   ╚═╝  ╚═╝╚═╝  ╚═══╝╚══════╝╚═╝  ╚═╝   ╚═╝`;

    const divider = "────────────────────────────────────────────────────────";

    const welcome =
      this.wrapWithColor(asciiArt + "\n", "#d4843e") +
      this.wrapWithColor(divider + "\n", "#555555") +
      this.wrapWithColor("              Interactive Terminal Resume\n", "#888888") +
      this.wrapWithColor(
        "     Pre-Final Year B.Tech CSE • Full Stack Developer • Frontend Developer\n",
        "#666666"
      ) +
      this.wrapWithColor(divider + "\n\n", "#555555") +
      this.wrapWithColor("Type ", "#666666") +
      this.wrapWithColor("'help'", "#87af87") +
      this.wrapWithColor(" to see available commands\n", "#666666") +
      this.wrapWithColor("Press ", "#666666") +
      this.wrapWithColor("'tab'", "#87af87") +
      this.wrapWithColor(" to auto-complete commands", "#666666");

    const div = document.createElement("div");
    div.innerHTML = welcome;
    outputElement.appendChild(div);
  }

  showHelp(outputElement = this.output) {
    const help = `
${this.wrapWithColor("🚀 Available Commands", "#ffff00")}

${this.wrapWithColor("Main Commands:", "#00ffff")}
• ${this.wrapWithColor("about", "#98fb98")}       Display my professional summary
• ${this.wrapWithColor("skills", "#98fb98")}      View my technical skills
• ${this.wrapWithColor("experience", "#98fb98")}  Show my experience
• ${this.wrapWithColor("education", "#98fb98")}   View my education
• ${this.wrapWithColor("contact", "#98fb98")}     Get my contact details
• ${this.wrapWithColor("clear", "#98fb98")}       Clear terminal screen

${this.wrapWithColor("Utility Commands:", "#00ffff")}
• ${this.wrapWithColor("projects", "#98fb98")}        View my project showcase
• ${this.wrapWithColor("skills-visual", "#98fb98")}  Show skills visualization
• ${this.wrapWithColor("matrix", "#98fb98")}          Start Matrix effect
• ${this.wrapWithColor("stop-matrix", "#98fb98")}     Stop Matrix effect
• ${this.wrapWithColor("calc", "#98fb98")}            Calculate expression
• ${this.wrapWithColor("pdf", "#98fb98")}             Download resume as PDF
• ${this.wrapWithColor("linkedin-cover", "#98fb98")}  Generate LinkedIn cover
`;

    const div = document.createElement("div");
    div.innerHTML = help;
    outputElement.appendChild(div);
  }

  showAbout(outputElement = this.output) {
    const about = `
${this.wrapWithColor("✨ About Me", "#ff8c00")}

${this.wrapWithColor("┌──────────────────────────────────────────────────────────────┐", "#ff8c00")}
${this.wrapWithColor("│", "#ff8c00")} ${this.wrapWithColor("Priyanshu Shandilya", "#ffffff")}
${this.wrapWithColor("│", "#ff8c00")} ${this.wrapWithColor("Pre-Final Year B.Tech CSE Student at DIT University, Dehradun.", "#ffffff")}
${this.wrapWithColor("└──────────────────────────────────────────────────────────────┘", "#ff8c00")}

${this.wrapWithColor("⚡ Profile", "#ff8c00")}
   Full Stack Developer focused on building scalable and responsive web apps.

${this.wrapWithColor("⚡ Tech Interest", "#ff8c00")}
   React.js, Node.js, Express.js, MongoDB, REST APIs, Cloud and Open Source.

${this.wrapWithColor("⚡ Goal", "#ff8c00")}
   Actively looking for Software Development and Frontend Engineering internships.

${this.wrapWithColor("⚡ Strengths", "#ff8c00")}
   Clean UI, responsive design, API integration, problem solving and fast learning.
`;

    const div = document.createElement("div");
    div.innerHTML = about;
    outputElement.appendChild(div);
  }

  showExperience(outputElement = this.output) {
    const experience = `
${this.wrapWithColor("💼 Experience", "#ffff00")}

${this.wrapWithColor("FLYRANK AI | Frontend Developer Intern", "#00ffff")}
${this.wrapWithColor("June 2026 - Present", "#ffffff")}

• Developed responsive and user-friendly web interfaces using React.js.
• Built reusable frontend components for better scalability.
• Improved UI/UX and application performance.
• Collaborated on production-ready frontend features.

${this.wrapWithColor("Technologies:", "#00ffff")}
React.js, JavaScript, HTML, CSS, Tailwind CSS, Git, GitHub


${this.wrapWithColor("DIT UNIVERSITY | Postman API Expert", "#00ffff")}

• Worked on API testing, documentation and backend integration workflows.
• Created API collections and tested REST endpoints using Postman.
• Improved understanding of request-response flow, JSON and authentication.

${this.wrapWithColor("Technologies:", "#00ffff")}
Postman, REST APIs, JSON, API Testing


${this.wrapWithColor("GOOGLE CLOUD FACILITATOR", "#00ffff")}

• Participated in Google Cloud learning challenges.
• Explored cloud services, deployment concepts and cloud architecture.
• Gained hands-on experience with Google Cloud tools.

${this.wrapWithColor("Technologies:", "#00ffff")}
Google Cloud Platform, Cloud Storage, Compute Engine


${this.wrapWithColor("GSSoC | Open Source Contributor", "#00ffff")}

• Participated in GirlScript Summer of Code.
• Contributed to open-source projects using Git and GitHub.
• Worked with issues, pull requests and collaborative development.

${this.wrapWithColor("Technologies:", "#00ffff")}
Git, GitHub, Open Source, Pull Requests
`;

    const div = document.createElement("div");
    div.innerHTML = experience;
    outputElement.appendChild(div);
  }

  showEducation(outputElement = this.output) {
    const education = `
${this.wrapWithColor("🎓 Education", "#ff8c00")}

${this.wrapWithColor("┌─────────────────────────────────────────────┐", "#ff8c00")}
${this.wrapWithColor("│", "#ff8c00")} ${this.wrapWithColor("B.Tech Computer Science Engineering", "#ffffff")}
${this.wrapWithColor("└─────────────────────────────────────────────┘", "#ff8c00")}

${this.wrapWithColor("🏛️ Institution:", "#ff8c00")} DIT University
${this.wrapWithColor("📍 Location:", "#ff8c00")} Dehradun, Uttarakhand
${this.wrapWithColor("📌 Status:", "#ff8c00")} Pre-Final Year B.Tech CSE Student

${this.wrapWithColor("Focus Areas:", "#00ffff")}
Data Structures, Web Development, Full Stack Development, APIs and Cloud Computing
`;

    const div = document.createElement("div");
    div.innerHTML = education;
    outputElement.appendChild(div);
  }

  showSkills(outputElement = this.output) {
    const skills = `
${this.wrapWithColor("🛠️ Technical Skills", "#ffff00")}

${this.wrapWithColor("Programming Languages", "#00ffff")}
• Java
• JavaScript
• Python

${this.wrapWithColor("Frontend", "#00ffff")}
• React.js
• Next.js
• HTML
• CSS
• Tailwind CSS
• Framer Motion

${this.wrapWithColor("Backend", "#00ffff")}
• Node.js
• Express.js
• REST APIs
• JWT Authentication

${this.wrapWithColor("Databases", "#00ffff")}
• MongoDB
• MySQL
• Firebase

${this.wrapWithColor("Tools & Platforms", "#00ffff")}
• Git
• GitHub
• Postman
• Docker
• AWS
• Google Cloud
• Vercel
• Render

${this.wrapWithColor("Other", "#00ffff")}
• Redux
• GraphQL
• Chart.js
• Problem Solving
`;

    const div = document.createElement("div");
    div.innerHTML = skills;
    outputElement.appendChild(div);
  }

  showContact(outputElement = this.output) {
    const contact = `
${this.wrapWithColor("📫 Contact Information", "#ff8c00")}

${this.wrapWithColor("Email:", "#ff8c00")}
<a href="mailto:priyanshucoder57@gmail.com" target="_blank" style="color:#ffffff;text-decoration:none;">priyanshucoder57@gmail.com</a>

${this.wrapWithColor("Portfolio:", "#ff8c00")}
<a href="https://personal-portfolio-sigma-hazel.vercel.app/" target="_blank" style="color:#ffffff;text-decoration:none;">personal-portfolio-sigma-hazel.vercel.app</a>

${this.wrapWithColor("GitHub:", "#ff8c00")}
<a href="https://github.com/Priyanshu-shandilya" target="_blank" style="color:#ffffff;text-decoration:none;">github.com/Priyanshu-shandilya</a>

${this.wrapWithColor("LinkedIn:", "#ff8c00")}
<a href="https://www.linkedin.com/in/priyanshu-shandilya-a321b131b/" target="_blank" style="color:#ffffff;text-decoration:none;">linkedin.com/in/priyanshu-shandilya-a321b131b</a>

${this.wrapWithColor("Open to:", "#00ffff")}
Software Development Internship • Frontend Developer Internship • Full Stack Internship
`;

    const div = document.createElement("div");
    div.innerHTML = contact;
    outputElement.appendChild(div);
  }

 loadProjects() {
  this.projects = [
    {
      title: "Pow Care",
      description:
        "A full-stack pet care platform with authentication, appointment management, pet records, and responsive UI.",
      image: "image/pow-care.png",
      technologies: [
        "React",
        "Node.js",
        "Express.js",
        "MongoDB",
        "JWT"
      ],
      demo: "https://pow-connect.pages.dev/login",
      repo: "https://github.com/Priyanshu-shandilya/paw-care"
    },

    {
      title: "Products API",
      description:
        "RESTful API for product management with CRUD operations, MongoDB integration, authentication, and Postman testing.",
      image: "image/products-api.png",
      technologies: [
        "Node.js",
        "Express.js",
        "MongoDB",
        "Postman"
      ],
      demo: "#",
      repo: "#"
    },

    {
      title: "Folia Dashboard",
      description:
        "Modern finance analytics dashboard featuring charts, statistics, responsive design, and admin controls.",
      image: "image/folia-dashboard.png",
      technologies: [
        "React",
        "Chart.js",
        "JavaScript",
        "CSS"
      ],
      demo: "https://folia-dashboard.vercel.app/",
      repo: "#"
    }
  ];
}

  loadSkills() {
    this.skills = {
      frontend: {
        React: 90,
        JavaScript: 88,
        "Tailwind CSS": 85,
        HTML: 95,
        CSS: 90,
      },
      backend: {
        "Node.js": 82,
        "Express.js": 80,
        "REST APIs": 85,
        MongoDB: 82,
      },
      tools: {
        Git: 85,
        GitHub: 88,
        Postman: 90,
        "Google Cloud": 75,
      },
    };
  }

  showProjects() {
    if (!this.projectsModal) return;

    const container = this.projectsModal.querySelector(".projects-container");
    if (!container) return;

    container.innerHTML = this.projects
      .map(
        (project) => `
        <div class="project-card">
          <img src="${project.image}" alt="${project.title}" class="project-image">
          <div class="project-details">
            <h3 class="project-title">${project.title}</h3>
            <p class="project-description">${project.description}</p>
            <div class="project-tech">
              ${project.technologies
                .map((tech) => `<span class="tech-tag">${tech}</span>`)
                .join("")}
            </div>
            <div class="project-links">
              <a href="${project.demo}" class="project-link" target="_blank">Demo</a>
              <a href="${project.repo}" class="project-link" target="_blank">Repository</a>
            </div>
          </div>
        </div>
      `
      )
      .join("");

    this.showModal(this.projectsModal);
  }

  showSkillsVisualization() {
    if (!this.skillsModal) return;

    const container = this.skillsModal.querySelector(".skills-container");
    if (!container) return;

    container.innerHTML = Object.entries(this.skills)
      .map(
        ([category, skills]) => `
        <div class="skill-category">
          <h3 class="skill-category-title">${category}</h3>
          <div class="skill-bars">
            ${Object.entries(skills)
              .map(
                ([skill, level]) => `
                <div class="skill-item">
                  <div class="skill-info">
                    <span class="skill-name">${skill}</span>
                    <span class="skill-level">${level}%</span>
                  </div>
                  <div class="skill-progress">
                    <div class="skill-progress-bar" style="width:${level}%"></div>
                  </div>
                </div>
              `
              )
              .join("")}
          </div>
        </div>
      `
      )
      .join("");

    this.showModal(this.skillsModal);
  }

  calculate(expression, outputElement) {
    if (!expression) {
      this.printToOutput(
        outputElement,
        "Please enter a mathematical expression. Example: calc 10+20",
        "error"
      );
      return;
    }

    try {
      const sanitizedExpression = expression.replace(/[^0-9+\-*/().%\s]/g, "");
      const result = eval(sanitizedExpression);

      if (isNaN(result) || !isFinite(result)) {
        throw new Error("Invalid expression");
      }

      this.printToOutput(
        outputElement,
        `${expression} = ${result}`,
        "info"
      );
    } catch {
      this.printToOutput(outputElement, "Invalid calculation.", "error");
    }
  }

  generatePDF(outputElement) {
    this.printToOutput(
      outputElement,
      "PDF generation is not implemented yet. You can connect this with your resume PDF link.",
      "info"
    );
  }

  generateLinkedInCover(outputElement) {
    const coverContainer = document.createElement("div");
    coverContainer.className = "linkedin-cover-container";
    coverContainer.style.width = "100%";
    coverContainer.style.height = "300px";
    coverContainer.style.position = "relative";
    coverContainer.style.overflow = "hidden";
    coverContainer.style.borderRadius = "8px";
    coverContainer.style.marginTop = "10px";
    coverContainer.style.marginBottom = "20px";
    coverContainer.style.boxShadow = "0 10px 30px rgba(0,0,0,0.4)";
    coverContainer.style.border = "1px solid rgba(255,255,255,0.1)";
    coverContainer.style.backgroundColor = "#1e1e2e";

    coverContainer.innerHTML = `
      <div style="height:30px;background:#282a36;border-bottom:1px solid rgba(255,255,255,0.1);display:flex;align-items:center;padding:0 10px;">
        <div style="display:flex;gap:6px;">
          <span style="width:12px;height:12px;border-radius:50%;background:#ff5f56;display:block;"></span>
          <span style="width:12px;height:12px;border-radius:50%;background:#ffbd2e;display:block;"></span>
          <span style="width:12px;height:12px;border-radius:50%;background:#27c93f;display:block;"></span>
        </div>
        <div style="color:#f8f8f2;font-size:12px;font-family:monospace;margin:0 auto;">
          priyanshu@portfolio: ~/interactive-resume
        </div>
      </div>

      <div style="padding:18px;font-family:monospace;">
       <pre style="color:#d4843e;font-size:12px;line-height:1.1;margin:0;">
██████╗ ██████╗ ██╗██╗   ██╗ █████╗ ███╗   ██╗███████╗██╗  ██╗██╗   ██╗
██╔══██╗██╔══██╗██║╚██╗ ██╔╝██╔══██╗████╗  ██║██╔════╝██║  ██║╚██╗ ██╔╝
██████╔╝██████╔╝██║ ╚████╔╝ ███████║██╔██╗ ██║███████╗███████║ ╚████╔╝
██╔═══╝ ██╔══██╗██║  ╚██╔╝  ██╔══██║██║╚██╗██║╚════██║██╔══██║  ╚██╔╝
██║     ██║  ██║██║   ██║   ██║  ██║██║ ╚████║███████║██║  ██║   ██║
╚═╝     ╚═╝  ╚═╝╚═╝   ╚═╝   ╚═╝  ╚═╝╚═╝  ╚═══╝╚══════╝╚═╝  ╚═╝   ╚═╝

                PRIYANSHU SHANDILYA
</pre>

        <div style="height:1px;background:#555;margin:10px 0;"></div>

        <div style="color:#888;text-align:center;font-size:14px;margin-bottom:6px;">
          Interactive Terminal Resume
        </div>

        <div style="color:#aaa;text-align:center;font-size:12px;margin-bottom:10px;">
          Full Stack Developer • Frontend Developer • Open Source Contributor
        </div>

        <div style="height:1px;background:#555;margin:10px 0;"></div>

        <div style="color:#98fb98;font-size:13px;">➜ help</div>
        <div style="color:#ffff00;font-size:13px;margin-top:10px;">🚀 Available Commands</div>
        <div style="color:#00ffff;font-size:11px;margin-top:8px;">Main Commands:</div>
        <div style="color:#ffffff;font-size:11px;">• about &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Display professional summary</div>
        <div style="color:#ffffff;font-size:11px;">• skills &nbsp;&nbsp;&nbsp;&nbsp; View technical expertise</div>
        <div style="color:#ffffff;font-size:11px;">• experience Show work history</div>

        <div style="position:absolute;bottom:12px;left:0;width:100%;text-align:center;color:#87cefa;font-size:12px;">
          personal-portfolio-sigma-hazel.vercel.app
        </div>
      </div>
    `;

    outputElement.appendChild(coverContainer);
  }

  startMatrixEffect(outputElement) {
    this.stopMatrixEffect();

    const matrixContainer = document.createElement("div");
    matrixContainer.className = "matrix-container";
    matrixContainer.id = "matrix-container";

    const canvas = document.createElement("canvas");
    canvas.id = "matrix-canvas";
    matrixContainer.appendChild(canvas);

    outputElement.appendChild(matrixContainer);

    const ctx = canvas.getContext("2d");
    canvas.width = matrixContainer.offsetWidth || 600;
    canvas.height = 300;

    const characters =
      "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const columns = Math.floor(canvas.width / 20);
    const drops = [];

    for (let i = 0; i < columns; i++) {
      drops[i] = Math.floor(Math.random() * -20);
    }

    this.matrixInterval = setInterval(() => {
      ctx.fillStyle = "rgba(0,0,0,0.05)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "#00ff00";
      ctx.font = "15px monospace";

      for (let i = 0; i < drops.length; i++) {
        const char = characters[Math.floor(Math.random() * characters.length)];
        ctx.fillText(char, i * 20, drops[i] * 20);

        if (drops[i] * 20 > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }

        drops[i]++;
      }
    }, 50);
  }

  stopMatrixEffect() {
    if (this.matrixInterval) {
      clearInterval(this.matrixInterval);
      this.matrixInterval = null;
    }

    const matrixContainer = document.getElementById("matrix-container");
    if (matrixContainer) {
      matrixContainer.remove();
    }
  }

  printToOutput(outputElement, text, className = "") {
    const line = document.createElement("div");
    line.className = className;
    line.style.whiteSpace = "pre-wrap";
    line.style.marginBottom = "0.5rem";

    if (text.includes("<span") || text.includes("<a") || text.includes("<div")) {
      line.innerHTML = text;
    } else {
      line.textContent = text;
    }

    outputElement.appendChild(line);
    this.scrollToBottom(outputElement.closest(".terminal-content"));
  }

  scrollToBottom(terminalContent) {
    if (!terminalContent) return;
    terminalContent.scrollTop = terminalContent.scrollHeight;
  }

  wrapWithColor(text, color) {
    return `<span style="color:${color}">${text}</span>`;
  }

  handleThemeChange(theme) {
    if (this.terminal) {
      this.terminal.className = `terminal theme-${theme}`;
    }

    localStorage.setItem("theme", theme);
    this.currentTheme = theme;

    if (this.themeModal) {
      this.closeModal(this.themeModal);
    }
  }

  showModal(modal) {
    if (modal) modal.classList.add("active");
  }

  closeModal(modal) {
    if (modal) modal.classList.remove("active");
  }
}

new TerminalResume();