// Se carga en <head> antes de pintar. Pone siempre data-theme en <html>, porque los tokens de Nova
// solo cambian de tema con ese atributo: la elección guardada con el botón o, si no hay, la del sistema.
(function () {
  let t = null;
  try { t = localStorage.getItem("nh-theme"); } catch { /* sin almacenamiento */ }
  if (t !== "light" && t !== "dark") {
    const mq = matchMedia("(prefers-color-scheme: dark)");
    t = mq.matches ? "dark" : "light";
    // si no hay elección guardada, sigue al sistema cuando este cambie
    mq.addEventListener("change", e => {
      let guardado = null;
      try { guardado = localStorage.getItem("nh-theme"); } catch {}
      if (guardado !== "light" && guardado !== "dark") document.documentElement.dataset.theme = e.matches ? "dark" : "light";
    });
  }
  document.documentElement.dataset.theme = t;
})();
