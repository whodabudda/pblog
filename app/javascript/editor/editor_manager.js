export const EditorManager = {
  instance: null,

  async create(element, EditorClass, config = {}) {
    if (this.instance) {
      await this.destroy();
    }

    if (!element) {
      throw new Error("EditorManager: element not found");
    }

    this.instance = await EditorClass.create(element, config);
    return this.instance;
  },

  async destroy() {
    if (!this.instance) return;

    await this.instance.destroy();
    this.instance = null;
  },

  get() {
    return this.instance;
  }
};

