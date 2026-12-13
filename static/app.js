const $ = (id) => document.getElementById(id);
const milestones = [
  { month: 1, phase: "Find your starting point", detail: "Notice what you know" },
  { month: 3, phase: "Build a steady rhythm", detail: "Practice in small sessions" },
  { month: 6, phase: "Try it in the real world", detail: "Get useful feedback" },
  { month: 9, phase: "Strengthen the weak spots", detail: "Repeat what needs work" },
  { month: 12, phase: "Arrive prepared", detail: "Review your progress" },
];

function setMilestones() {
  const horizon = Number($("horizonSelect").value);
  const goal = $("goalInput").value.trim() || "your goal";
  const points = milestones.filter((item) => item.month <= horizon);
  if (points[points.length - 1]?.month !== horizon) {
    points.push({ month: horizon, phase: "Review your progress", detail: "Choose what comes next" });
  }
  $("previewTitle").textContent = horizon === 12 ? "A year of small moves" : `${horizon} months of small moves`;
  $("rulerEnd").textContent = `${horizon} MO`;
  $("previewFootnote").textContent = `Your destination: ${goal}. The steps are adjustable as life changes.`;
  $("milestoneList").innerHTML = points.map((item, index) => {
    const monthLabel = `M${String(item.month).padStart(2, "0")}`;
    const phase = index === points.length - 1 && item.month === horizon ? `Review: ${goal}` : item.phase;
    return `<div class="milestone"><span class="mile-time">${monthLabel}</span><span class="mile-copy"><i class="mile-dot"></i>${escapeHTML(phase)}</span><span class="mile-detail">${item.detail}</span></div>`;
  }).join("");
}

function escapeHTML(value) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}

async function updatePrediction() {
  const task = Number($("taskSlider").value);
  const consistency = Number($("consistencySlider").value) / 100;
  const confidence = Number($("confidenceSlider").value) / 100;
  $("taskValue").textContent = `${task} min`;
  $("consistencyValue").textContent = `${Math.round(consistency * 100)}%`;
  $("confidenceValue").textContent = `${Math.round(confidence * 100)}%`;
  try {
    const response = await fetch("/api/predict", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hours_per_week: Number($("hoursInput").value) || 4, task_minutes: task, consistency, confidence }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not calculate estimate.");
    const percent = Math.round(data.probability * 100);
    $("probability").textContent = `${percent}%`;
    $("resultRing").style.background = `conic-gradient(#8fa978 ${percent * 3.6}deg,#e6e9df 0)`;
    $("modelAdvice").textContent = data.advice;
    $("modelLimit").textContent = data.limitation;
  } catch (error) {
    $("modelAdvice").textContent = "Start the local app to run its ML demo.";
    $("modelLimit").textContent = error.message;
  }
}

function savePlan() {
  const plan = { goal: $("goalInput").value, horizon: $("horizonSelect").value, hours: $("hoursInput").value };
  localStorage.setItem("futureday-plan", JSON.stringify(plan));
}

function loadPlan() {
  try {
    const plan = JSON.parse(localStorage.getItem("futureday-plan") || "null");
    if (plan) {
      $("goalInput").value = plan.goal || $("goalInput").value;
      $("horizonSelect").value = plan.horizon || "12";
      $("hoursInput").value = plan.hours || "4";
    }
  } catch { localStorage.removeItem("futureday-plan"); }
}

$("buildButton").addEventListener("click", () => { setMilestones(); savePlan(); updatePrediction(); });
["goalInput", "horizonSelect", "hoursInput"].forEach((id) => $(id).addEventListener("input", () => { setMilestones(); savePlan(); updatePrediction(); }));
["taskSlider", "consistencySlider", "confidenceSlider"].forEach((id) => $(id).addEventListener("input", updatePrediction));
$("ritualButton").addEventListener("click", () => {
  const prompt = $("ritualPrompt");
  prompt.classList.toggle("visible");
  $("ritualButton").innerHTML = prompt.classList.contains("visible") ? "Hide the prompt <span>↑</span>" : "Start the ritual <span>→</span>";
});
$("resetButton").addEventListener("click", () => { localStorage.removeItem("futureday-plan"); location.reload(); });
loadPlan();
setMilestones();
updatePrediction();
