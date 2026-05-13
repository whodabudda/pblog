import { Controller } from "@hotwired/stimulus"
import { Modal } from "bootstrap"

export default class extends Controller {
  static targets = ["exitGuard"]

  connect() {
    this.boundForm = null
    this.initialSignature = null
    this.dirty = false
    this.saveAndExitPending = false
    this.allowHide = false
    this.inputListener = () => this.checkDirty()

    this.afterRender = () => {
      this.bindFormWhenPresent()
      this.scheduleBannerAutoHide()
    }
    this.onSubmitEnd = (event) => this.handleSubmitEnd(event)
    this.onHideModal = (event) => this.handleHideModal(event)

    document.addEventListener("turbo:after-stream-render", this.afterRender)
    document.addEventListener("turbo:submit-end", this.onSubmitEnd)

    const modalEl = this.modalElement()
    if (modalEl) modalEl.addEventListener("hide.bs.modal", this.onHideModal)

    this.bindFormWhenPresent()
  }

  disconnect() {
    document.removeEventListener("turbo:after-stream-render", this.afterRender)
    document.removeEventListener("turbo:submit-end", this.onSubmitEnd)
    const modalEl = this.modalElement()
    if (modalEl) modalEl.removeEventListener("hide.bs.modal", this.onHideModal)
    this.unbindForm()
    clearTimeout(this.bannerTimer)
    clearTimeout(this.snapshotTimer)
  }

  bindFormWhenPresent() {
    const form = this.element.querySelector("#pblog-modal-body form")
    if (!form) {
      this.unbindForm()
      return
    }
    if (form === this.boundForm) return

    this.unbindForm()
    this.boundForm = form
    this.dirty = false
    form.addEventListener("input", this.inputListener, true)
    form.addEventListener("change", this.inputListener, true)
    this.scheduleSnapshotCapture()
  }

  unbindForm() {
    if (!this.boundForm) return
    this.boundForm.removeEventListener("input", this.inputListener, true)
    this.boundForm.removeEventListener("change", this.inputListener, true)
    this.boundForm = null
    this.initialSignature = null
  }

  scheduleSnapshotCapture() {
    clearTimeout(this.snapshotTimer)
    this.captureSnapshot()
    this.snapshotTimer = setTimeout(() => this.captureSnapshot(), 450)
  }

  captureSnapshot() {
    if (!this.boundForm) return
    this.initialSignature = this.formSignature(this.boundForm)
    this.dirty = false
  }

  formSignature(form) {
    const fd = new FormData(form)
    const pairs = []
    for (const [k, v] of fd.entries()) pairs.push([k, String(v)])
    pairs.sort((a, b) => a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]))
    return pairs.map(([k, v]) => `${k}=${v}`).join("|")
  }

  checkDirty() {
    if (!this.boundForm || this.initialSignature == null) return
    const next = this.formSignature(this.boundForm)
    this.dirty = next !== this.initialSignature
  }

  modalElement() {
    return this.element.closest(".modal")
  }

  tryClose(event) {
    event?.preventDefault()
    this.checkDirty()
    if (!this.dirty) {
      this.allowHide = true
      Modal.getOrCreateInstance(this.modalElement()).hide()
      return
    }
    if (this.hasExitGuardTarget) this.exitGuardTarget.removeAttribute("hidden")
  }

  handleHideModal(event) {
    if (this.allowHide) {
      this.allowHide = false
      return
    }
    this.checkDirty()
    if (!this.dirty) return
    event.preventDefault()
    if (this.hasExitGuardTarget) this.exitGuardTarget.removeAttribute("hidden")
  }

  cancelExitGuard() {
    if (this.hasExitGuardTarget) this.exitGuardTarget.setAttribute("hidden", "")
  }

  stopPropagation(event) {
    event.stopPropagation()
  }

  discardAndClose() {
    this.cancelExitGuard()
    this.allowHide = true
    Modal.getOrCreateInstance(this.modalElement()).hide()
  }

  saveAndExit() {
    this.cancelExitGuard()
    this.saveAndExitPending = true
    this.boundForm?.requestSubmit()
  }

  handleSubmitEnd(event) {
    if (!this.boundForm || event.target !== this.boundForm) return

    if (this.saveAndExitPending) {
      this.saveAndExitPending = false
      if (event.detail.success) {
        this.allowHide = true
        Modal.getOrCreateInstance(this.modalElement()).hide()
      }
      return
    }

    if (event.detail.success) this.scheduleSnapshotCapture()
  }

  scheduleBannerAutoHide() {
    const banner = document.getElementById("pblog-modal-banner")
    if (!banner?.querySelector(".pblog-modal-banner")) return
    clearTimeout(this.bannerTimer)
    this.bannerTimer = setTimeout(() => {
      banner.innerHTML = ""
    }, 4500)
  }
}
