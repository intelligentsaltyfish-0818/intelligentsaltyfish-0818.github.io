/**
 * 智慧小咸鱼 · 个人主页交互脚本（单屏分栏版）
 * 模块清单：
 *   1. initShowcaseTabs()  — 右侧「项目 / 笔记 / 作品集」切换与键盘支持
 *   2. initDetailModal()   — 笔记与作品集详情弹窗预览
 *   3. initFooterYear()    — 页脚年份自动同步
 */

document.addEventListener("DOMContentLoaded", () => {
  initShowcaseTabs();
  initDetailModal();
  initFooterYear();
});

/* 1. 右侧目录标签切换 */
function initShowcaseTabs() {
  const tabButtons = document.querySelectorAll(".tab-btn");
  const tabPanels = document.querySelectorAll(".tab-panel");
  if (!tabButtons.length || !tabPanels.length) return;

  const activateTab = (targetKey) => {
    tabButtons.forEach((btn) => {
      const isActive = btn.dataset.tab === targetKey;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });

    tabPanels.forEach((panel) => {
      const isActive = panel.dataset.panel === targetKey;
      panel.classList.toggle("is-active", isActive);
      panel.hidden = !isActive;
    });
  };

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activateTab(btn.dataset.tab);
    });
  });

  // 支持从笔记详情页返回 #notes / #gallery / #projects 时自动定位到对应标签
  const initialHash = window.location.hash.replace("#", "");
  if (["projects", "notes", "gallery"].includes(initialHash)) {
    activateTab(initialHash);
  }
}

/* 2. 笔记与作品详情预览弹窗 */
function initDetailModal() {
  const modal = document.getElementById("detailModal");
  const closeBtn = document.getElementById("modalClose");
  const modalCode = document.getElementById("modalCode");
  const modalType = document.getElementById("modalType");
  const modalDate = document.getElementById("modalDate");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  const triggers = document.querySelectorAll(".modal-trigger");

  if (!modal || !triggers.length) return;

  const openModal = (el) => {
    modalCode.textContent = el.dataset.code || "";
    modalType.textContent = el.dataset.type || "";
    modalDate.textContent = el.dataset.date || "";
    modalTitle.textContent = el.dataset.title || "";
    modalBody.textContent = el.dataset.body || "";

    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    closeBtn?.focus();
  };

  const closeModal = () => {
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
  };

  triggers.forEach((item) => {
    item.addEventListener("click", () => openModal(item));
    item.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openModal(item);
      }
    });
  });

  closeBtn?.addEventListener("click", closeModal);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) {
      closeModal();
    }
  });
}

/* 3. 页脚年份自动同步 */
function initFooterYear() {
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}
