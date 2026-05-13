/* Welcome JavaScript 
Here are some best practices for using Bootstrap with Turbo in Rails 7, which may help simplify the welcome.js code:
- Never use new Bootstrap.X() inside turbo:load use getOrCreateInstance instead
- Event listeners that apply globally belong outside turbo:load
- Bootstrap 5 auto-initializes most components via data-bs-* attributes, so manual initialization is often not needed at all
*/

// Runs once, persists across navigations
document.addEventListener('click', function (e) {
  const navbarCollapse = document.querySelector('.navbar-collapse');
  const toggler = document.querySelector('.navbar-toggler');
  if (!navbarCollapse) return;

  const isOpen = navbarCollapse.classList.contains('show');
  const clickedOutside = !navbarCollapse.contains(e.target) && !toggler.contains(e.target);

  if (isOpen && clickedOutside) {
    bootstrap.Collapse.getInstance(navbarCollapse)?.hide();
  }
});

// Only needs to handle Collapse instance creation
document.addEventListener("turbo:load", function () {
  const navbarCollapse = document.querySelector('.navbar-collapse');
  if (navbarCollapse) {
    bootstrap.Collapse.getOrCreateInstance(navbarCollapse, { toggle: false });
  }
});
  // Close dropdown menus
  //document.querySelectorAll('.dropdown-toggle')
  //.forEach(el => new bootstrap.Dropdown(el));

  // Hide modal focus trap to allow focus on elements outside modal, such as search input in header// Runs once at startup
const modalEl = document.getElementById('modal-container');
if (modalEl) {
  bootstrap.Modal.getOrCreateInstance(modalEl, { focus: false });

  modalEl.addEventListener('shown.bs.modal', function () {
    const input = this.querySelector('input');
    if (input) input.focus();
  });
}
  // Set local time once, then redirect with param
  const link = document.getElementById("local_dttm_id");
  if (link) {
    const localDttm = new Date().toString();
    const url = new URL(link.href);

    if (!url.searchParams.has("local_dttm")) {
      url.searchParams.set("local_dttm", localDttm);
      window.location = url.toString();
    }
  }

document.addEventListener("turbo:before-cache", function () {
  const placeholder = document.querySelector('.modal-body-placeholder');
  if (placeholder) placeholder.innerHTML = '';
  const modalEl = document.getElementById('pblogModal');
  const existing = bootstrap.Modal.getInstance(modalEl);
  if (existing) existing.dispose();
   // Remove any stuck backdrop
  document.querySelectorAll('.modal-backdrop').forEach(el => el.remove());
  document.body.classList.remove('modal-open');
  document.body.style.removeProperty('overflow');
  document.body.style.removeProperty('padding-right');
});