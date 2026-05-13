
import { Controller } from "@hotwired/stimulus";
import Quill from "quill";
import mammoth from "mammoth";
//import "quill/dist/quill.snow.css";  moved to assets/stylesheets
console.log("QuillController starting to load.");
export default class extends Controller {
static targets = ["input"];
static values = { readonly: Boolean };

initialize() {
    this.pasteUploading = false;
  }

  connect() {
    if (this.quill) return;
    console.log("Initializing Quill editor.");
    // Hide the textarea but keep it in the form
    this.inputTarget.style.display = "none";
    this.readonly = this.hasReadonlyValue ? this.readonlyValue : false;
    // Create editor container
    const editorDiv = document.createElement("div");
    editorDiv.classList.add("quill-editor");
    this.inputTarget.parentNode.insertBefore(editorDiv, this.inputTarget);

    this.quill = new Quill(editorDiv, {
      theme: "snow",
      readOnly: this.readonly,
      modules: {
        toolbar: this.readonly ? false : {
          container: [
            [{ header: [1, 2, 3, false] }],
            ["bold", "italic", "underline", "strike"],
            [{ list: "ordered" }, { list: "bullet" }],
            ["blockquote", "code-block"],
            ["link", "image"],
            [{ align: [] }],
            [{ color: [] }, { background: [] }],
            ["clean"]
          ],
          handlers: {
            image: () => this.selectLocalImage()
          }
        }
      }
    });


    // Initialize with existing value
    this.quill.root.innerHTML = this.inputTarget.value || "";
    if(this.readonly) return;

    // Keep textarea in sync for form submit
    this.quill.on("text-change", () => {
      this.syncInputFromQuill();
      if (!this.pasteUploading) this.replaceBase64Images();
    });

    // Paste handler: upload data URLs and replace inline
    this.quill.root.addEventListener("paste", (event) => this.handlePaste(event));
  console.log("Quill editor initialized.");
  
  if(this.hasInputTarget) {

const form = this.inputTarget.closest("form");
if (form) {
  form.addEventListener("submit", (e) => {
    if (this.pasteUploading) {
      e.preventDefault();
      alert("Image upload still in progress. Please wait.");
    }
  }); // End of submit event listener
} // End of form check
}  // End of hasInputTarget block

    this.initImageResize();
    this.initToolbarTooltips();
    this.initWordImport();
 }  //connect

  syncInputFromQuill() {
    this.inputTarget.value = this.quill.root.innerHTML;
    this.inputTarget.dispatchEvent(new Event("input", { bubbles: true }));
  }

  async selectLocalImage() {
    const input = document.createElement("input");
    input.setAttribute("type", "file");
    input.setAttribute("accept", "image/*");
    input.click();

    input.onchange = async () => {
      const file = input.files[0];
      if (!file) return;

      const formData = new FormData();
      formData.append("file", file);

      const token = document.querySelector('meta[name="csrf-token"]').content;
      const res = await fetch("/uploads", {
        method: "POST",
        headers: { "X-CSRF-Token": token },
        body: formData
      });

      const data = await res.json();
      if (data.url) {
        const range = this.quill.getSelection(true);
        this.quill.insertEmbed(range.index, "image", data.url);
      }
    };
  }
/*
  async handlePaste(event) {
    const items = event.clipboardData?.items || [];
    const imageItem = Array.from(items).find((item) => item.type.startsWith("image/"));

    if (!imageItem) return;

    event.preventDefault();
    const file = imageItem.getAsFile();
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    const token = document.querySelector('meta[name="csrf-token"]').content;
    const res = await fetch("/uploads", {
      method: "POST",
      headers: { "X-CSRF-Token": token },
      body: formData
    });

    const data = await res.json();
    if (data.url) {
      const range = this.quill.getSelection(true);
      this.quill.insertEmbed(range.index, "image", data.url);
    }
  }
*/
  async uploadDataUrl(dataUrl) {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    const file = new File([blob], "pasted-image.png", { type: blob.type });

    const formData = new FormData();
    formData.append("file", file);

    const token = document.querySelector('meta[name="csrf-token"]').content;
    const resp = await fetch("/uploads", {
      method: "POST",
      headers: { "X-CSRF-Token": token },
      body: formData
    });

    const data = await resp.json();
    return data.url;
  }

  async replaceBase64Images() {
    if (this.replacingImages) return;
    const img = this.quill.root.querySelector('img[src^="data:"]');
    if (!img) return;

    this.replacingImages = true;
    try {
      const src = img.getAttribute("src");
      const url = await this.uploadDataUrl(src);
      const blot = Quill.find(img);
      if (blot) {
        const index = this.quill.getIndex(blot);
        this.quill.deleteText(index, 1);
        this.quill.insertEmbed(index, "image", url);
      }
    } finally {
      this.replacingImages = false;
    }
  }

async handlePaste(event) {
  const items = event.clipboardData?.items || [];
  const imageItem = Array.from(items).find((item) => item.type.startsWith("image/"));

  if (!imageItem) return;

  event.preventDefault();
  this.pasteUploading = true;

  const file = imageItem.getAsFile();
  if (!file) return;

  const url = await this.uploadDataUrl(URL.createObjectURL(file));
  if (url) {
    const range = this.quill.getSelection(true);
    this.quill.insertEmbed(range.index, "image", url);
  }

  this.pasteUploading = false;
}

  initImageResize() {
    this._resizeState = null;
    this.resizeOverlay = null;
    this.selectedImage = null;

    this.quill.root.addEventListener('click', (e) => {
      if (e.target.tagName === 'IMG') {
        this.selectImage(e.target);
      } else if (!e.target.closest('.ql-image-resize-overlay')) {
        this.deselectImage();
      }
    });

    this._onMouseMove = (e) => this.onResizeMove(e);
    this._onMouseUp = () => this.onResizeEnd();
    document.addEventListener('mousemove', this._onMouseMove);
    document.addEventListener('mouseup', this._onMouseUp);
  }

  selectImage(img) {
    this.deselectImage();
    this.selectedImage = img;
    this.showResizeHandles(img);
  }

  deselectImage() {
    this.selectedImage = null;
    this.hideResizeHandles();
  }

  showResizeHandles(img) {
    this.hideResizeHandles();

    const container = this.quill.root.parentNode;
    const containerRect = container.getBoundingClientRect();
    const imgRect = img.getBoundingClientRect();

    const overlay = document.createElement('div');
    overlay.className = 'ql-image-resize-overlay';
    overlay.style.cssText = `
      position: absolute;
      left: ${imgRect.left - containerRect.left + container.scrollLeft}px;
      top: ${imgRect.top - containerRect.top + container.scrollTop}px;
      width: ${imgRect.width}px;
      height: ${imgRect.height}px;
      border: 2px dashed #4a90e2;
      box-sizing: border-box;
      pointer-events: none;
    `;

    const toolbar = document.createElement('div');
    toolbar.className = 'ql-image-align-toolbar';
    toolbar.style.cssText = `
      position: absolute;
      bottom: -32px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      gap: 4px;
      background: #333;
      border-radius: 4px;
      padding: 3px 6px;
      pointer-events: all;
      white-space: nowrap;
      z-index: 10;
    `;

    [
      { label: '◀ Left',   align: 'left'   },
      { label: '↔ Center', align: 'center' },
      { label: 'Right ▶',  align: 'right'  }
    ].forEach(({ label, align }) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = label;
      const active = this.getImageAlignment(img) === align;
      btn.style.cssText = `
        background: ${active ? '#4a90e2' : 'transparent'};
        color: white;
        border: none;
        border-radius: 3px;
        padding: 2px 6px;
        font-size: 11px;
        cursor: pointer;
      `;
      btn.addEventListener('mouseenter', () => { if (!active) btn.style.background = '#555'; });
      btn.addEventListener('mouseleave', () => { if (!active) btn.style.background = 'transparent'; });
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.setImageAlignment(img, align);
        this.showResizeHandles(img);
      });
      toolbar.appendChild(btn);
    });

    overlay.appendChild(toolbar);

    ['nw', 'ne', 'sw', 'se'].forEach(pos => {
      const handle = document.createElement('div');
      handle.className = 'ql-resize-handle';
      const isTop = pos[0] === 'n';
      const isLeft = pos[1] === 'w';
      handle.style.cssText = `
        position: absolute;
        width: 10px;
        height: 10px;
        background: #4a90e2;
        border: 1px solid white;
        border-radius: 2px;
        pointer-events: all;
        cursor: ${pos}-resize;
        ${isTop ? 'top: -5px' : 'bottom: -5px'};
        ${isLeft ? 'left: -5px' : 'right: -5px'};
      `;
      handle.addEventListener('mousedown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this._resizeState = {
          img,
          isLeft,
          startX: e.clientX,
          startWidth: img.getBoundingClientRect().width
        };
      });
      overlay.appendChild(handle);
    });

    container.style.position = 'relative';
    container.appendChild(overlay);
    this.resizeOverlay = overlay;
  }

  hideResizeHandles() {
    if (this.resizeOverlay) {
      this.resizeOverlay.remove();
      this.resizeOverlay = null;
    }
  }

  onResizeMove(e) {
    if (!this._resizeState) return;
    const { img, isLeft, startX, startWidth } = this._resizeState;
    const dx = isLeft ? startX - e.clientX : e.clientX - startX;
    const newWidth = Math.max(50, startWidth + dx);
    img.style.width = `${newWidth}px`;
    img.style.height = 'auto';

    if (this.resizeOverlay) {
      const container = this.quill.root.parentNode;
      const containerRect = container.getBoundingClientRect();
      const imgRect = img.getBoundingClientRect();
      this.resizeOverlay.style.left = `${imgRect.left - containerRect.left + container.scrollLeft}px`;
      this.resizeOverlay.style.top = `${imgRect.top - containerRect.top + container.scrollTop}px`;
      this.resizeOverlay.style.width = `${imgRect.width}px`;
      this.resizeOverlay.style.height = `${imgRect.height}px`;
    }
  }

  onResizeEnd() {
    if (!this._resizeState) return;
    const { img } = this._resizeState;
    this._resizeState = null;
    this.syncInputFromQuill();
    this.showResizeHandles(img);
  }

  getImageAlignment(img) {
    if (img.style.float === 'left') return 'left';
    if (img.style.float === 'right') return 'right';
    if (img.style.display === 'block') return 'center';
    return null;
  }

  setImageAlignment(img, align) {
    img.style.float = '';
    img.style.display = '';
    img.style.margin = '';
    img.style.marginRight = '';
    img.style.marginLeft = '';
    img.style.marginBottom = '';

    if (align === 'left') {
      img.style.float = 'left';
      img.style.marginRight = '10px';
      img.style.marginBottom = '5px';
    } else if (align === 'right') {
      img.style.float = 'right';
      img.style.marginLeft = '10px';
      img.style.marginBottom = '5px';
    } else if (align === 'center') {
      img.style.display = 'block';
      img.style.margin = '0 auto';
    }

    this.syncInputFromQuill();
  }
  initToolbarTooltips() {
    setTimeout(() => {
      // Simple buttons by class
      const tooltips = {
        'ql-bold':        'Bold',
        'ql-italic':      'Italic',
        'ql-underline':   'Underline',
        'ql-strike':      'Strikethrough',
        'ql-blockquote':  'Blockquote',
        'ql-code-block':  'Code Block',
        'ql-link':        'Insert Link',
        'ql-image':       'Insert Image',
        'ql-clean':       'Remove Formatting'
      };
      Object.entries(tooltips).forEach(([cls, label]) => {
        document.querySelectorAll(`.${cls}`).forEach(btn => {
          btn.setAttribute('title', label);
        });
      });

      // List buttons have value attributes to distinguish them
      document.querySelector('.ql-list[value="ordered"]')?.setAttribute('title', 'Numbered List');
      document.querySelector('.ql-list[value="bullet"]')?.setAttribute('title', 'Bullet List');

      // Header picker
      document.querySelector('.ql-header')?.setAttribute('title', 'Heading');

      // Picker dropdowns (color, background, align)
      document.querySelector('.ql-color')?.setAttribute('title', 'Text Color');
      document.querySelector('.ql-background')?.setAttribute('title', 'Background Color');
      document.querySelector('.ql-align')?.setAttribute('title', 'Alignment');
    }, 100);
  }

  initWordImport() {
    const toolbar = this.element.querySelector('.ql-toolbar');
    if (!toolbar) return;

    const group = document.createElement('span');
    group.className = 'ql-formats';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ql-import-word';
    btn.title = 'Import Word Document (.docx)';
    btn.textContent = '📄 Import';
    btn.style.cssText = 'width: auto; padding: 0 6px; font-size: 12px;';
    btn.addEventListener('click', () => this.importWordDocument());

    group.appendChild(btn);
    toolbar.appendChild(group);
  }

  async importWordDocument() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '*/*';
    input.click();

    input.onchange = async () => {
      const file = input.files[0];
      if (!file) return;

      try {
        const isDocx = file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
                    || file.name.endsWith('.docx');
        const isText = file.type.startsWith('text/')
                    || /\.(txt|md|html|htm|csv)$/i.test(file.name);

        let html = '';

        if (isDocx) {
          const arrayBuffer = await file.arrayBuffer();
          const result = await mammoth.convertToHtml({ arrayBuffer });
          if (result.messages.length > 0) console.warn('Word import warnings:', result.messages);
          html = result.value;

        } else if (isText) {
          const text = await file.text();
          html = text.split('\n')
            .map(line => line.trim() ? `<p>${line}</p>` : '<p><br></p>')
            .join('');

        } else {
          // Try reading as plain text for any unknown type
          try {
            const text = await file.text();
            // Reject if binary bytes detected (control characters excluding tab/newline/CR)
            if (/[\x00-\x08\x0E-\x1F]/.test(text.slice(0, 1000))) {
              alert(`This appears to be a binary file and cannot be imported as text.`);
              return;
            }
            html = text.split('\n')
              .map(line => line.trim() ? `<p>${line}</p>` : '<p><br></p>')
              .join('');
          } catch(e) {
            alert(`Could not read file: ${file.name}`);
            return;
          }
        }

        // Insert at cursor position, or end of document if no selection
        const range = this.quill.getSelection() || { index: this.quill.getLength(), length: 0 };
        const delta = this.quill.clipboard.convert({ html });
        this.quill.updateContents(
          new (Quill.import('delta'))().retain(range.index).concat(delta),
          'user'
        );
        this.quill.setSelection(range.index + delta.length(), 'user');
        this.syncInputFromQuill();

      } catch (err) {
        console.error('Import failed:', err);
        alert('Failed to import file. The file may be corrupted or in an unsupported format.');
      }
    };
  }


  disconnect() {
    if (this._onMouseMove) document.removeEventListener('mousemove', this._onMouseMove);
    if (this._onMouseUp) document.removeEventListener('mouseup', this._onMouseUp);
    if (this.quill) {
      this.quill = null;
    }
    console.log("QuillController disconnected.");
  }
}

