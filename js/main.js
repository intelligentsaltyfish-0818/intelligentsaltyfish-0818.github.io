/**
 * 智慧小咸鱼 · 个人主页交互脚本（单屏分栏版）
 * 模块清单：
 *   1. initShowcaseTabs()    — 右侧「项目 / 笔记 / 作品集」切换与 URL Hash 定位
 *   2. initArtbookCarousel() — 作品集水平画册轮播（中间放大、两侧缩小、点击翻页、触控滑动）
 *   3. initGalleryLightbox() — 作品集大图灯箱（支持组图左右翻页、键盘与触控滑动）
 *   4. initFooterYear()      — 页脚年份自动同步
 */

document.addEventListener("DOMContentLoaded", () => {
  initShowcaseTabs();
  const lightbox = initGalleryLightbox();
  initArtbookCarousel(lightbox);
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

/* 2. 作品集水平画册轮播（中间大、两侧小，支持点击侧页/按钮/左右滑动/键盘） */
function initArtbookCarousel(lightbox) {
  const stage = document.getElementById("artbookStage");
  const slides = Array.from(document.querySelectorAll(".art-slide"));
  const prevBtn = document.getElementById("artbookPrev");
  const nextBtn = document.getElementById("artbookNext");
  const counterEl = document.getElementById("artbookCounter");
  const dotsEl = document.getElementById("artbookDots");
  const galleryPanel = document.getElementById("panel-gallery");

  if (!stage || !slides.length) return;

  const total = slides.length;
  let activeIndex = 0;

  // 生成页码条
  const dots = [];
  if (dotsEl) {
    dotsEl.innerHTML = "";
    slides.forEach((slide, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "artbook-dot";
      dot.setAttribute("aria-label", `切换到第 ${idx + 1} 组：${slide.dataset.title || ""}`);
      dot.addEventListener("click", () => goTo(idx));
      dotsEl.appendChild(dot);
      dots.push(dot);
    });
  }

  const formatNum = (n) => String(n).padStart(2, "0");

  const updatePositions = () => {
    const prevIdx = (activeIndex - 1 + total) % total;
    const nextIdx = (activeIndex + 1) % total;

    slides.forEach((slide, idx) => {
      let pos = "hidden";
      if (idx === activeIndex) {
        pos = "center";
      } else if (total > 1 && idx === prevIdx) {
        pos = "prev";
      } else if (total > 2 && idx === nextIdx) {
        pos = "next";
      }
      slide.dataset.pos = pos;
      slide.setAttribute("aria-hidden", String(pos === "hidden"));
    });

    if (counterEl) {
      counterEl.textContent = `${formatNum(activeIndex + 1)} / ${formatNum(total)}`;
    }

    dots.forEach((dot, idx) => {
      dot.classList.toggle("is-active", idx === activeIndex);
    });
  };

  const goTo = (index) => {
    activeIndex = (index + total) % total;
    updatePositions();
  };

  // 点击画页：中间页打开大图灯箱，左右侧页平滑翻到中间
  slides.forEach((slide, idx) => {
    const handleActivate = () => {
      if (idx === activeIndex) {
        lightbox?.open(slide);
      } else {
        goTo(idx);
      }
    };

    slide.addEventListener("click", handleActivate);
    slide.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        handleActivate();
      }
    });
  });

  prevBtn?.addEventListener("click", () => goTo(activeIndex - 1));
  nextBtn?.addEventListener("click", () => goTo(activeIndex + 1));

  // 移动端水平触控滑动翻页
  let touchStartX = 0;
  let touchStartY = 0;
  stage.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  stage.addEventListener(
    "touchend",
    (e) => {
      if (!e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        goTo(dx < 0 ? activeIndex + 1 : activeIndex - 1);
      }
    },
    { passive: true }
  );

  // 键盘左右键翻页（仅当作品集面板激活且灯箱未打开时）
  document.addEventListener("keydown", (event) => {
    if (!galleryPanel || galleryPanel.hidden || lightbox?.isOpen()) return;
    if (event.key === "ArrowLeft") goTo(activeIndex - 1);
    if (event.key === "ArrowRight") goTo(activeIndex + 1);
  });

  updatePositions();
}

/* 3. 作品集大图灯箱（单图 / 多图系列翻页 + 移动端滑动） */
function initGalleryLightbox() {
  const modal = document.getElementById("lightboxModal");
  const closeBtn = document.getElementById("lightboxClose");
  const codeEl = document.getElementById("lightboxCode");
  const titleEl = document.getElementById("lightboxTitle");
  const counterEl = document.getElementById("lightboxCounter");
  const imgEl = document.getElementById("lightboxImg");
  const stageEl = modal?.querySelector(".lightbox-stage");
  const prevBtn = document.getElementById("lightboxPrev");
  const nextBtn = document.getElementById("lightboxNext");
  const thumbsEl = document.getElementById("lightboxThumbs");

  if (!modal) return null;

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

  const open = (card) => {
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

  const close = () => {
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
  };

  const isOpen = () => !modal.hidden;

  prevBtn?.addEventListener("click", () => renderSlide(currentIndex - 1));
  nextBtn?.addEventListener("click", () => renderSlide(currentIndex + 1));
  closeBtn?.addEventListener("click", close);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) close();
  });

  // 灯箱内同样支持移动端左右滑动切换组图
  let touchStartX = 0;
  stageEl?.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length === 1) touchStartX = e.touches[0].clientX;
    },
    { passive: true }
  );
  stageEl?.addEventListener(
    "touchend",
    (e) => {
      if (currentImages.length <= 1 || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) {
        renderSlide(dx < 0 ? currentIndex + 1 : currentIndex - 1);
      }
    },
    { passive: true }
  );

  document.addEventListener("keydown", (event) => {
    if (modal.hidden) return;
    if (event.key === "Escape") close();
    if (currentImages.length > 1 && event.key === "ArrowLeft") renderSlide(currentIndex - 1);
    if (currentImages.length > 1 && event.key === "ArrowRight") renderSlide(currentIndex + 1);
  });

  return { open, close, isOpen };
}

/* 4. 页脚年份自动同步 */
function initFooterYear() {
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}
