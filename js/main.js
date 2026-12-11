const themeToggle = document.querySelector('.theme-toggle');
const savedTheme = localStorage.getItem('theme');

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
