const themeToggle = document.querySelector('.theme-toggle');
const savedTheme = localStorage.getItem('theme');
const audioPlayer = document.querySelector('.song-player__audio');
const lyrics = document.querySelector('.song');

function setTheme(isDark) {
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.setAttribute('aria-label', `Turn dark mode ${isDark ? 'off' : 'on'}`);
    themeToggle.querySelector('.theme-toggle__icon').textContent = isDark ? '☀' : '☾';
    themeToggle.querySelector('.theme-toggle__label').textContent = isDark ? 'Light mode' : 'Dark mode';
}

setTheme(savedTheme === 'dark');
themeToggle.addEventListener('click', () => {
    const isDark = document.documentElement.dataset.theme !== 'dark';
    setTheme(isDark);
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
});

const lyricLineStartTimes = [
    26.40, 31.82, 35.89, 43.65, 48.72, 52.72, 57.93, 63.29,
    69.37, 74.65, 78.94, 84.41, 89.76, 93.41,
    112.27, 116.98, 120.54, 125.29,
    131.02, 135.05, 140.07,
    146.51, 151.55, 155.56, 159.94,
    164.49, 167.24, 172.39, 177.42,
    198.84, 202.68, 207.46, 212.06, 216.97
];

if (audioPlayer && lyrics) {
    const sourceLines = lyrics.textContent.trim().split('\n');
    const lyricNodes = [];
    const lyricContent = document.createDocumentFragment();
    let timestampIndex = 0;
    let followLyrics = true;

    sourceLines.forEach((line) => {
        if (!line.trim()) {
            const spacer = document.createElement('span');
            spacer.className = 'song__spacer';
            spacer.setAttribute('aria-hidden', 'true');
            spacer.textContent = '\u00a0';
            lyricContent.appendChild(spacer);
            return;
        }

        const lyricLine = document.createElement('span');
        lyricLine.className = 'song-line';
        lyricLine.dataset.start = lyricLineStartTimes[timestampIndex];
        lyricLine.textContent = line.trim();
        lyricContent.appendChild(lyricLine);
        lyricNodes.push(lyricLine);
        timestampIndex += 1;
    });

    function updateCurrentLyric() {
        const currentTime = audioPlayer.currentTime;
        let activeIndex = -1;

        for (let index = 0; index < lyricNodes.length; index += 1) {
            if (currentTime >= Number(lyricNodes[index].dataset.start)) {
                activeIndex = index;
            } else {
                break;
            }
        }

        lyricNodes.forEach((line, index) => {
            const isActive = index === activeIndex;
            line.classList.toggle('is-active', isActive);
            if (isActive) {
                line.setAttribute('aria-current', 'true');
            } else {
                line.removeAttribute('aria-current');
            }
        });

        if (followLyrics && activeIndex >= 0) {
            const activeLine = lyricNodes[activeIndex];
            const bounds = activeLine.getBoundingClientRect();
            if (bounds.top < 0 || bounds.bottom > window.innerHeight) {
                activeLine.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    }

    function pauseLyricFollowing() {
        followLyrics = false;
    }

    lyrics.replaceChildren(lyricContent);
    audioPlayer.addEventListener('timeupdate', updateCurrentLyric);
    audioPlayer.addEventListener('seeked', updateCurrentLyric);
    audioPlayer.addEventListener('play', updateCurrentLyric);
    window.addEventListener('wheel', pauseLyricFollowing, { passive: true });
    window.addEventListener('touchstart', pauseLyricFollowing, { passive: true });
    window.addEventListener('keydown', (event) => {
        if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.key)) {
            pauseLyricFollowing();
        }
    });
}
