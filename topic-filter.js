"use strict";

const controls = document.querySelector(".topic-controls");
const buttons = Array.from(controls.querySelectorAll("button[data-filter]"));
const status = controls.querySelector("[data-match-count]");
const sections = Array.from(document.querySelectorAll("#main > h2"))
  .map((heading) => {
    const list = heading.nextElementSibling;
    if (!list?.matches("ul, ol")) return null;

    const entries = Array.from(list.children).map((element) => ({
      element,
      topics: Array.from(element.querySelectorAll("[data-topic]"), (tag) => tag.dataset.topic),
    }));

    return entries.some(({ topics }) => topics.length) ? { heading, list, entries } : null;
  })
  .filter(Boolean);

const availableTopics = new Set(
  sections.flatMap(({ entries }) => entries.flatMap(({ topics }) => topics)),
);

for (const button of buttons) {
  button.hidden = button.dataset.filter !== "all" && !availableTopics.has(button.dataset.filter);
}

controls.hidden = availableTopics.size === 0;
controls.addEventListener("click", (event) => {
  const selected = event.target.closest("button[data-filter]");
  if (!selected) return;

  for (const button of buttons) {
    button.setAttribute("aria-pressed", String(button === selected));
  }

  let total = 0;
  for (const { heading, list, entries } of sections) {
    let count = 0;
    for (const { element, topics } of entries) {
      const match = selected.dataset.filter === "all" || topics.includes(selected.dataset.filter);
      element.hidden = !match;
      if (match) count += 1;
    }
    heading.hidden = list.hidden = count === 0;
    total += count;
  }

  status.textContent = total === 1 ? "1 result" : total + " results";
});
