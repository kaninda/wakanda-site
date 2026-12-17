/** Remplace « nom (at) domaine » par un vrai lien mailto, assemblé ici pour échapper aux robots à spam (src/components/Email.astro). */
document.querySelectorAll<HTMLElement>('[data-email]').forEach((el) => {
  const adresse = `${el.dataset.nom}@${el.dataset.domaine}`;
  const lien = document.createElement('a');
  lien.href = `mailto:${adresse}`;
  // Sur mobile, l'adresse passe à la ligne avant le « @ » plutôt qu'au milieu d'un mot
  lien.append(el.dataset.nom ?? '', document.createElement('wbr'), `@${el.dataset.domaine}`);
  el.replaceChildren(lien);
});
