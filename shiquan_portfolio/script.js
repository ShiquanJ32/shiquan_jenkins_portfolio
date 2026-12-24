// Navigation menu for smaller screens
const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");
menuToggle.addEventListener("click", () => nav.classList.toggle("open"));
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => nav.classList.remove("open")));
document.getElementById("year").textContent = new Date().getFullYear();

// 1. Help desk ticket classifier — a simple keyword-based demonstration.
document.getElementById("classifyBtn").addEventListener("click", () => {
  const issue = document.getElementById("issue").value.trim().toLowerCase();
  const output = document.getElementById("ticketResult");
  if (!issue) {
    output.textContent = "Please describe the issue before analyzing the ticket.";
    return;
  }
  const rules = [
    { words: ["password", "locked out", "login", "sign in", "account"], category: "Account / Access", priority: "Medium", next: "Verify the user's identity, check account status, and follow the approved password-reset process." },
    { words: ["wifi", "wi-fi", "internet", "network", "connection"], category: "Network Connectivity", priority: "High", next: "Check whether other devices are affected, confirm connectivity, and inspect network settings." },
    { words: ["printer", "print", "paper jam"], category: "Printer / Peripheral", priority: "Low", next: "Check power, connection, queue status, paper, and device error messages." },
    { words: ["slow", "freeze", "frozen", "crash", "performance"], category: "Performance", priority: "Medium", next: "Record when the issue began, check resource usage, and identify recent changes." },
    { words: ["email", "outlook", "mail"], category: "Email / Application", priority: "Medium", next: "Check service availability, account access, connectivity, and any displayed error." },
    { words: ["screen", "monitor", "keyboard", "mouse", "hardware"], category: "Hardware", priority: "Medium", next: "Check power and physical connections, then test with a known-good accessory if available." }
  ];
  const match = rules.find(rule => rule.words.some(word => issue.includes(word)));
  if (match) {
    output.innerHTML = `<strong>Category:</strong> ${match.category}<br><strong>Suggested priority:</strong> ${match.priority}<br><strong>First checks:</strong> ${match.next}<br><em>Demo classification only — a technician should confirm severity and impact.</em>`;
  } else {
    output.innerHTML = "<strong>Category:</strong> Needs review<br><strong>Suggested priority:</strong> Unassigned<br><strong>Next step:</strong> Gather the affected user, device, application, error message, business impact, and steps already attempted.";
  }
});

// 2. IPv4 subnet calculator.
function ipToNumber(ip) {
  const parts = ip.split(".");
  if (parts.length !== 4 || parts.some(p => !/^\d{1,3}$/.test(p) || Number(p) > 255)) return null;
  return parts.reduce((value, part) => ((value * 256) + Number(part)) >>> 0, 0) >>> 0;
}
function numberToIp(num) {
  return [24, 16, 8, 0].map(shift => (num >>> shift) & 255).join(".");
}
document.getElementById("subnetBtn").addEventListener("click", () => {
  const ipText = document.getElementById("ipAddress").value.trim();
  const prefix = Number(document.getElementById("cidr").value);
  const output = document.getElementById("subnetResult");
  const ipNum = ipToNumber(ipText);
  if (ipNum === null || !Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
    output.textContent = "Enter a valid IPv4 address (four numbers from 0–255) and a CIDR prefix from 0 to 32.";
    return;
  }
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const network = (ipNum & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const total = Math.pow(2, 32 - prefix);
  const usable = prefix >= 31 ? (prefix === 31 ? 2 : 1) : Math.max(total - 2, 0);
  const first = prefix >= 31 ? network : (network + 1) >>> 0;
  const last = prefix >= 31 ? broadcast : (broadcast - 1) >>> 0;
  output.innerHTML = `<strong>Network:</strong> ${numberToIp(network)}/${prefix}<br><strong>Subnet mask:</strong> ${numberToIp(mask)}<br><strong>Broadcast:</strong> ${numberToIp(broadcast)}<br><strong>Address range:</strong> ${numberToIp(first)} – ${numberToIp(last)}<br><strong>Total addresses:</strong> ${total.toLocaleString()} · <strong>Usable (conventional):</strong> ${usable.toLocaleString()}`;
});

// 3. Password generator using the browser's cryptographically secure random source.
let latestPassword = "";
document.getElementById("generateBtn").addEventListener("click", () => {
  const length = Number(document.getElementById("passLength").value);
  const mode = document.getElementById("passMode").value;
  const output = document.getElementById("passwordResult");
  if (!Number.isInteger(length) || length < 8 || length > 64) {
    output.textContent = "Choose a password length between 8 and 64 characters.";
    return;
  }
  let chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*()-_=+";
  if (mode === "letters") chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  if (mode === "easy") chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  const random = new Uint32Array(length);
  crypto.getRandomValues(random);
  latestPassword = Array.from(random, value => chars[value % chars.length]).join("");
  output.textContent = latestPassword;
  document.getElementById("copyBtn").disabled = false;
});
document.getElementById("copyBtn").addEventListener("click", async () => {
  if (!latestPassword) return;
  const button = document.getElementById("copyBtn");
  try {
    await navigator.clipboard.writeText(latestPassword);
    button.textContent = "Copied ✓";
  } catch {
    button.textContent = "Copy unavailable in this browser";
  }
  setTimeout(() => button.textContent = "Copy password", 1800);
});
