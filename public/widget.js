/* Avxro One website widget. Install: <script src=".../widget.js" data-avxro-one-id="YOUR-ID" async></script> */
(function () {
  var script = document.currentScript;
  if (!script || window.__avxroOneWidget) return;
  var id = script.getAttribute("data-avxro-one-id") || script.getAttribute("data-chatbuddy-id") || "";
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    console.warn("Avxro One: the install code is missing a valid data-avxro-one-id.");
    return;
  }
  window.__avxroOneWidget = true;
  var origin = new URL(script.src, location.href).origin;

  // The chatbot only appears when the server confirms this business's subscription is active.
  fetch(origin + "/api/public/widget/status?id=" + id)
    .then(function (r) { return r.json(); })
    .then(function (status) { if (status && status.active) start(String(status.name || "us"), /^#[0-9a-f]{6}$/i.test(status.color) ? status.color : "#7c3aed", status.foreground === "#000000" ? "#000000" : "#ffffff"); })
    .catch(function () {});

  function start(name, color, foreground) {
    if (document.body) mount(name, color, foreground);
    else document.addEventListener("DOMContentLoaded", function () { mount(name, color, foreground); });
  }

  function mount(name, color, foreground) {
    var open = false;
    var frame = null;
    var panel = document.createElement("div");
    panel.setAttribute("data-avxro-one", "panel");
    panel.style.cssText =
      "position:fixed;z-index:2147483646;right:20px;bottom:92px;width:380px;height:620px;" +
      "max-width:calc(100vw - 24px);max-height:calc(100vh - 112px);display:none;border-radius:16px;" +
      "overflow:hidden;background:#0b0b0f;box-shadow:0 18px 50px rgba(0,0,0,.35)";

    var button = document.createElement("button");
    button.type = "button";
    button.setAttribute("data-avxro-one", "launcher");
    button.setAttribute("aria-label", "Chat with " + name);
    button.setAttribute("aria-expanded", "false");
    button.style.cssText =
      "position:fixed;z-index:2147483647;right:20px;bottom:20px;width:60px;height:60px;border:0;" +
      "border-radius:50%;background:#7c3aed;color:#fff;cursor:pointer;padding:0;display:flex;" +
      "align-items:center;justify-content:center;box-shadow:0 8px 24px rgba(124,58,237,.45)";
    var chatIcon =
      '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.7A8.4 8.4 0 1 1 21 11.5z"/></svg>';
    var closeIcon =
      '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    button.innerHTML = chatIcon;
    button.style.background = color;
    button.style.color = foreground;
    button.style.boxShadow = "0 8px 24px rgba(0,0,0,.35)";

    function layout() {
      var small = window.innerWidth < 480;
      panel.style.right = small ? "12px" : "20px";
      panel.style.width = small ? "calc(100vw - 24px)" : "380px";
    }
    function toggle() {
      open = !open;
      if (open && !frame) {
        frame = document.createElement("iframe");
        frame.src = origin + "/embed/" + id;
        frame.title = "Chat with " + name;
        frame.setAttribute("allow", "clipboard-write");
        frame.style.cssText = "width:100%;height:100%;border:0;display:block";
        panel.appendChild(frame);
      }
      layout();
      panel.style.display = open ? "block" : "none";
      button.innerHTML = open ? closeIcon : chatIcon;
      button.setAttribute("aria-label", open ? "Close chat" : "Chat with " + name);
      button.setAttribute("aria-expanded", open ? "true" : "false");
    }
    button.addEventListener("click", toggle);
    window.addEventListener("resize", layout);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && open) toggle(); });
    document.body.appendChild(panel);
    document.body.appendChild(button);
  }
})();
