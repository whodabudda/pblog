import { Controller } from "@hotwired/stimulus"
import { Modal } from "bootstrap"

// Runs after turbo_stream updates #pblog-modal-body: show the Bootstrap modal.
export default class extends Controller {
  connect() {
    const el = document.getElementById("pblogModal")
    if (!el) return
    Modal.getOrCreateInstance(el).show()
  }
}
