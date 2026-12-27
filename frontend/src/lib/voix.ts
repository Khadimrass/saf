export const peutDire = () => typeof speechSynthesis !== "undefined";

/** Lit la phrase avec la voix turque de l'appareil. Échoue s'il n'y en a pas : une voix française dirait n'importe quoi. */
export function dire(phrase: string): Promise<void> {
  return new Promise((ok, non) => {
    const lire = () => {
      const voix = speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("tr"));
      if (!voix) return non(new Error("Pas de voix turque"));
      const u = new SpeechSynthesisUtterance(phrase);
      u.voice = voix;
      u.lang = "tr-TR";
      u.rate = 0.9;
      u.onend = () => ok();
      u.onerror = () => non(new Error("Lecture impossible"));
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    };
    // Les voix arrivent parfois après le premier appel
    if (speechSynthesis.getVoices().length) return lire();
    let fait = false;
    const une = () => {
      if (fait) return;
      fait = true;
      lire();
    };
    speechSynthesis.addEventListener("voiceschanged", une, { once: true });
    setTimeout(une, 600);
  });
}
