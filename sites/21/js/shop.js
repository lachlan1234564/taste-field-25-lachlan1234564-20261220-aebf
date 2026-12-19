(() => {
  "use strict";
  const { oils, freeFrom, volume } = window.Oria;
  const find = (selector, parent = document) => parent.querySelector(selector);
  const all = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const text = (selector, value, parent) => all(selector, parent).forEach(node => node.textContent = value);
  const money = value => "€" + value.toLocaleString("en-IE");
  const bottles = n => n === 1 ? "1 bottle" : n + " bottles";
  const byId = id => oils.find(o => o.id === id);
  const max = Math.floor(Number.MAX_SAFE_INTEGER / (1 + oils.reduce((n, o) => n + o.price, 0)));
  const valid = n => Number.isSafeInteger(n) && n > 0 && n <= max;
  const clean = raw => Object.fromEntries(oils.map(({id}) => [id, valid(raw?.[id]) ? raw[id] : 0]));
  const key = "oria.bag.v1." + new URL(".", location.href).pathname;
  const localFile = location.protocol === "file:";
  const cart = find("[data-cart]");
  const review = find(".review");
  const notice = find("[data-notice]");
  const status = find("[data-status]");
  const deliveryCopy = find("[data-bag-cost]")?.textContent;
  let noticeTimer, returnFocus, undo;
  let liveAnnouncement;
  let storage;
  let bag;
  const drafts = {};
  const originalLinks = all('a[href]').map(link => [link,link.getAttribute("href")]);

  // Restrict the saved data to the two bottle counts and this shop folder.
  function getStore(name) {
    try {
      const store = window[name];
      store.setItem(key + ".test", "1");
      store.removeItem(key + ".test");
      return store;
    } catch { return null; }
  }
  storage = getStore("localStorage") || getStore("sessionStorage");
  function read() {
    if (storage) {
      try { return clean(JSON.parse(storage.getItem(key))); }
      catch { return clean(); }
    }
    return clean(bag);
  }
  function save() {
    if (!storage) return;
    try { storage.setItem(key, JSON.stringify(bag)); }
    catch { storage = null; }
  }
  function remember(key, value) {
    try { sessionStorage.setItem(key, JSON.stringify(value)); } catch { /* Optional tab memory. */ }
  }
  function getDrafts() {
    try { return clean(JSON.parse(sessionStorage.getItem(key + ".quantities"))); }
    catch { return clean(); }
  }

  // A local file can have its own storage origin. Carry only the two quantities
  // between pages in that case, and if browser storage has been disabled.
  function carryInLinks() {
    if (storage && !localFile) return;
    const query = "?bag=" + oils.map(o => bag[o.id]).join(".");
    for (const [a,raw] of originalLinks) {
      if (raw.startsWith("#") || a.hasAttribute("data-bag-return")) continue;
      const [page,part] = raw.split("#");
      a.setAttribute("href", page + query + (part ? "#" + part : ""));
    }
    if (!storage) {
      try { history.replaceState(history.state, "", location.pathname + query + location.hash); }
      catch { /* Some browsers do not allow changing a local file URL. */ }
    }
  }
  function start() {
    bag = read();
    const carried = new URLSearchParams(location.search).get("bag");
    if ((!storage || localFile) && /^\d+\.\d+$/.test(carried || "")) {
      const values = carried.split(".");
      bag = clean(Object.fromEntries(oils.map((o,i) => [o.id, Number(values[i])])));
      save();
      if (storage) {
        try { history.replaceState(history.state, "", location.pathname + location.hash); } catch {}
      }
    }
  }
  const totals = () => window.Oria.totals(bag);
  function announce(message) {
    clearTimeout(liveAnnouncement);
    status.textContent = "";
    liveAnnouncement = setTimeout(() => {status.textContent = message;}, 30);
  }
  function dismiss() {
    clearTimeout(noticeTimer);
    if (notice.contains(document.activeElement) && returnFocus?.isConnected) returnFocus.focus({preventScroll:true});
    notice.hidden = true;
    undo = null;
  }
  function scheduleDismiss() {
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => {
      if (!notice.matches(":focus-within, :hover")) dismiss();
    }, 6500);
  }
  function inform(message, trigger, action = "bag", restore) {
    returnFocus = trigger;
    undo = restore;
    find("[data-undo]").hidden = action !== "undo";
    find("[data-view-bag]").hidden = action !== "bag";
    text("[data-notice-text]", message);
    notice.hidden = false;
    scheduleDismiss();
    const {count,total} = totals();
    announce(message + ". " + bottles(count) + " in your bag, " + money(total) + " including delivery.");
  }
  find("[data-dismiss]").addEventListener("click", dismiss);
  find("[data-undo]").addEventListener("click", () => undo?.());
  notice.addEventListener("focusout",scheduleDismiss);
  notice.addEventListener("pointerleave",scheduleDismiss);
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !notice.hidden && !review?.open) dismiss();
  });

  function drawStep(container, value, editing) {
    const input = find("input",container);
    if (input !== editing) input.value = value;
    input.removeAttribute("aria-invalid");
    find('[data-step="-1"]',container).disabled = value <= 1;
    find('[data-step="1"]',container).disabled = value >= max;
  }
  function drawBuy(box, value, editing) {
    const oil = byId(box.dataset.buy);
    drafts[oil.id] = value;
    drawStep(box, value, editing);
    const amount = money(oil.price * value);
    text("[data-value]", amount, box);
    const button = find("[data-add]", box);
    button.setAttribute("aria-label","Add to bag, " + bottles(value) + " of " + oil.name + ", " + amount);
    const choice = box.closest(".choice");
    if (choice) {
      // On small screens the button has no price slot. Show the extended
      // amount in the price line while keeping the unit price available.
      const price = find(".unit-price", choice);
      text(".line-amount", " × " + value + " = " + amount, price);
      price.dataset.quantity = value;
    }
  }
  function showDrafts() {
    const remembered = getDrafts();
    for (const box of all("[data-buy]")) {
      const id = box.dataset.buy;
      drawBuy(box, remembered[id] || drafts[id] || 1);
    }
  }
  function render(editing) {
    const { count, subtotal, fee, total } = totals();
    text("[data-bag-count]", count);
    text("[data-bag-line]", count ? bottles(count) + " · " + money(total) + " including delivery" : "Your bag is empty.");
    if (deliveryCopy) {
      text("[data-bag-cost]", count ? bottles(count) + " · " + money(total) + " including delivery" : deliveryCopy);
      find("[data-inline-bag]").hidden = !count;
    }
    const link = find("[data-bag-return]");
    if (link) {
      const query = storage && !localFile ? "" : "?bag=" + oils.map(o=>bag[o.id]).join(".");
      link.setAttribute("href",count ? "bag.html" + query : "#oils");
      link.textContent = count ? "View bag" : "Choose your oils";
    }
    carryInLinks();
    if (!cart) return;
    find("[data-empty]").hidden = count !== 0;
    find("[data-full]").hidden = !count;
    cart.classList.toggle("empty-cart", !count);
    if (!count && review.open) review.close();
    for (const {id, name, price} of oils) {
      const row = find('[data-row="' + id + '"]');
      const summaryRow = find('[data-review-row="' + id + '"]');
      const n = bag[id];
      row.hidden = summaryRow.hidden = !n;
      if (!n) continue;
      drawStep(row, n, editing);
      text("[data-line-price]", money(price * n), row);
      text("[data-line-price]", money(price * n), summaryRow);
      text("[data-review-name]", n + " × " + name, summaryRow);
    }
    text("[data-subtotal]", money(subtotal));
    text("[data-delivery]", fee || !count ? money(fee) : "Free");
    text("[data-total]", money(total));
    text("[data-order-count]", bottles(count) + " · " + volume + " ml each");
    text("[data-shipping-text]", fee ? money(freeFrom - subtotal) + " more for free delivery." : "Your bag qualifies for free delivery.");
  }
  function commit(editing) {
    save();
    render(editing);
  }
  function setQuantity(box, value, editing) {
    if (!valid(value)) return;
    if (box.dataset.buy) {
      drawBuy(box, value, editing);
      remember(key + ".quantities", {...getDrafts(), ...drafts});
      return;
    }
    const id = box.dataset.row;
    bag = read();
    bag[id] = value;
    commit(editing);
    const {total, fee} = totals();
    announce(byId(id).name + ", " + bottles(value) + ". Delivery " + (fee ? money(fee) : "is free") + ". Total " + money(total) + ".");
  }
  function setupStep(box) {
    const id = box.dataset.buy || box.dataset.row;
    const input = find("input",box);
    input.max = max;
    const current = () => box.dataset.buy ? drafts[id] : bag[id];
    for (const button of all("[data-step]",box)) {
      button.addEventListener("click", event => {
        if (!notice.hidden) dismiss();
        setQuantity(box, current() + Number(button.dataset.step));
        if (button.disabled && event.detail === 0) input.focus({preventScroll:true});
      });
    }
    input.addEventListener("input", () => {
      if (valid(input.valueAsNumber)) {
        if (!notice.hidden) dismiss();
        setQuantity(box, input.valueAsNumber, input);
      } else {
        input.setAttribute("aria-invalid","true");
      }
    });
    input.addEventListener("blur", () => {
      if (!valid(input.valueAsNumber)) {
        if (box.dataset.buy) {
          // Keep the invalid draft visible, so a click cannot add a different quantity.
          announce("Enter a whole number of bottles, starting at one.");
          return;
        }
        const message = "Enter a whole number of bottles. Kept " + current() + ".";
        inform(message,input,"dismiss");
      }
      input.value = current();
      input.removeAttribute("aria-invalid");
    });
    input.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        input.value = current();
        input.removeAttribute("aria-invalid");
      }
      if (event.key === "Enter") {
        event.preventDefault();
        if (box.dataset.buy && !valid(input.valueAsNumber)) input.reportValidity();
        else input.blur();
      }
    });
  }
  function add(event) {
    const button = event.currentTarget;
    const id = button.dataset.add;
    const box = button.closest("[data-buy]");
    if (box && !valid(find("input",box).valueAsNumber)) {
      const input = find("input",box);
      input.focus({preventScroll:true});
      inform("Enter a whole number of bottles, starting at one.", input, "dismiss");
      return;
    }
    const chosen = id === "both" ? oils : [byId(id)];
    const qty = id === "both" ? 1 : drafts[id];
    bag = read();
    if (chosen.some(o => !valid(bag[o.id] + qty))) {
      inform("Enter a smaller quantity.", button, "dismiss");
      return;
    }
    for (const oil of chosen) bag[oil.id] += qty;
    commit();
    if (box) setQuantity(box,1);
    const message = id === "both" ? "Added one of each oil" : "Added " + qty + " × " + byId(id).name;
    inform(message,button);
    if (event.detail === 0) find("[data-view-bag]").focus({preventScroll:true});
  }
  function remove(event) {
    const trigger = event.currentTarget;
    const id = trigger.dataset.remove;
    const name = byId(id).name;
    const n = bag[id];
    bag[id] = 0;
    commit();
    const focusTarget = find(".bag-row:not([hidden]) [data-remove]") || find("[data-empty] a");
    focusTarget.focus({preventScroll:true});
    inform("Removed " + name, focusTarget, "undo", () => {
      dismiss();
      bag = read();
      bag[id] = n;
      commit();
      trigger.focus({preventScroll:true});
      announce("Restored " + name + ". Total " + money(totals().total) + " including delivery.");
    });
    if (event.detail === 0) find("[data-undo]").focus({preventScroll:true});
  }

  start();
  showDrafts();
  render();
  all("[data-buy],[data-row]").forEach(setupStep);
  all("[data-add]").forEach(button => button.addEventListener("click", add));
  all("[data-remove]").forEach(button => button.addEventListener("click", remove));
  if (review) {
    find("[data-review]").addEventListener("click", () => {
      dismiss();
      review.showModal();
    });
    all("[data-close]").forEach(button => button.addEventListener("click", () => review.close()));
    review.addEventListener("click", event => {if (event.target === review) review.close();});
  }
  window.addEventListener("storage", event => {
    if (event.key === key || event.key === null) {dismiss(); bag = read(); render();}
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted) {dismiss(); bag = read(); showDrafts(); render();}
  });
})();
