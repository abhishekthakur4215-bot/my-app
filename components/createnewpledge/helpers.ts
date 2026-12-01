export const getPlainText = (html: string) => {
  if (typeof document === "undefined") return html;

  const element = document.createElement("div");
  element.innerHTML = html;

  return element.textContent || element.innerText || "";
};