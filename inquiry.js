(() => {
  const query = new URLSearchParams(location.search);
  if (query.get('who') === 'club' || query.get('scope') === 'course') {
    location.replace('#club');
    return;
  }
  if (location.hash === '#club') return;

  const styles = { sketch: "Architect's sketch", model: 'Tabletop model', navy: 'Modern navy' };
  const key = query.get('style');
  if (!Object.hasOwn(styles, key)) return;

  const label = document.getElementById('selected-style');
  label.textContent = 'Selected style · ' + styles[key];
  label.hidden = false;
  document.querySelector('#personal a').href += '%20-%20' + encodeURIComponent(styles[key]);
})();
