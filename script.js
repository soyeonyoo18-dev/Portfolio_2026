/* PAGE CHANGE */

const pages = document.querySelectorAll(".page");

function showPage() {
  const hash = window.location.hash || "#home";
  const target = document.querySelector(hash);

  const youtubeIframes = document.querySelectorAll(
  'iframe[src*="youtube.com/embed"]'
);

youtubeIframes.forEach((iframe) => {
  const isInsideTarget = target && target.contains(iframe);

  if (!isInsideTarget) {
    pauseYoutubeIframe(iframe);
  }
});

  pages.forEach((page) => {
    page.classList.remove("active");
  });

  if (target && target.classList.contains("page")) {
    target.classList.add("active");

    document.body.classList.toggle(
      "is-long-footer-page",
      target.classList.contains("detail-page") ||
      target.classList.contains("information-page")
    );

    window.scrollTo({
      top: 0,
      behavior: "instant"
    });
  } else {
    const home = document.querySelector("#home");
    home.classList.add("active");
    document.body.classList.remove("is-long-footer-page");
  }
}



window.addEventListener("hashchange", showPage);
showPage();


/* TEXT REVEAL */
/* 기존 <br> 줄바꿈은 유지하고, 좁아질 때는 단어 단위로 줄바꿈 */

const revealTexts = document.querySelectorAll(".js-reveal-text");

revealTexts.forEach((text) => {
  const originalHTML = text.innerHTML.trim();

  const lines = originalHTML.split(/<br\s*\/?>/i);

  let delayIndex = 0;

  const wrappedLines = lines.map((line) => {
    const words = line.trim().split(/\s+/);

    return words
      .map((word) => {
        const chars = [...word]
          .map((char) => {
            const span = `<span class="char" style="transition-delay:${delayIndex * 0.018}s">${char}</span>`;
            delayIndex++;
            return span;
          })
          .join("");

        return `<span class="word">${chars}</span>`;
      })
      .join(" ");
  });

  text.innerHTML = wrappedLines.join("<br>");
});

const textObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  },
  {
    threshold: 0.35
  }
);

revealTexts.forEach((text) => {
  textObserver.observe(text);
});


/* CURSOR WORD */
/* 프로젝트 썸네일 hover 단어 + casefilm click to play 문구를 하나의 커서 텍스트로 관리 */

const cursorWord = document.createElement("span");
cursorWord.className = "cursor-word";
document.body.appendChild(cursorWord);

function showCursorWord(text) {
  cursorWord.textContent = text;
  cursorWord.style.opacity = "1";
}

function moveCursorWord(event) {
  cursorWord.style.left = `${event.clientX}px`;
  cursorWord.style.top = `${event.clientY}px`;
}

function hideCursorWord() {
  cursorWord.style.opacity = "0";
}

const hoverWords = [
  "View",
];

function getRandomHoverWord() {
  return hoverWords[Math.floor(Math.random() * hoverWords.length)];
}


/* PROJECT HOVER WORD */
/* casefilm-video-box는 여기서 제외. 그래야 Click to play랑 안 겹침 */

const hoverTargets = document.querySelectorAll(
  ".project-card, .project-list-card"
);

hoverTargets.forEach((target) => {
  target.addEventListener("mouseenter", () => {
    showCursorWord(getRandomHoverWord());
  });

  target.addEventListener("mousemove", (event) => {
    moveCursorWord(event);
  });

  target.addEventListener("mouseleave", () => {
    hideCursorWord();
  });
});



const infoLinks = document.querySelectorAll(".info-link");

infoLinks.forEach((link) => {
  link.addEventListener("mouseenter", () => {
    showCursorWord("Go");
  });

  link.addEventListener("mousemove", (event) => {
    moveCursorWord(event);
  });

  link.addEventListener("mouseleave", () => {
    hideCursorWord();
  });
});

/* LAZY VIDEO PLAY */
/* 화면에 가까워진 영상만 재생하고, 벗어나면 정지 */

const lazyVideos = document.querySelectorAll(
  "video[autoplay][muted][loop]"
);

const videoObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      const video = entry.target;

      if (entry.isIntersecting) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
  },
  {
    root: null,
    rootMargin: "200px",
    threshold: 0.15
  }
);

lazyVideos.forEach((video) => {
  video.pause();
  videoObserver.observe(video);
});


/* TRUE LAZY VIDEO LOAD */
/* video src를 처음부터 불러오지 않고, 화면 근처에 올 때만 연결 */

const lazyLoadVideos = document.querySelectorAll("video[data-src]");

const lazyVideoObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      const video = entry.target;

      if (entry.isIntersecting) {
        if (!video.src) {
          video.src = video.dataset.src;
          video.load();
        }

        if (video.hasAttribute("autoplay")) {
          video.play().catch(() => {});
        }
      } else {
        video.pause();
      }
    });
  },
  {
    root: null,
    rootMargin: "300px",
    threshold: 0.1
  }
);

lazyLoadVideos.forEach((video) => {
  lazyVideoObserver.observe(video);
});


/* YOUTUBE POSTER CLICK LOAD */

const youtubePosterBoxes = document.querySelectorAll(".youtube-poster-box");

youtubePosterBoxes.forEach((box) => {
  box.addEventListener("click", () => {
    const youtubeId = box.dataset.youtubeId;

    box.innerHTML = `
      <iframe
        src="https://www.youtube.com/embed/${youtubeId}?autoplay=1&controls=0&rel=0&enablejsapi=1"
        title="YouTube video player"
        frameborder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerpolicy="strict-origin-when-cross-origin"
        allowfullscreen
      ></iframe>
    `;
  });
});

/* PAUSE YOUTUBE WHEN OUT OF VIEW */

function pauseYoutubeIframe(iframe) {
  iframe.contentWindow.postMessage(
    JSON.stringify({
      event: "command",
      func: "pauseVideo",
      args: []
    }),
    "*"
  );
}

const youtubeObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      const iframe = entry.target;

      if (!entry.isIntersecting) {
        pauseYoutubeIframe(iframe);
      }
    });
  },
  {
    threshold: 0.2
  }
);

function observeYoutubeIframes() {
  const youtubeIframes = document.querySelectorAll(
    'iframe[src*="youtube.com/embed"]'
  );

  youtubeIframes.forEach((iframe) => {
    youtubeObserver.observe(iframe);
  });
}

observeYoutubeIframes();

document.addEventListener("click", () => {
  setTimeout(observeYoutubeIframes, 100);
});