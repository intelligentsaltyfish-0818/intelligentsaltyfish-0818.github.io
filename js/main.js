/**
 * 智慧小咸鱼 · 个人主页交互脚本（单屏分栏版）
 * 模块清单：
 *   1. initShowcaseTabs()  — 右侧「项目 / 笔记 / 作品集」切换与 URL Hash 定位
 *   2. initGalleryLightbox() — 作品集大图灯箱（支持组图左右翻页与键盘导航）
 *   3. initFooterYear()    — 页脚年份自动同步
 */

document.addEventListener("DOMContentLoaded", () => {
  initShowcaseTabs();
  initGalleryLightbox();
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

/* 2. 作品集大图灯箱（单图 / 多图系列翻页） */
function initGalleryLightbox() {
  const modal = document.getElementById("lightboxModal");
  const closeBtn = document.getElementById("lightboxClose");
  const codeEl = document.getElementById("lightboxCode");
  const titleEl = document.getElementById("lightboxTitle");
  const counterEl = document.getElementById("lightboxCounter");
  const imgEl = document.getElementById("lightboxImg");
  const prevBtn = document.getElementById("lightboxPrev");
  const nextBtn = document.getElementById("lightboxNext");
  const thumbsEl = document.getElementById("lightboxThumbs");
  const triggers = document.querySelectorAll(".gallery-trigger");

  if (!modal || !triggers.length) return;

  let currentImages = [];
  let currentIndex = 0;
  let currentTitle = "";

  const renderSlide = (index) => {
    if (!currentImages.length) return;
    currentIndex = (index + currentImages.length) % currentImages.length;
    imgEl.src = currentImages[currentIndex];
    imgEl.alt = `${currentTitle} (${currentIndex + 1}/${currentImages.length})`;
    counterEl.textContent = `${currentIndex + 1} / ${currentImages.length}`;

    thumbsEl.querySelectorAll(".lightbox-thumb").forEach((btn, idx) => {
      btn.classList.toggle("is-active", idx === currentIndex);
    });
  };

  const openLightbox = (card) => {
    const raw = card.dataset.images || "";
    currentImages = raw.split("|").map((s) => s.trim()).filter(Boolean);
    if (!currentImages.length) return;

    currentTitle = card.dataset.title || "";
    codeEl.textContent = card.dataset.code || "ART";
    titleEl.textContent = currentTitle;

    const isMulti = currentImages.length > 1;
    prevBtn.hidden = !isMulti;
    nextBtn.hidden = !isMulti;
    thumbsEl.hidden = !isMulti;

    thumbsEl.innerHTML = "";
    if (isMulti) {
      currentImages.forEach((src, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "lightbox-thumb";
        btn.setAttribute("aria-label", `查看第 ${idx + 1} 张`);
        const thumbImg = document.createElement("img");
        thumbImg.src = src;
        thumbImg.alt = "";
        btn.appendChild(thumbImg);
        btn.addEventListener("click", () => renderSlide(idx));
        thumbsEl.appendChild(btn);
      });
    }

    renderSlide(0);
    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    closeBtn?.focus();
  };

  const closeLightbox = () => {
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
  };

  triggers.forEach((card) => {
    card.addEventListener("click", () => openLightbox(card));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(card);
      }
    });
  });

  prevBtn?.addEventListener("click", () => renderSlide(currentIndex - 1));
  nextBtn?.addEventListener("click", () => renderSlide(currentIndex + 1));
  closeBtn?.addEventListener("click", closeLightbox);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeLightbox();
  });

  document.addEventListener("keydown", (event) => {
    if (modal.hidden) return;
    if (event.key === "Escape") closeLightbox();
    if (currentImages.length > 1 && event.key === "ArrowLeft") renderSlide(currentIndex - 1);
    if (currentImages.length > 1 && event.key === "ArrowRight") renderSlide(currentIndex + 1);
  });
}

/* 3. 页脚年份自动同步 */
function initFooterYear() {
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}
