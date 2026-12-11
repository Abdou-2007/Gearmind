(function () {
  const card = document.getElementById('project-info');
  if (!card) return;
  fetch('api/project.php').then((response) => response.ok ? response.json() : Promise.reject()).then((project) => {
    card.querySelector('h2').textContent = project.creatorName;
    card.querySelector('p:nth-of-type(2)').textContent = `${project.creatorRole} · ${project.projectLabel}`;
    const email = card.querySelector('a'); email.href = `mailto:${project.contactEmail}`; email.textContent = project.contactEmail;
  }).catch(() => undefined);
})();
