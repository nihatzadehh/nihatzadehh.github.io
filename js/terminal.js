"use strict";

const HOME_DATA = window.PORTFOLIO_HOME_DATA || {};
const ABOUT_DATA = window.PORTFOLIO_ABOUT_DATA || {};
const PROJECTS_DATA = window.PORTFOLIO_PROJECTS_DATA || [];

const PROJECT_README = PROJECTS_DATA.length
  ? [
      "# Projects",
      "",
      ...PROJECTS_DATA.flatMap((project) => [
        `## ${project.title}`,
        project.summary,
        `Key takeaway: ${project.takeaway}`,
        "",
      ]),
      "Try `goto projects` to view the project cards.",
    ].join("\n")
  : "Try `goto projects` to view the project cards.";

const TERMINAL_CONFIG = {
  user: "visitor",
  host: "nihat",
  bio: HOME_DATA.bio || "I am Nihat Mammadzada, a Computer Engineering student.",
  university: HOME_DATA.university || "ADA University",
  focus: HOME_DATA.focus || "Cybersecurity / Systems / DevOps",
  shell: HOME_DATA.shell || "bash",
  location: HOME_DATA.location || "Baku",
  skills: ABOUT_DATA.skills || {
    focus: [],
    technologies: [],
  },
  files: {
    "about.txt": ABOUT_DATA.intro || "",
    "projects/readme.md": PROJECT_README,
    ".secret": "My steam account's password: ",
  },
  commands: {
    help: "List available commands",
    whoami: "Show a short developer bio",
    neofetch: "Show portfolio system information",
    ls: "List virtual files and directories",
    cat: "Read a virtual file",
    cd: "Change between home and projects",
    pwd: "Print the current virtual directory",
    goto: "Scroll to home, about, or projects",
    clear: "Clear the terminal output",
  },
};

const TERMINAL_COMMAND_NAMES = Object.keys(TERMINAL_CONFIG.commands);
const TERMINAL_FILE_PATHS = [
  "about.txt",
  "skills.json",
  "projects/readme.md",
  ".secret",
];

document.addEventListener("DOMContentLoaded", () => {
  const terminal = document.querySelector("[data-terminal]");
  const form = terminal && terminal.querySelector("[data-terminal-form]");
  const input = terminal && terminal.querySelector(".terminal-input");
  const prompt = terminal && terminal.querySelector("[data-terminal-prompt]");
  const output = terminal && terminal.querySelector("[data-terminal-output]");

  if (!terminal) {
    console.error("Interactive terminal container was not found.");
    return;
  }

  if (!form || !input || !prompt || !output) {
    console.error("Interactive terminal is missing required input or output elements.");
    return;
  }

  let currentDirectory = "~";
  let commandHistory = [];
  let historyIndex = 0;
  let historyDraft = "";

  function setInputValue(value) {
    input.value = value;
    input.style.setProperty("--terminal-input-length", String(Math.max(value.length, 1)));
  }

  function updatePrompt() {
    prompt.textContent = `${TERMINAL_CONFIG.user}@${TERMINAL_CONFIG.host}:${currentDirectory}$`;
  }

  function appendLine(text, className) {
    const line = document.createElement("div");
    line.className = `terminal-line ${className || ""}`.trim();
    line.textContent = text;
    output.append(line);
    output.scrollTop = output.scrollHeight;
  }

  function clearOutput() {
    output.replaceChildren();
    output.scrollTop = 0;
  }

  function normalizePath(path, baseDirectory) {
    let pathParts;
    if (path === "~" || path.startsWith("~/")) {
      pathParts = path.slice(1).split("/").filter(Boolean);
    } else if (path.startsWith("/home/visitor")) {
      pathParts = path.slice("/home/visitor".length).split("/").filter(Boolean);
    } else if (path.startsWith("/")) {
      return null;
    } else {
      pathParts = (baseDirectory === "~" ? [] : ["projects"])
        .concat(path.split("/").filter(Boolean));
    }

    const normalized = [];
    for (const part of pathParts) {
      if (part === ".") {
        continue;
      }
      if (part === "..") {
        if (normalized.length === 0) {
          return null;
        }
        normalized.pop();
      } else {
        normalized.push(part);
      }
    }

    return normalized.length === 0 ? "~" : `~/${normalized.join("/")}`;
  }

  function getFilesForDirectory(directory) {
    if (directory === "~") {
      return ["about.txt", "skills.json", "projects/", ".secret"];
    }
    if (directory === "~/projects") {
      return ["readme.md"];
    }
    return null;
  }

  function getFileContent(requestedPath) {
    const resolvedPath = normalizePath(requestedPath, currentDirectory);
    if (!resolvedPath) {
      return null;
    }

    if (resolvedPath === "~/skills.json") {
      return JSON.stringify(TERMINAL_CONFIG.skills, null, 2);
    }

    if (resolvedPath === "~/about.txt") {
      return TERMINAL_CONFIG.files["about.txt"];
    }
    if (resolvedPath === "~/projects/readme.md") {
      return TERMINAL_CONFIG.files["projects/readme.md"];
    }
    if (resolvedPath === "~/.secret") {
      return TERMINAL_CONFIG.files[".secret"];
    }
    return null;
  }

  function renderHelp() {
    return Object.entries(TERMINAL_CONFIG.commands)
      .map(([command, description]) => `${command.padEnd(10)} ${description}`)
      .join("\n");
  }

  function renderNeofetch() {
    const art = [
      "      .--.      ",
      "     |o_o |     ",
      "     |:_/ |     ",
      "    //   \\ \\    ",
      "   (|     | )   ",
      "  /'\\_   _/`\\   ",
      "  \\___)=(___/   ",
    ];
    const details = [
      `${TERMINAL_CONFIG.user}@${TERMINAL_CONFIG.host}`,
      "-------------------------",
      `User: ${TERMINAL_CONFIG.user}`,
      `University: ${TERMINAL_CONFIG.university}`,
      `Focus: ${TERMINAL_CONFIG.focus}`,
      `Shell: ${TERMINAL_CONFIG.shell}`,
      `Location: ${TERMINAL_CONFIG.location}`,
    ];

    if (window.matchMedia("(max-width: 480px)").matches) {
      return `${art.join("\n")}\n\n${details.join("\n")}`;
    }

    return Array.from({ length: Math.max(art.length, details.length) }, (_, index) =>
      `${(art[index] || "").padEnd(25)}${details[index] || ""}`,
    ).join("\n");
  }

  function parseCommand(line) {
    return line.match(/"([^"]*)"|'([^']*)'|(\S+)/g)
      ?.map((part) => part.replace(/^["']|["']$/g, "")) || [];
  }

  function executeCommand(line) {
    const [command, ...args] = parseCommand(line);
    if (!command) {
      return;
    }

    if (command === "clear") {
      clearOutput();
      return;
    }

    appendLine(`${prompt.textContent} ${line}`, "terminal-command-line");

    switch (command) {
      case "help":
        appendLine(renderHelp(), "terminal-result");
        break;
      case "whoami":
        appendLine(TERMINAL_CONFIG.bio, "terminal-result");
        break;
      case "neofetch":
        appendLine(renderNeofetch(), "terminal-result terminal-neofetch");
        break;
      case "ls": {
        if (args.length > 1 || (args.length === 1 && args[0] !== "-la" && args[0] !== "-a")) {
          appendLine("Usage: ls [-la]", "terminal-error");
          break;
        }

        const files = getFilesForDirectory(currentDirectory);
        const visibleFiles = args.length === 0
          ? files.filter((file) => !file.startsWith("."))
          : [".", "..", ...files];
        appendLine(visibleFiles.join("    "), "terminal-result");
        break;
      }
      case "cat": {
        if (args.length !== 1) {
          appendLine("Usage: cat <filename>", "terminal-error");
          break;
        }
        const fileContent = getFileContent(args[0]);
        appendLine(
          fileContent === null
            ? `cat: ${args[0]}: No such file or directory`
            : fileContent,
          fileContent === null ? "terminal-error" : "terminal-result",
        );
        break;
      }
      case "cd": {
        if (args.length > 1) {
          appendLine("Usage: cd [directory]", "terminal-error");
          break;
        }

        const destination = normalizePath(args[0] || "~", currentDirectory);
        if (destination !== "~" && destination !== "~/projects") {
          appendLine(`bash: cd: ${args[0] || ""}: No such file or directory`, "terminal-error");
          break;
        }
        currentDirectory = destination;
        updatePrompt();
        break;
      }
      case "pwd":
        appendLine(
          currentDirectory === "~" ? "/home/visitor" : "/home/visitor/projects",
          "terminal-result",
        );
        break;
      case "goto": {
        const sectionName = args[0] && args[0].replace(/^#/, "").toLowerCase();
        const section = sectionName && document.getElementById(sectionName);
        if (args.length !== 1 || !["home", "about", "projects"].includes(sectionName) || !section) {
          appendLine("Usage: goto <home|about|projects>", "terminal-error");
          break;
        }
        section.scrollIntoView({ behavior: "smooth", block: "start" });
        history.replaceState(null, "", `#${sectionName}`);
        break;
      }
      default:
        appendLine(`bash: ${command}: command not found`, "terminal-error");
    }
  }

  function getCompletions(line) {
    const trailingSpace = /\s$/.test(line);
    const parts = line.trimStart().split(/\s+/);
    const command = parts[0] || "";

    if (parts.length === 1 && !trailingSpace) {
      return TERMINAL_COMMAND_NAMES
        .filter((name) => name.startsWith(command))
        .map((name) => name);
    }

    const argumentPrefix = trailingSpace ? "" : parts[parts.length - 1];
    const prefix = trailingSpace ? line : `${parts.slice(0, -1).join(" ")} `;
    let candidates = [];

    if (command === "cat") {
      candidates = currentDirectory === "~"
        ? TERMINAL_FILE_PATHS
        : ["readme.md", "../about.txt", "../skills.json", "../.secret"];
    } else if (command === "cd") {
      candidates = currentDirectory === "~"
        ? ["~", "projects", "projects/"]
        : ["~", ".."];
    } else if (command === "goto") {
      candidates = ["home", "about", "projects"];
    }

    return candidates
      .filter((candidate) => candidate.startsWith(argumentPrefix))
      .map((candidate) => `${prefix}${candidate}`);
  }

  function handleCompletion() {
    const completions = getCompletions(input.value);
    if (completions.length === 0) {
      return;
    }

    if (completions.length === 1) {
      setInputValue(completions[0]);
      return;
    }

    const currentValue = input.value;
    const commonPrefix = completions.reduce((prefix, candidate) => {
      let index = 0;
      while (
        index < prefix.length &&
        index < candidate.length &&
        prefix[index] === candidate[index]
      ) {
        index += 1;
      }
      return prefix.slice(0, index);
    });

    if (commonPrefix.length > currentValue.length) {
      setInputValue(commonPrefix);
    }
    appendLine(completions.join("    "), "terminal-result terminal-completions");
  }

  terminal.addEventListener("click", () => input.focus());

  function dispatchTerminalScrollState(active) {
    window.dispatchEvent(new CustomEvent(
      active ? "terminal-scroll-start" : "terminal-scroll-end",
    ));
  }

  terminal.addEventListener("wheel", (event) => {
    const outputCanScroll = output.scrollHeight > output.clientHeight + 1;
    const delta = event.deltaMode === 1
      ? event.deltaY * 16
      : event.deltaMode === 2
        ? event.deltaY * output.clientHeight
        : event.deltaY;

    dispatchTerminalScrollState(true);
    event.preventDefault();
    event.stopPropagation();

    if (outputCanScroll) {
      output.scrollTop += delta;
    }

    dispatchTerminalScrollState(false);
  }, { passive: false });

  let terminalTouchY = null;

  terminal.addEventListener("touchstart", (event) => {
    const touch = event.touches[0];
    terminalTouchY = touch ? touch.clientY : null;
  }, { passive: true });

  terminal.addEventListener("touchmove", (event) => {
    const touch = event.touches[0];
    if (!touch || terminalTouchY === null) {
      return;
    }

    dispatchTerminalScrollState(true);
    event.preventDefault();
    event.stopPropagation();
    output.scrollTop += terminalTouchY - touch.clientY;
    terminalTouchY = touch.clientY;
  }, { passive: false });

  terminal.addEventListener("touchend", () => {
    terminalTouchY = null;
    dispatchTerminalScrollState(false);
  }, { passive: true });

  input.addEventListener("input", () => {
    input.style.setProperty(
      "--terminal-input-length",
      String(Math.max(input.value.length, 1)),
    );
    historyIndex = commandHistory.length;
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const commandLine = input.value.trim();

    if (commandLine) {
      if (commandHistory[commandHistory.length - 1] !== commandLine) {
        commandHistory.push(commandLine);
      }
      historyIndex = commandHistory.length;
      historyDraft = "";
      executeCommand(commandLine);
    } else {
      appendLine(prompt.textContent, "terminal-command-line");
    }

    setInputValue("");
    input.focus();
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (commandHistory.length > 0) {
        if (historyIndex === commandHistory.length) {
          historyDraft = input.value;
        }
        historyIndex = Math.max(0, historyIndex - 1);
        setInputValue(commandHistory[historyIndex]);
      }
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      if (historyIndex < commandHistory.length) {
        historyIndex += 1;
        setInputValue(
          historyIndex === commandHistory.length
            ? historyDraft
            : commandHistory[historyIndex],
        );
      }
    } else if (event.key === "Tab") {
      event.preventDefault();
      handleCompletion();
    }
  });

  updatePrompt();
  setInputValue("");
});
