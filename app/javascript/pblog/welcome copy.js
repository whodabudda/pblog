/* Welcome JavaScript */
document.addEventListener("turbo:load", function () {
  // Close hamburger menu when document is clicked
  const navbarCollapse = document.querySelector('.navbar-collapse');
  const toggler = document.querySelector('.navbar-toggler');
  const collapse = new bootstrap.Collapse(navbarCollapse, { toggle: false });
  document.addEventListener('click', function (e) {
    const isOpen = navbarCollapse.classList.contains('show');
    const clickedOutside = !navbarCollapse.contains(e.target) && !toggler.contains(e.target);
    if (isOpen && clickedOutside) {
      collapse.hide();
    }
  });
  // Close dropdown menus
  document.querySelectorAll('.dropdown-toggle')
  .forEach(el => new bootstrap.Dropdown(el));

  // Hide modal focus trap to allow focus on elements outside modal, such as search input in header
  const modal = bootstrap.Modal.getOrCreateInstance(
  document.getElementById('modal-container'), 
  { focus: false }
  );
  // Focus first input in modal when shown
  document.getElementById('modal-container').addEventListener('shown.bs.modal', function () {
  this.querySelector('input').focus();
  },{ once: true  });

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
});

document.addEventListener("turbo:before-cache", function () {
  const placeholder = document.querySelector('.modal-body-placeholder');
  if (placeholder) placeholder.innerHTML = '';
  const modalEl = document.getElementById('pblogModal');
  const existing = bootstrap.Modal.getInstance(modalEl);
  if (existing) existing.dispose();
});