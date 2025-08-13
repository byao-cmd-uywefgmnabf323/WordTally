document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const textInput = document.getElementById('text-input');
    const wordCountEl = document.getElementById('word-count');
    const charCountEl = document.getElementById('char-count');
    const charNoSpacesEl = document.getElementById('char-no-spaces');
    const readingTimeEl = document.getElementById('reading-time');
    const speakingTimeEl = document.getElementById('speaking-time');
    const copyBtn = document.getElementById('copy-btn');
    const clearBtn = document.getElementById('clear-btn');
    const themeToggle = document.getElementById('theme-toggle');
    const themeIcon = themeToggle.querySelector('.theme-icon');
    const toast = document.getElementById('toast');
    const html = document.documentElement;
    
    // Constants
    const WORDS_PER_MINUTE = 200; // Average reading speed
    const WORDS_PER_MINUTE_SPEAKING = 130; // Average speaking speed
    const TOAST_DURATION = 3000; // 3 seconds
    
    // Initialize theme from localStorage or system preference
    function initTheme() {
        const savedTheme = localStorage.getItem('theme');
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
            html.setAttribute('data-theme', 'dark');
            themeIcon.textContent = '🌙';
        } else {
            html.setAttribute('data-theme', 'light');
            themeIcon.textContent = '☀️';
        }
    }
    
    // Toggle between light and dark theme
    function toggleTheme() {
        const currentTheme = html.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        html.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        themeIcon.textContent = newTheme === 'dark' ? '🌙' : '☀️';
    }
    
    // Calculate reading time in minutes
    function calculateReadingTime(wordCount) {
        return Math.ceil(wordCount / WORDS_PER_MINUTE) || 0;
    }
    
    // Calculate speaking time in minutes
    function calculateSpeakingTime(wordCount) {
        return Math.ceil(wordCount / WORDS_PER_MINUTE_SPEAKING) || 0;
    }
    
    // Count words in text
    function countWords(text) {
        if (!text.trim()) return 0;
        return text.trim().split(/\s+/).length;
    }
    
    // Count characters (with and without spaces)
    function countCharacters(text) {
        return {
            withSpaces: text.length,
            withoutSpaces: text.replace(/\s+/g, '').length
        };
    }
    
    // Update all statistics
    function updateStats() {
        const text = textInput.value;
        const wordCount = countWords(text);
        const { withSpaces, withoutSpaces } = countCharacters(text);
        const readingTime = calculateReadingTime(wordCount);
        const speakingTime = calculateSpeakingTime(wordCount);
        
        // Update DOM
        wordCountEl.textContent = wordCount.toLocaleString();
        charCountEl.textContent = withSpaces.toLocaleString();
        charNoSpacesEl.textContent = withoutSpaces.toLocaleString();
        readingTimeEl.textContent = readingTime || '0';
        speakingTimeEl.textContent = speakingTime || '0';
    }
    
    // Copy text to clipboard
    async function copyToClipboard() {
        if (!textInput.value) {
            showToast('No text to copy!');
            return;
        }
        
        try {
            await navigator.clipboard.writeText(textInput.value);
            showToast('Text copied to clipboard!');
        } catch (err) {
            console.error('Failed to copy text: ', err);
            showToast('Failed to copy text');
        }
    }
    
    // Clear text input
    function clearText() {
        textInput.value = '';
        updateStats();
        textInput.focus();
        showToast('Text cleared');
    }
    
    // Show toast notification
    function showToast(message) {
        toast.textContent = message;
        toast.classList.add('show');
        
        // Hide after delay
        setTimeout(() => {
            toast.classList.remove('show');
        }, TOAST_DURATION);
    }
    
    // Auto-resize textarea to fit content
    function autoResize() {
        textInput.style.height = 'auto';
        textInput.style.height = textInput.scrollHeight + 'px';
    }
    
    // --- Paste Cleaner ---
    textInput.addEventListener('paste', (e) => {
        e.preventDefault();
        let paste = (e.clipboardData || window.clipboardData).getData('text');
        // Strip URLs, extra spaces, and all formatting
        // Remove URLs (keep only the text, not hyperlinks)
        paste = paste.replace(/https?:\/\/[\w\-._~:/?#\[\]@!$&'()*+,;=%]+/gi, '');
        // Remove extra spaces and newlines
        paste = paste.replace(/[\u200B-\u200D\uFEFF]/g, ''); // Remove zero-width chars
        paste = paste.replace(/\s+/g, ' ').replace(/\n+/g, '\n').trim();
        // Insert cleaned text at cursor position
        const start = textInput.selectionStart;
        const end = textInput.selectionEnd;
        const text = textInput.value;
        textInput.value = text.slice(0, start) + paste + text.slice(end);
        // Move cursor to end of pasted text
        textInput.selectionStart = textInput.selectionEnd = start + paste.length;
        updateStats();
        autoResize();
        showToast('Text cleaned');
    });

    // --- Export Functionality ---
    function getTimestamp() {
        const now = new Date();
        const pad = n => n.toString().padStart(2, '0');
        return `${now.getFullYear()}${pad(now.getMonth()+1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
    }

    function exportText(ext) {
        const content = textInput.value;
        if (!content) {
            showToast('Nothing to export!');
            return;
        }
        const blob = new Blob([content], { type: 'text/plain' });
        const filename = `wordtally-${getTimestamp()}.${ext}`;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(a.href);
        }, 100);
    }

    const exportTxtBtn = document.getElementById('export-txt-btn');
    const exportMdBtn = document.getElementById('export-md-btn');
    if (exportTxtBtn) exportTxtBtn.addEventListener('click', () => exportText('txt'));
    if (exportMdBtn) exportMdBtn.addEventListener('click', () => exportText('md'));

    // --- Existing Listeners ---
    textInput.addEventListener('input', () => {
        updateStats();
        autoResize();
    });
    
    copyBtn.addEventListener('click', copyToClipboard);
    clearBtn.addEventListener('click', clearText);
    themeToggle.addEventListener('click', toggleTheme);
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Ctrl+Enter to copy
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            copyToClipboard();
        }
        
        // Ctrl+R to clear
        if ((e.ctrlKey || e.metaKey) && e.key === 'r') {
            e.preventDefault();
            clearText();
        }
    });
    
    // Initialize
    initTheme();
    updateStats();
    
    // Show welcome message
    setTimeout(() => {
        showToast('Welcome to WordTally! Start typing or paste your text.');
    }, 500);
});
