import "@testing-library/jest-dom";

const dialog = globalThis.HTMLDialogElement?.prototype;

if (dialog) {
  dialog.showModal = function () {
    this.open = true;
  };
  dialog.close = function () {
    this.open = false;
  };
}
