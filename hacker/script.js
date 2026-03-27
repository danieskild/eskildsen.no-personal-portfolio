const terminal = document.getElementById("terminal");
const buttons = document.querySelectorAll(".action-btn");

let typeQueue = Promise.resolve();
const maxChars = 6000;

const wordBank = [
  "ACCESS",
  "ROOT",
  "NODE",
  "KERNEL",
  "PAYLOAD",
  "SECTOR",
  "TUNNEL",
  "PACKET",
  "VECTOR",
  "ENCRYPT",
  "DECRYPT",
  "PROCESS",
  "BINARY",
  "OVERRIDE",
  "SHELL",
  "PROXY"
];

const modeLabels = {
  breach: "BREACH",
  trace: "TRACE",
  decrypt: "DECRYPT"
};

function randInt(max) {
  return Math.floor(Math.random() * max);
}

function pickWord() {
  return wordBank[randInt(wordBank.length)];
}

function randomHex(length) {
  let out = "";
  const chars = "0123456789ABCDEF";

  for (let i = 0; i < length; i += 1) {
    out += chars[randInt(chars.length)];
  }

  return out;
}

function generateLine(mode) {
  const stamp = new Date().toISOString().slice(11, 19);
  const packetId = `${randomHex(2)}:${randomHex(2)}:${randomHex(2)}`;
  const signal = `${randomHex(4)}-${randomHex(4)}-${randomHex(4)}`;
  const directive = `${pickWord()}_${pickWord()}_${randInt(9999).toString().padStart(4, "0")}`;

  return `[${stamp}] ${modeLabels[mode] || "SYS"} ${packetId} ${signal} ${directive}`;
}

function trimTerminal() {
  if (terminal.textContent.length <= maxChars) {
    return;
  }

  terminal.textContent = terminal.textContent.slice(-maxChars);
}

function typeText(text) {
  const chars = text.split("");

  return new Promise((resolve) => {
    function next() {
      if (!chars.length) {
        trimTerminal();
        terminal.scrollTop = terminal.scrollHeight;
        resolve();
        return;
      }

      terminal.textContent += chars.shift();
      terminal.scrollTop = terminal.scrollHeight;
      setTimeout(next, 5 + randInt(22));
    }

    next();
  });
}

function runMode(mode) {
  const lineCount = 6 + randInt(7);
  let output = `\n$ ${modeLabels[mode] || "SYS"}_SEQUENCE --start\n`;

  for (let i = 0; i < lineCount; i += 1) {
    output += `${generateLine(mode)}\n`;
  }

  output += `$ ${modeLabels[mode] || "SYS"}_SEQUENCE --ok\n`;

  typeQueue = typeQueue.then(() => typeText(output));
}

function runBootSequence() {
  const bootSteps = [
    "$ INIT BIOS EMULATION",
    "$ LOADING SECURE KERNEL IMAGE",
    "$ SYNCING REMOTE NODES",
    "$ ESTABLISHING ENCRYPTED TUNNELS",
    "$ ACCESS VECTOR: READY"
  ];

  let output = "$ SYSTEM READY\n";
  for (let i = 0; i < bootSteps.length; i += 1) {
    output += `${bootSteps[i]}\n`;
  }
  output += "$ PRESS A BUTTON TO EXECUTE\n";

  typeQueue = typeQueue.then(() => typeText(output));
  typeQueue = typeQueue.then(() => typeText("\n$ AUTO DIAGNOSTIC --run\n"));
  typeQueue = typeQueue.then(() => {
    runMode("trace");
  });
}

buttons.forEach((button) => {
  button.addEventListener("click", () => {
    const mode = button.dataset.mode;

    if (mode === "purge") {
      typeQueue = typeQueue.then(() => {
        terminal.textContent = "";
      });
      return;
    }

    runMode(mode);
  });
});

terminal.textContent = "";
runBootSequence();
