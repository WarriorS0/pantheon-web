window.addEventListener("keydown", async (e) => {
  const k = e.key.toLowerCase();
  if (["e"].includes(k)) {
    e.preventDefault();
    pressed[k] = true;
        try {
    const response = await fetch('/api/v1/tcg/', {
      method: 'GET',
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const text = await response.text();
    console.log('Réponse du backend :', text); // "OK"
  } catch (error) {
    console.error('Erreur :', error);
  }
  }
});