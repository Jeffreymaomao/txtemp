document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.dataset.page;
  if (page === 'widget') {
    new WidgetApp().init();
  } else if (page === 'generator') {
    new GeneratorApp().init();
  }
});
