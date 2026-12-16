const element = id => document.getElementById(id);

export class Workspace {
  constructor() {
    this.canvas = element('outputCanvas');
    this.stage = element('canvasWorkspace');
    this.sidebar = element('configSidebar');
    this.backdrop = element('sidebarBackdrop');
    this.toggle = element('btnToggleSidebar');
    this.mobile = window.matchMedia('(max-width: 767px)');
    this.setSidebar(!this.mobile.matches);

    this.toggle.addEventListener('click', () => this.setSidebar(!this.sidebarOpen, true));
    element('btnCloseSidebar').addEventListener('click', () => this.setSidebar(false, true));
    this.backdrop.addEventListener('click', () => this.setSidebar(false, true));
    this.mobile.addEventListener('change', event => this.setSidebar(!event.matches));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && this.mobile.matches && this.sidebarOpen && !element('messageBox').open) {
        this.setSidebar(false, true);
      }
    });
    new ResizeObserver(() => this.fit()).observe(this.stage);
    this.fit();
  }

  setSidebar(open, moveFocus = false) {
    this.sidebarOpen = open;
    document.body.classList.toggle('sidebar-closed', !open);
    this.backdrop.hidden = !open || !this.mobile.matches;
    this.toggle.setAttribute('aria-expanded', String(open));
    element('toggleSidebarLabel').textContent = open ? 'Hide Controls' : 'Controls';
    if (moveFocus) (open ? element('btnCloseSidebar') : this.toggle).focus();
    this.fit();
  }

  fit() {
    const { width, height } = this.stage.getBoundingClientRect();
    if (!this.canvas.width || !this.canvas.height) return;
    const scale = Math.min(1, width / this.canvas.width, height / this.canvas.height);
    this.canvas.style.width = `${Math.max(1, Math.floor(this.canvas.width * scale))}px`;
    this.canvas.style.height = `${Math.max(1, Math.floor(this.canvas.height * scale))}px`;
  }

  update({ status, count }) {
    const labels = {
      idle: 'Ready', generating: 'Generating…', paused: 'Paused', finishing: 'Finishing…',
      complete: 'Complete', error: 'Error',
    };
    element('statusDot').dataset.status = status;
    const statusText = element('statusText');
    if (statusText.textContent !== labels[status]) statusText.textContent = labels[status];
    element('shapeCount').textContent = count.toLocaleString('en-US');
    const active = ['generating', 'finishing', 'paused'].includes(status);
    element('btnPause').disabled = !active;
    element('btnPause').textContent = status === 'paused' ? 'Resume' : 'Pause';
    element('btnInstant').disabled = !active || status === 'finishing';
    for (const button of document.querySelectorAll('[data-export]')) {
      button.disabled = ['idle', 'error'].includes(status);
    }
  }

  showError(title, message) {
    element('messageTitle').textContent = title;
    element('messageText').textContent = message;
    const dialog = element('messageBox');
    if (!dialog.open) dialog.showModal();
  }
}
