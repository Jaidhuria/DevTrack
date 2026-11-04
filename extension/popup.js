const DEFAULT_API_URL = "http://localhost:5000/api";
const elements = Object.fromEntries(
  ["pairing", "capture", "api-url", "pairing-code", "pair-button", "page-title", "company", "role",
    "job-url", "resume", "resume-hint", "notes", "save-button", "disconnect-button", "message"]
    .map((id) => [id, document.getElementById(id)]),
);

let activeTab;
let deviceToken = "";
let apiBaseUrl = DEFAULT_API_URL;
let captureId = "";
let isSaving = false;

const setMessage = (message, isSuccess = false) => {
  elements.message.textContent = message;
  elements.message.classList.toggle("success", isSuccess);
};

const normalizeApiUrl = (value) => {
  const url = new URL(value);
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) {
    throw new Error("Enter a valid HTTP or HTTPS API URL.");
  }
  return url.href.replace(/\/+$/, "");
};

const extractPageDetails = () => {
  const clean = (value) => String(value || "").replace(/\s+/g, " ").trim();
  const heading = clean(document.querySelector("h1")?.innerText);
  const title = clean(document.title);
  const siteName = clean(document.querySelector('meta[property="og:site_name"]')?.content);
  const hostname = window.location.hostname.replace(/^www\./, "");
  const hostParts = hostname.split(".");
  const knownJobBoards = new Set([
    "linkedin", "indeed", "glassdoor", "ziprecruiter", "monster", "greenhouse",
    "lever", "workday", "ashby", "smartrecruiters",
  ]);
  const domainBrand = hostParts.length > 1 ? hostParts[hostParts.length - 2] : hostParts[0];
  const companyGuess = siteName || (knownJobBoards.has(domainBrand.toLowerCase()) ? "" : domainBrand);
  const roleGuess = heading || title.split(/\s+[|–—]\s+/)[0];
  const resumes = [...document.querySelectorAll('input[type="file"]')]
    .flatMap((input) => [...(input.files || [])])
    .map((file) => file.name)
    .filter(Boolean);

  return {
    pageTitle: title || hostname,
    company: clean(companyGuess).replace(/\b\w/g, (letter) => letter.toUpperCase()).slice(0, 120),
    role: clean(roleGuess).slice(0, 160),
    jobUrl: window.location.href.slice(0, 500),
    resumes: [...new Set(resumes)].slice(0, 10),
  };
};

const apiRequest = async (path, { method = "GET", body, token = deviceToken } = {}) => {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    method,
    credentials: "omit",
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data;
};

const showPairing = () => {
  elements.pairing.classList.remove("hidden");
  elements.capture.classList.add("hidden");
  elements["api-url"].value = apiBaseUrl;
};

const showCapture = async () => {
  elements.pairing.classList.add("hidden");
  elements.capture.classList.remove("hidden");
  if (!activeTab?.id || !/^https?:/.test(activeTab.url || "")) {
    elements["page-title"].textContent = "No supported job page is open";
    elements.company.value = "";
    elements.role.value = "";
    elements["job-url"].value = "";
    elements.resume.replaceChildren(new Option("Not specified", ""));
    elements["save-button"].disabled = true;
    captureId = crypto.randomUUID();
    setMessage("Open an HTTP(S) job application page, then open the extension to capture it.");
    return;
  }

  elements["save-button"].disabled = false;
  const [result] = await chrome.scripting.executeScript({
    target: { tabId: activeTab.id },
    func: extractPageDetails,
  });
  const details = result?.result;
  if (!details) throw new Error("Could not read details from this page.");

  elements["page-title"].textContent = details.pageTitle;
  elements.company.value = details.company;
  elements.role.value = details.role;
  elements["job-url"].value = details.jobUrl;
  elements.resume.replaceChildren(new Option("Not specified", ""));
  for (const resumeName of details.resumes) {
    elements.resume.add(new Option(resumeName, resumeName));
  }
  elements["resume-hint"].textContent = details.resumes.length
    ? "Filenames only are saved; resume contents are never uploaded."
    : "Select your resume on the application page first. Only the filename is saved; file contents are never uploaded.";
  captureId = crypto.randomUUID();
};

const initialize = async () => {
  activeTab = (await chrome.tabs.query({ active: true, currentWindow: true }))[0];
  const saved = await chrome.storage.local.get(["apiBaseUrl", "deviceToken"]);
  deviceToken = saved.deviceToken || "";
  apiBaseUrl = saved.apiBaseUrl || DEFAULT_API_URL;

  if (!deviceToken) {
    showPairing();
    return;
  }

  try {
    apiBaseUrl = normalizeApiUrl(apiBaseUrl);
    const hasPermission = await chrome.permissions.contains({
      origins: [`${new URL(apiBaseUrl).origin}/*`],
    });
    if (!hasPermission) throw new Error("Allow DevTrack API access by pairing the extension again.");
    await showCapture();
  } catch (error) {
    if (error.message.includes("permission")) {
      showPairing();
      setMessage("Allow the API host permission, then open the extension again.");
      return;
    }
    showPairing();
    setMessage(error.message || "Unable to open the current page.");
  }
};

elements["pair-button"].addEventListener("click", async () => {
  elements["pair-button"].disabled = true;
  setMessage("");
  try {
    apiBaseUrl = normalizeApiUrl(elements["api-url"].value);
    const origin = new URL(apiBaseUrl).origin;
    const granted = await chrome.permissions.request({ origins: [`${origin}/*`] });
    if (!granted) throw new Error("Permission to connect to this DevTrack API was not granted.");

    if (deviceToken && !elements["pairing-code"].value.trim()) {
      await chrome.storage.local.set({ apiBaseUrl });
      await showCapture();
      return;
    }

    const result = await apiRequest("/extension/pair", {
      method: "POST",
      token: "",
      body: {
        code: elements["pairing-code"].value.trim(),
        deviceName: "DevTrack browser extension",
      },
    });
    deviceToken = result.token;
    await chrome.storage.local.set({ apiBaseUrl, deviceToken, deviceId: result.deviceId });
    await showCapture();
    if (/^https?:/.test(activeTab?.url || "")) {
      setMessage("Extension paired. Review the details before saving.", true);
    } else {
      setMessage("Extension paired. Open a job application page to capture an application.", true);
    }
  } catch (error) {
    setMessage(error.message || "Unable to pair with DevTrack.");
  } finally {
    elements["pair-button"].disabled = false;
  }
});

elements["save-button"].addEventListener("click", async () => {
  if (isSaving) return;
  isSaving = true;
  elements["save-button"].disabled = true;
  setMessage("");
  try {
    const company = elements.company.value.trim();
    const role = elements.role.value.trim();
    if (!company || !role) {
      throw new Error("Enter the company and role before saving.");
    }

    const jobUrl = new URL(elements["job-url"].value);
    if (!["http:", "https:"].includes(jobUrl.protocol) || jobUrl.username || jobUrl.password) {
      throw new Error("Job link must be a valid HTTP(S) URL.");
    }
    const result = await apiRequest("/extension/applications", {
      method: "POST",
      body: {
        captureId,
        company,
        role,
        status: "applied",
        appliedAt: new Date().toISOString(),
        jobUrl: jobUrl.href,
        location: "",
        resumeName: elements.resume.value || "Not specified",
        resumeUrl: "",
        notes: elements.notes.value.trim(),
      },
    });
    captureId = crypto.randomUUID();
    setMessage(result.message || "Application saved to DevTrack.", true);
  } catch (error) {
    setMessage(error.message || "Unable to save this application.");
  } finally {
    isSaving = false;
    elements["save-button"].disabled = false;
  }
});

elements["disconnect-button"].addEventListener("click", async () => {
  elements["disconnect-button"].disabled = true;
  try {
    await apiRequest("/extension/session", { method: "DELETE" });
    await chrome.storage.local.remove(["deviceToken", "deviceId"]);
    deviceToken = "";
    showPairing();
    setMessage("Extension session revoked and removed from this browser.", true);
  } catch (error) {
    setMessage(error.message || "Unable to revoke this extension session.");
  } finally {
    elements["disconnect-button"].disabled = false;
  }
});

initialize().catch((error) => {
  showPairing();
  setMessage(error.message || "Unable to initialize the extension.");
});
