(function () {
  "use strict";

  const STORAGE_KEY = "dhaba_menu_orders_v1";
  const CONFIG = window.DHABA_CONFIG || { title: "Dhaba Menu", whatsappNumber: "919500406385" };
  const MENU = Array.isArray(window.DHABA_MENU) ? window.DHABA_MENU : [];

  // Index menu items by id for fast, live-price lookups
  const itemLookup = new Map();
  for (const category of MENU) {
    for (const item of category.items) {
      itemLookup.set(item.id, { item, category });
    }
  }

  let state = loadState();
  let searchQuery = "";
  let selectedCategoryId = "all";
  let openChooserItemId = null;
  let isMobileSummaryOpen = false;
  let statusTimeoutId = null;

  // DOM references
  const orderTabsEl = document.getElementById("order-tabs");
  const searchInputEl = document.getElementById("search-input");
  const searchClearBtn = document.getElementById("search-clear-btn");
  const categoryPickerEl = document.getElementById("category-picker");
  const menuSectionsEl = document.getElementById("menu-sections");
  const summaryPanelEl = document.getElementById("summary-panel");
  const summaryBackdropEl = document.getElementById("summary-backdrop");
  const summarySubtitleEl = document.getElementById("summary-subtitle");
  const summaryBodyEl = document.getElementById("summary-body");
  const summaryTotalsEl = document.getElementById("summary-totals");
  const summaryCloseBtn = document.getElementById("summary-close-btn");
  const copyOrderBtn = document.getElementById("copy-order-btn");
  const whatsappBtn = document.getElementById("whatsapp-btn");
  const actionStatusEl = document.getElementById("action-status");
  const reviewOrdersBtn = document.getElementById("review-orders-btn");
  const reviewOrdersLabelEl = document.getElementById("review-orders-label");
  const srLiveEl = document.getElementById("sr-live");

  function createDefaultState() {
    return {
      orders: [{ number: 1, items: [] }],
      activeOrderNumber: 1,
      nextOrderNumber: 2
    };
  }

  function resolveItemVariant(itemId, variantLabel) {
    const entry = itemLookup.get(itemId);
    if (!entry) return null;
    const { item } = entry;
    if (Array.isArray(item.variants) && item.variants.length > 0) {
      const variant = item.variants.find((v) => v.label === variantLabel);
      if (!variant) return null;
      return { item, variantLabel: variant.label, price: variant.price };
    }
    if (variantLabel) return null;
    return { item, variantLabel: null, price: item.price };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.orders) || parsed.orders.length === 0) {
        return createDefaultState();
      }

      const seenNumbers = new Set();
      const sanitizedOrders = [];
      for (const rawOrder of parsed.orders) {
        const num = Number(rawOrder && rawOrder.number);
        if (!Number.isInteger(num) || num < 1 || seenNumbers.has(num)) continue;
        seenNumbers.add(num);

        const items = [];
        if (Array.isArray(rawOrder.items)) {
          for (const line of rawOrder.items) {
            if (!line || typeof line.itemId !== "string") continue;
            const qty = Number(line.qty);
            if (!Number.isInteger(qty) || qty < 1) continue;
            const vLabel = line.variantLabel || null;
            if (!resolveItemVariant(line.itemId, vLabel)) continue;
            items.push({ itemId: line.itemId, variantLabel: vLabel, qty });
          }
        }
        sanitizedOrders.push({ number: num, items });
      }

      if (sanitizedOrders.length === 0) return createDefaultState();

      const maxNum = Math.max(...sanitizedOrders.map((o) => o.number));
      const activeNum = sanitizedOrders.some((o) => o.number === parsed.activeOrderNumber)
        ? parsed.activeOrderNumber
        : sanitizedOrders[0].number;
      const nextNum = Number.isInteger(parsed.nextOrderNumber) && parsed.nextOrderNumber > maxNum
        ? parsed.nextOrderNumber
        : maxNum + 1;

      return {
        orders: sanitizedOrders,
        activeOrderNumber: activeNum,
        nextOrderNumber: nextNum
      };
    } catch {
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota/private-mode errors gracefully
    }
  }

  function getActiveOrder() {
    return state.orders.find((o) => o.number === state.activeOrderNumber) || state.orders[0];
  }

  function getLineQty(order, itemId, variantLabel) {
    const v = variantLabel || null;
    const found = order.items.find((l) => l.itemId === itemId && (l.variantLabel || null) === v);
    return found ? found.qty : 0;
  }

  function getOrderItemCount(order) {
    return order.items.reduce((sum, l) => sum + l.qty, 0);
  }

  function formatRupees(amount) {
    return `₹${amount}`;
  }

  function getMenuPriceDisplay(item) {
    if (Array.isArray(item.variants) && item.variants.length > 0) {
      const numericPrices = item.variants
        .map((v) => v.price)
        .filter((p) => typeof p === "number");
      if (numericPrices.length === 0) {
        return { text: "Confirm price", isConfirm: true };
      }
      const min = Math.min(...numericPrices);
      const max = Math.max(...numericPrices);
      const hasNull = item.variants.some((v) => v.price === null);
      if (min !== max || hasNull) {
        return { text: `From ${formatRupees(min)}`, isConfirm: false };
      }
      return { text: formatRupees(min), isConfirm: false };
    }

    if (item.price === null || item.price === undefined) {
      return { text: "Confirm price", isConfirm: true };
    }
    return { text: formatRupees(item.price), isConfirm: false };
  }

  // Capture focus key so re-renders preserve keyboard navigation cleanly
  function captureFocusKey() {
    const active = document.activeElement;
    return active && active.dataset ? active.dataset.focusKey || null : null;
  }

  function restoreFocusKey(key) {
    if (!key) return;
    const escaped = CSS.escape(key);
    const target = document.querySelector(`[data-focus-key="${escaped}"]`);
    if (target && typeof target.focus === "function") {
      target.focus({ preventScroll: true });
    }
  }

  function announce(text) {
    if (!srLiveEl) return;
    srLiveEl.textContent = "";
    requestAnimationFrame(() => {
      srLiveEl.textContent = text;
    });
  }

  // Mutations
  function addNewOrder() {
    const newNum = state.nextOrderNumber;
    state.orders.push({ number: newNum, items: [] });
    state.activeOrderNumber = newNum;
    state.nextOrderNumber = newNum + 1;
    openChooserItemId = null;
    saveState();
    renderAll(`order-tab-${newNum}`);
    announce(`Created and selected Order ${newNum}`);
  }

  function selectOrder(orderNumber) {
    if (state.activeOrderNumber === orderNumber) return;
    state.activeOrderNumber = orderNumber;
    saveState();
    renderAll(`order-tab-${orderNumber}`);
    announce(`Selected Order ${orderNumber}`);
  }

  function removeOrder(orderNumber) {
    if (state.orders.length <= 1) return;
    const idx = state.orders.findIndex((o) => o.number === orderNumber);
    if (idx === -1) return;
    state.orders.splice(idx, 1);
    if (state.activeOrderNumber === orderNumber) {
      const fallback = state.orders[Math.max(0, idx - 1)] || state.orders[0];
      state.activeOrderNumber = fallback.number;
    }
    saveState();
    renderAll(`order-tab-${state.activeOrderNumber}`);
    announce(`Removed Order ${orderNumber}`);
  }

  function clearOrderItems(orderNumber) {
    const order = state.orders.find((o) => o.number === orderNumber);
    if (!order || order.items.length === 0) return;
    order.items = [];
    saveState();
    renderAll();
    announce(`Cleared Order ${orderNumber}`);
  }

  function changeQty(orderNumber, itemId, variantLabel, delta, nextFocusKey) {
    const order = state.orders.find((o) => o.number === orderNumber);
    if (!order) return;
    const resolved = resolveItemVariant(itemId, variantLabel || null);
    if (!resolved) return;

    const v = variantLabel || null;
    const idx = order.items.findIndex((l) => l.itemId === itemId && (l.variantLabel || null) === v);
    if (idx === -1) {
      if (delta > 0) {
        order.items.push({ itemId, variantLabel: v, qty: delta });
      }
    } else {
      const updated = order.items[idx].qty + delta;
      if (updated <= 0) {
        order.items.splice(idx, 1);
      } else {
        order.items[idx].qty = updated;
      }
    }

    saveState();
    renderAll(nextFocusKey);
  }

  // Summary and WhatsApp message computation
  function buildSummaryData() {
    const orderSummaries = [];
    const pendingAggregated = new Map();
    let combinedKnownSubtotal = 0;
    let anyPending = false;
    let totalPortions = 0;

    for (const order of state.orders) {
      let knownSubtotal = 0;
      let orderHasPending = false;
      const lines = [];

      for (const rawLine of order.items) {
        const resolved = resolveItemVariant(rawLine.itemId, rawLine.variantLabel);
        if (!resolved) continue;
        const { item, variantLabel, price } = resolved;
        const displayName = variantLabel ? `${item.name} (${variantLabel})` : item.name;
        const isPending = price === null || price === undefined;
        const lineTotal = isPending ? null : price * rawLine.qty;

        if (isPending) {
          orderHasPending = true;
          anyPending = true;
          pendingAggregated.set(displayName, (pendingAggregated.get(displayName) || 0) + rawLine.qty);
        } else {
          knownSubtotal += lineTotal;
        }
        totalPortions += rawLine.qty;

        lines.push({
          itemId: rawLine.itemId,
          itemName: item.name,
          messageName: item.messageName || item.name,
          variantLabel,
          displayName,
          qty: rawLine.qty,
          unitPrice: price,
          lineTotal,
          isPending
        });
      }

      if (lines.length > 0) {
        combinedKnownSubtotal += knownSubtotal;
      }

      orderSummaries.push({
        number: order.number,
        lines,
        knownSubtotal,
        hasPending: orderHasPending
      });
    }

    const nonEmptyOrders = orderSummaries.filter((o) => o.lines.length > 0);
    const hasItems = nonEmptyOrders.length > 0;
    const pendingItems = Array.from(pendingAggregated.entries()).map(([name, qty]) => ({ name, qty }));

    // WhatsApp & copy message omits all prices, subtotals, and totals
    let message = "";
    if (hasItems) {
      const blocks = ["Dhaba Order"];

      for (const ord of nonEmptyOrders) {
        const ordLines = [`Order ${ord.number}`];
        for (const line of ord.lines) {
          const itemTitle = line.variantLabel
            ? `${line.messageName} (${line.variantLabel})`
            : line.messageName;
          ordLines.push(`• ${itemTitle} × ${line.qty}`);
        }
        blocks.push(ordLines.join("\n"));
      }

      message = blocks.join("\n\n");
    }

    return {
      orderSummaries,
      nonEmptyOrders,
      hasItems,
      anyPending,
      pendingItems,
      combinedKnownSubtotal,
      totalPortions,
      message
    };
  }

  // Rendering helpers
  function createStepper({ itemId, variantLabel, displayName, orderNumber, qty, focusPrefix, compact }) {
    const wrapper = document.createElement("div");
    wrapper.className = compact ? "qty-stepper summary-qty-stepper" : "qty-stepper";

    const vKey = variantLabel || "single";
    const decKey = `${focusPrefix}-dec-${orderNumber}-${itemId}-${vKey}`;
    const incKey = `${focusPrefix}-inc-${orderNumber}-${itemId}-${vKey}`;
    const addKey = `${focusPrefix}-add-${orderNumber}-${itemId}-${vKey}`;

    const decBtn = document.createElement("button");
    decBtn.type = "button";
    decBtn.className = "qty-btn";
    decBtn.textContent = "−";
    decBtn.dataset.focusKey = decKey;
    decBtn.setAttribute("aria-label", `Decrease ${displayName} quantity in Order ${orderNumber}`);
    decBtn.addEventListener("click", () => {
      const nextFocus = qty === 1 ? addKey : decKey;
      changeQty(orderNumber, itemId, variantLabel, -1, nextFocus);
    });

    const valueEl = document.createElement("span");
    valueEl.className = "qty-value";
    valueEl.textContent = String(qty);
    valueEl.setAttribute("aria-label", `${displayName} quantity ${qty}`);

    const incBtn = document.createElement("button");
    incBtn.type = "button";
    incBtn.className = "qty-btn";
    incBtn.textContent = "+";
    incBtn.dataset.focusKey = incKey;
    incBtn.setAttribute("aria-label", `Increase ${displayName} quantity in Order ${orderNumber}`);
    incBtn.addEventListener("click", () => {
      changeQty(orderNumber, itemId, variantLabel, 1, incKey);
    });

    wrapper.append(decBtn, valueEl, incBtn);
    return wrapper;
  }

  function renderOrderTabs() {
    orderTabsEl.innerHTML = "";
    const canRemove = state.orders.length > 1;

    for (const order of state.orders) {
      const isActive = order.number === state.activeOrderNumber;
      const count = getOrderItemCount(order);

      const group = document.createElement("div");
      group.className = isActive ? "order-tab-group is-active" : "order-tab-group";

      const tabBtn = document.createElement("button");
      tabBtn.type = "button";
      tabBtn.className = "order-tab-btn";
      tabBtn.setAttribute("role", "tab");
      tabBtn.setAttribute("aria-selected", isActive ? "true" : "false");
      tabBtn.dataset.focusKey = `order-tab-${order.number}`;
      tabBtn.textContent = `Order ${order.number}`;

      if (count > 0) {
        const badge = document.createElement("span");
        badge.className = "order-tab-count";
        badge.textContent = String(count);
        badge.setAttribute("aria-label", `${count} items`);
        tabBtn.appendChild(badge);
      }

      tabBtn.addEventListener("click", () => selectOrder(order.number));
      group.appendChild(tabBtn);

      if (canRemove && isActive) {
        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "order-tab-remove";
        removeBtn.textContent = "×";
        removeBtn.setAttribute("aria-label", `Remove Order ${order.number}`);
        removeBtn.addEventListener("click", () => removeOrder(order.number));
        group.appendChild(removeBtn);
      }

      orderTabsEl.appendChild(group);
    }

    const newBtn = document.createElement("button");
    newBtn.type = "button";
    newBtn.className = "new-order-btn";
    newBtn.textContent = "+ New order";
    newBtn.dataset.focusKey = "new-order-btn";
    newBtn.addEventListener("click", addNewOrder);
    orderTabsEl.appendChild(newBtn);
  }

  function renderCategoryPicker() {
    categoryPickerEl.innerHTML = "";

    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = selectedCategoryId === "all" ? "category-chip is-active" : "category-chip";
    allBtn.textContent = "All";
    allBtn.setAttribute("aria-pressed", selectedCategoryId === "all" ? "true" : "false");
    allBtn.addEventListener("click", () => {
      selectedCategoryId = "all";
      renderCategoryPicker();
      renderMenu();
    });
    categoryPickerEl.appendChild(allBtn);

    for (const cat of MENU) {
      const isSelected = selectedCategoryId === cat.id;
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = isSelected ? "category-chip is-active" : "category-chip";
      chip.textContent = cat.name;
      chip.setAttribute("aria-pressed", isSelected ? "true" : "false");
      chip.addEventListener("click", () => {
        selectedCategoryId = cat.id;
        renderCategoryPicker();
        renderMenu();
      });
      categoryPickerEl.appendChild(chip);
    }
  }

  function renderMenu() {
    menuSectionsEl.innerHTML = "";
    const activeOrder = getActiveOrder();
    const query = searchQuery.trim().toLowerCase();

    const filteredCategories = [];
    for (const category of MENU) {
      if (selectedCategoryId !== "all" && category.id !== selectedCategoryId) {
        continue;
      }
      const matchingItems = category.items.filter((item) => {
        if (!query) return true;
        if (item.name.toLowerCase().includes(query)) return true;
        if (category.name.toLowerCase().includes(query)) return true;
        if (Array.isArray(item.variants)) {
          return item.variants.some((v) => v.label.toLowerCase().includes(query));
        }
        return false;
      });
      if (matchingItems.length > 0) {
        filteredCategories.push({ category, items: matchingItems });
      }
    }

    if (filteredCategories.length === 0) {
      const emptyBox = document.createElement("div");
      emptyBox.className = "empty-menu-state";
      const msg = document.createElement("p");
      msg.textContent = query
        ? `No dishes match "${searchQuery.trim()}".`
        : "No dishes in this category.";
      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "empty-reset-btn";
      resetBtn.textContent = "Show full menu";
      resetBtn.addEventListener("click", () => {
        searchQuery = "";
        selectedCategoryId = "all";
        searchInputEl.value = "";
        searchClearBtn.hidden = true;
        renderCategoryPicker();
        renderMenu();
      });
      emptyBox.append(msg, resetBtn);
      menuSectionsEl.appendChild(emptyBox);
      return;
    }

    for (const { category, items } of filteredCategories) {
      const section = document.createElement("section");
      section.className = "menu-section";
      section.setAttribute("aria-labelledby", `cat-heading-${category.id}`);

      const header = document.createElement("div");
      header.className = "menu-section-header";

      const title = document.createElement("h2");
      title.className = "menu-section-title";
      title.id = `cat-heading-${category.id}`;
      title.textContent = category.name;

      header.appendChild(title);
      section.appendChild(header);

      const list = document.createElement("ul");
      list.className = "menu-list";

      for (const item of items) {
        const li = document.createElement("li");
        li.className = "menu-item";

        const row = document.createElement("div");
        row.className = "menu-row";

        const nameEl = document.createElement("span");
        nameEl.className = "dish-name";
        nameEl.textContent = item.name;

        const priceInfo = getMenuPriceDisplay(item);
        const priceEl = document.createElement("span");
        priceEl.className = priceInfo.isConfirm ? "dish-price is-confirm" : "dish-price";
        priceEl.textContent = priceInfo.text;

        const controlEl = document.createElement("div");
        controlEl.className = "dish-control";

        const isMultiVariant = Array.isArray(item.variants) && item.variants.length > 0;

        if (!isMultiVariant) {
          const qty = getLineQty(activeOrder, item.id, null);
          if (qty === 0) {
            const addBtn = document.createElement("button");
            addBtn.type = "button";
            addBtn.className = "add-btn";
            addBtn.textContent = "Add";
            addBtn.dataset.focusKey = `menu-add-${activeOrder.number}-${item.id}-single`;
            addBtn.setAttribute("aria-label", `Add ${item.name} to Order ${activeOrder.number}`);
            addBtn.addEventListener("click", () => {
              changeQty(
                activeOrder.number,
                item.id,
                null,
                1,
                `menu-inc-${activeOrder.number}-${item.id}-single`
              );
            });
            controlEl.appendChild(addBtn);
          } else {
            controlEl.appendChild(
              createStepper({
                itemId: item.id,
                variantLabel: null,
                displayName: item.name,
                orderNumber: activeOrder.number,
                qty,
                focusPrefix: "menu",
                compact: false
              })
            );
          }

          row.append(nameEl, priceEl, controlEl);
          li.appendChild(row);
        } else {
          const addedVariants = item.variants
            .map((v) => ({
              label: v.label,
              price: v.price,
              qty: getLineQty(activeOrder, item.id, v.label)
            }))
            .filter((v) => v.qty > 0);

          const isChooserOpen = openChooserItemId === item.id;
          const addBtn = document.createElement("button");
          addBtn.type = "button";
          addBtn.className = addedVariants.length > 0 ? "add-btn has-variants-added" : "add-btn";
          addBtn.textContent = isChooserOpen ? "Close" : addedVariants.length > 0 ? "+ Option" : "Add";
          addBtn.setAttribute("aria-expanded", isChooserOpen ? "true" : "false");
          addBtn.dataset.focusKey = `menu-variant-toggle-${item.id}`;
          addBtn.setAttribute(
            "aria-label",
            `${isChooserOpen ? "Close" : "Choose"} ${item.name} options for Order ${activeOrder.number}`
          );
          addBtn.addEventListener("click", () => {
            openChooserItemId = isChooserOpen ? null : item.id;
            renderMenu();
            if (openChooserItemId === item.id) {
              const firstFocus = document.querySelector(
                `[data-chooser-first="${CSS.escape(item.id)}"]`
              );
              if (firstFocus) {
                firstFocus.focus({ preventScroll: true });
                firstFocus.scrollIntoView({ block: "nearest" });
              }
            } else {
              restoreFocusKey(`menu-variant-toggle-${item.id}`);
            }
          });

          controlEl.appendChild(addBtn);
          row.append(nameEl, priceEl, controlEl);
          li.appendChild(row);

          // Show already-added variants with direct [-] qty [+] controls for this order
          if (addedVariants.length > 0 && !isChooserOpen) {
            const addedList = document.createElement("div");
            addedList.className = "variant-added-list";
            for (const av of addedVariants) {
              const vRow = document.createElement("div");
              vRow.className = "variant-added-row";

              const vLabel = document.createElement("span");
              vLabel.className = "variant-added-label";
              vLabel.textContent = av.label;

              const vPrice = document.createElement("span");
              vPrice.className = "variant-added-price";
              vPrice.textContent = av.price === null ? "Confirm price" : formatRupees(av.price);

              const vControl = document.createElement("div");
              vControl.className = "dish-control";
              vControl.appendChild(
                createStepper({
                  itemId: item.id,
                  variantLabel: av.label,
                  displayName: `${item.name} (${av.label})`,
                  orderNumber: activeOrder.number,
                  qty: av.qty,
                  focusPrefix: "menu",
                  compact: false
                })
              );

              vRow.append(vLabel, vPrice, vControl);
              addedList.appendChild(vRow);
            }
            li.appendChild(addedList);
          }

          // Inline variant chooser
          if (isChooserOpen) {
            const chooser = document.createElement("div");
            chooser.className = "variant-chooser";
            chooser.setAttribute("role", "region");
            chooser.setAttribute("aria-label", `${item.name} options`);

            const chooserHead = document.createElement("div");
            chooserHead.className = "variant-chooser-head";

            const chooserTitle = document.createElement("span");
            chooserTitle.className = "variant-chooser-title";
            chooserTitle.textContent = `Choose option for Order ${activeOrder.number}`;

            const closeBtn = document.createElement("button");
            closeBtn.type = "button";
            closeBtn.className = "variant-chooser-close";
            closeBtn.textContent = "Done";
            closeBtn.addEventListener("click", () => {
              openChooserItemId = null;
              renderMenu();
              restoreFocusKey(`menu-variant-toggle-${item.id}`);
            });

            chooserHead.append(chooserTitle, closeBtn);
            chooser.appendChild(chooserHead);

            const optionList = document.createElement("div");
            optionList.className = "variant-option-list";

            item.variants.forEach((variant, vIndex) => {
              const optRow = document.createElement("div");
              optRow.className = "variant-option-row";

              const optName = document.createElement("span");
              optName.className = "variant-option-name";
              optName.textContent = variant.label;

              const optPrice = document.createElement("span");
              optPrice.className = "variant-option-price";
              optPrice.textContent = variant.price === null ? "Confirm price" : formatRupees(variant.price);

              const optCtrl = document.createElement("div");
              optCtrl.className = "dish-control";

              const qty = getLineQty(activeOrder, item.id, variant.label);
              if (qty === 0) {
                const vAddBtn = document.createElement("button");
                vAddBtn.type = "button";
                vAddBtn.className = "add-btn";
                vAddBtn.textContent = "Add";
                const fKey = `chooser-add-${activeOrder.number}-${item.id}-${variant.label}`;
                vAddBtn.dataset.focusKey = fKey;
                if (vIndex === 0) {
                  vAddBtn.dataset.chooserFirst = item.id;
                }
                vAddBtn.setAttribute(
                  "aria-label",
                  `Add ${item.name} (${variant.label}) to Order ${activeOrder.number}`
                );
                vAddBtn.addEventListener("click", () => {
                  changeQty(
                    activeOrder.number,
                    item.id,
                    variant.label,
                    1,
                    `chooser-inc-${activeOrder.number}-${item.id}-${variant.label}`
                  );
                });
                optCtrl.appendChild(vAddBtn);
              } else {
                const stepper = createStepper({
                  itemId: item.id,
                  variantLabel: variant.label,
                  displayName: `${item.name} (${variant.label})`,
                  orderNumber: activeOrder.number,
                  qty,
                  focusPrefix: "chooser",
                  compact: false
                });
                if (vIndex === 0) {
                  const firstBtn = stepper.querySelector("button");
                  if (firstBtn) firstBtn.dataset.chooserFirst = item.id;
                }
                optCtrl.appendChild(stepper);
              }

              optRow.append(optName, optPrice, optCtrl);
              optionList.appendChild(optRow);
            });

            chooser.appendChild(optionList);
            li.appendChild(chooser);
          }
        }

        list.appendChild(li);
      }

      section.appendChild(list);
      menuSectionsEl.appendChild(section);
    }
  }

  function renderSummaryAndStickyBar() {
    const summary = buildSummaryData();
    const canRemoveOrder = state.orders.length > 1;

    // Mobile sticky button text
    if (!summary.hasItems) {
      reviewOrdersLabelEl.textContent = "Review orders · ₹0";
    } else if (summary.anyPending) {
      reviewOrdersLabelEl.textContent =
        summary.combinedKnownSubtotal > 0
          ? `Review orders · ${formatRupees(summary.combinedKnownSubtotal)} + pending`
          : "Review orders · Confirm price";
    } else {
      reviewOrdersLabelEl.textContent = `Review orders · ${formatRupees(summary.combinedKnownSubtotal)}`;
    }

    // Summary subtitle
    const orderCountLabel =
      summary.nonEmptyOrders.length === 1
        ? "1 order with items"
        : `${summary.nonEmptyOrders.length} orders with items`;
    summarySubtitleEl.textContent = summary.hasItems
      ? `${orderCountLabel} · Adding to Order ${state.activeOrderNumber}`
      : `Adding to Order ${state.activeOrderNumber}`;

    // Summary body
    summaryBodyEl.innerHTML = "";
    if (!summary.hasItems && state.orders.length === 1) {
      const empty = document.createElement("p");
      empty.className = "summary-empty";
      empty.textContent = "No dishes added yet. Tap Add on any menu item to start.";
      summaryBodyEl.appendChild(empty);
    } else {
      for (const ord of summary.orderSummaries) {
        const block = document.createElement("section");
        block.className = "summary-order-block";
        block.setAttribute("aria-label", `Order ${ord.number}`);

        const head = document.createElement("div");
        head.className = "summary-order-head";

        const isActive = ord.number === state.activeOrderNumber;
        const titleBtn = document.createElement("button");
        titleBtn.type = "button";
        titleBtn.className = isActive ? "summary-order-title-btn is-active" : "summary-order-title-btn";
        titleBtn.textContent = isActive ? `Order ${ord.number} (active)` : `Order ${ord.number}`;
        titleBtn.addEventListener("click", () => {
          selectOrder(ord.number);
          if (isMobileSummaryOpen) {
            closeMobileSummary();
          }
        });

        const actions = document.createElement("div");
        actions.className = "summary-order-actions";

        if (ord.lines.length > 0) {
          const clearBtn = document.createElement("button");
          clearBtn.type = "button";
          clearBtn.className = "summary-order-remove";
          clearBtn.textContent = "Clear";
          clearBtn.setAttribute("aria-label", `Clear all items in Order ${ord.number}`);
          clearBtn.addEventListener("click", () => clearOrderItems(ord.number));
          actions.appendChild(clearBtn);
        }

        if (canRemoveOrder) {
          const rmBtn = document.createElement("button");
          rmBtn.type = "button";
          rmBtn.className = "summary-order-remove";
          rmBtn.textContent = "Remove";
          rmBtn.setAttribute("aria-label", `Remove Order ${ord.number}`);
          rmBtn.addEventListener("click", () => removeOrder(ord.number));
          actions.appendChild(rmBtn);
        }

        head.append(titleBtn, actions);
        block.appendChild(head);

        if (ord.lines.length === 0) {
          const emptyLine = document.createElement("p");
          emptyLine.className = "summary-order-empty";
          emptyLine.textContent = "No items added yet.";
          block.appendChild(emptyLine);
        } else {
          const ul = document.createElement("ul");
          ul.className = "summary-line-list";

          for (const line of ord.lines) {
            const li = document.createElement("li");
            li.className = "summary-line";

            const info = document.createElement("div");
            info.className = "summary-line-info";

            const nameSpan = document.createElement("div");
            nameSpan.className = "summary-line-name";
            nameSpan.textContent = line.displayName;

            const metaSpan = document.createElement("div");
            metaSpan.className = "summary-line-meta";
            metaSpan.textContent = line.isPending
              ? `Qty ${line.qty} · Confirm price`
              : `${formatRupees(line.unitPrice)} × ${line.qty}`;

            info.append(nameSpan, metaSpan);

            const right = document.createElement("div");
            right.className = "summary-line-right";

            const priceSpan = document.createElement("span");
            priceSpan.className = line.isPending ? "summary-line-price is-confirm" : "summary-line-price";
            priceSpan.textContent = line.isPending ? "Confirm price" : formatRupees(line.lineTotal);

            const stepper = createStepper({
              itemId: line.itemId,
              variantLabel: line.variantLabel,
              displayName: line.displayName,
              orderNumber: ord.number,
              qty: line.qty,
              focusPrefix: "summary",
              compact: true
            });

            right.append(priceSpan, stepper);
            li.append(info, right);
            ul.appendChild(li);
          }

          block.appendChild(ul);

          const subRow = document.createElement("div");
          subRow.className = "summary-order-subtotal";
          const subLabel = document.createElement("span");
          subLabel.textContent = ord.hasPending ? "Known subtotal" : "Subtotal";
          const subVal = document.createElement("span");
          subVal.textContent = formatRupees(ord.knownSubtotal);
          subRow.append(subLabel, subVal);
          block.appendChild(subRow);
        }

        summaryBodyEl.appendChild(block);
      }
    }

    // Combined totals
    summaryTotalsEl.innerHTML = "";
    const totalRow = document.createElement("div");
    totalRow.className = "summary-total-row";

    const totalLabel = document.createElement("span");
    totalLabel.textContent = summary.anyPending ? "Combined known subtotal" : "Combined total";

    const totalVal = document.createElement("span");
    totalVal.textContent = formatRupees(summary.combinedKnownSubtotal);

    totalRow.append(totalLabel, totalVal);
    summaryTotalsEl.appendChild(totalRow);

    if (summary.anyPending) {
      const pendingNote = document.createElement("p");
      pendingNote.className = "summary-pending-note";
      const pendingText = summary.pendingItems.map((p) => `${p.name} × ${p.qty}`).join(", ");
      pendingNote.textContent = `Price to confirm: ${pendingText}`;
      summaryTotalsEl.appendChild(pendingNote);
    }

    // Actions: Copy & Send on WhatsApp
    copyOrderBtn.disabled = !summary.hasItems;
    if (summary.hasItems) {
      const waUrl = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(summary.message)}`;
      whatsappBtn.href = waUrl;
      whatsappBtn.classList.remove("is-disabled");
      whatsappBtn.setAttribute("aria-disabled", "false");
      whatsappBtn.removeAttribute("tabindex");
    } else {
      whatsappBtn.removeAttribute("href");
      whatsappBtn.classList.add("is-disabled");
      whatsappBtn.setAttribute("aria-disabled", "true");
      whatsappBtn.setAttribute("tabindex", "-1");
    }
  }

  function renderAll(explicitFocusKey) {
    const focusKey = explicitFocusKey || captureFocusKey();
    renderOrderTabs();
    renderMenu();
    renderSummaryAndStickyBar();
    if (focusKey) {
      restoreFocusKey(focusKey);
    }
  }

  // Mobile summary modal/sheet open & close
  function openMobileSummary() {
    isMobileSummaryOpen = true;
    summaryPanelEl.classList.add("is-open");
    summaryBackdropEl.hidden = false;
    document.body.style.overflow = "hidden";
    summaryCloseBtn.focus();
  }

  function closeMobileSummary() {
    isMobileSummaryOpen = false;
    summaryPanelEl.classList.remove("is-open");
    summaryBackdropEl.hidden = true;
    document.body.style.overflow = "";
    reviewOrdersBtn.focus();
  }

  function showActionStatus(text) {
    actionStatusEl.textContent = text;
    if (statusTimeoutId) {
      clearTimeout(statusTimeoutId);
    }
    statusTimeoutId = setTimeout(() => {
      actionStatusEl.textContent = "";
    }, 2600);
  }

  async function copyOrderText() {
    const summary = buildSummaryData();
    if (!summary.hasItems) return;

    let copied = false;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        await navigator.clipboard.writeText(summary.message);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (!copied) {
      const ta = document.createElement("textarea");
      ta.value = summary.message;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        copied = document.execCommand("copy");
      } catch {
        copied = false;
      }
      document.body.removeChild(ta);
    }

    showActionStatus(copied ? "Order text copied to clipboard." : "Unable to copy automatically.");
  }

  // Event listeners
  searchInputEl.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    searchClearBtn.hidden = searchQuery.length === 0;
    renderMenu();
  });

  searchClearBtn.addEventListener("click", () => {
    searchQuery = "";
    searchInputEl.value = "";
    searchClearBtn.hidden = true;
    renderMenu();
    searchInputEl.focus();
  });

  reviewOrdersBtn.addEventListener("click", openMobileSummary);
  summaryCloseBtn.addEventListener("click", closeMobileSummary);
  summaryBackdropEl.addEventListener("click", closeMobileSummary);

  copyOrderBtn.addEventListener("click", copyOrderText);

  whatsappBtn.addEventListener("click", (e) => {
    if (whatsappBtn.getAttribute("aria-disabled") === "true") {
      e.preventDefault();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (isMobileSummaryOpen) {
        closeMobileSummary();
      } else if (openChooserItemId !== null) {
        const prevId = openChooserItemId;
        openChooserItemId = null;
        renderMenu();
        restoreFocusKey(`menu-variant-toggle-${prevId}`);
      }
    }
  });

  // Initial render
  renderCategoryPicker();
  renderAll();
})();
