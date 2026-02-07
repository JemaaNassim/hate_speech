function simulateApiCheck(text) {
  const forbiddenWords = ["hate", "kill", "stupid"];

  const detected = forbiddenWords.find((word) =>
    text.toLowerCase().includes(word),
  );

  return {
    toxic: Boolean(detected),
    category: detected ? "toxicity" : "clean",
    score: detected ? 0.9 : 0.1,
  };
}
