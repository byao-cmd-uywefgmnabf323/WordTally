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

    // --- Simulation Mode ---
    const simulationBtn = document.getElementById('simulation-btn');
    const splitView = document.getElementById('split-view');
    const teleprompterPanel = document.getElementById('teleprompter-panel');
    const teleprompterView = document.getElementById('teleprompter-view');
    const teleprompterPlay = document.getElementById('teleprompter-play');
    const teleprompterPause = document.getElementById('teleprompter-pause');
    let teleprompterTimer = null;
    let teleprompterPaused = true;
    let teleprompterScrollTop = 0;
    let teleprompterMode = 'reading';

    function updateTeleprompterContent() {
        teleprompterView.innerText = textInput.value;
        teleprompterView.scrollTop = 0;
        teleprompterScrollTop = 0;
    }

    function getTeleprompterDuration() {
        const words = countWords(textInput.value);
        return teleprompterMode === 'speaking'
            ? (words / WORDS_PER_MINUTE_SPEAKING) * 60
            : (words / WORDS_PER_MINUTE) * 60;
    }

    function startTeleprompter() {
        if (!textInput.value.trim()) return;
        teleprompterPaused = false;
        teleprompterPlay.disabled = true;
        teleprompterPause.disabled = false;
        const duration = getTeleprompterDuration();
        const view = teleprompterView;
        const maxScroll = view.scrollHeight - view.clientHeight;
        if (maxScroll <= 0) return;
        const startTime = Date.now() - (teleprompterScrollTop / maxScroll) * duration * 1000;
        function scrollStep() {
            if (teleprompterPaused) return;
            const elapsed = (Date.now() - startTime) / 1000;
            const progress = Math.min(elapsed / duration, 1);
            teleprompterScrollTop = progress * maxScroll;
            view.scrollTop = teleprompterScrollTop;
            if (progress < 1) {
                teleprompterTimer = requestAnimationFrame(scrollStep);
            } else {
                teleprompterPlay.disabled = false;
                teleprompterPause.disabled = true;
                teleprompterPaused = true;
            }
        }
        scrollStep();
    }
    function pauseTeleprompter() {
        teleprompterPaused = true;
        teleprompterPlay.disabled = false;
        teleprompterPause.disabled = true;
        if (teleprompterTimer) cancelAnimationFrame(teleprompterTimer);
    }
    if (simulationBtn) {
        simulationBtn.addEventListener('click', () => {
            teleprompterPanel.style.display = teleprompterPanel.style.display === 'none' ? 'flex' : 'none';
            simulationBtn.classList.toggle('active');
            if (teleprompterPanel.style.display !== 'none') {
                updateTeleprompterContent();
                pauseTeleprompter();
            }
        });
    }
    if (teleprompterPlay) teleprompterPlay.addEventListener('click', startTeleprompter);
    if (teleprompterPause) teleprompterPause.addEventListener('click', pauseTeleprompter);
    if (teleprompterView) teleprompterView.addEventListener('keydown', (e) => {
        if (e.key === ' ' || e.key === 'Spacebar') {
            e.preventDefault();
            teleprompterPaused ? startTeleprompter() : pauseTeleprompter();
        }
    });
    // Reading/Speaking toggle
    document.querySelectorAll('input[name="sim-mode"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            teleprompterMode = e.target.value;
            updateTeleprompterContent();
            pauseTeleprompter();
        });
    });

    // Update teleprompter on text change
    if (textInput) textInput.addEventListener('input', updateTeleprompterContent);

    // --- Highlight Mode ---
    const highlightToggle = document.getElementById('highlight-toggle');
    const highlightOverlay = document.getElementById('highlight-overlay');
    const overlayContainer = document.querySelector('.highlight-overlay-container');
    // Basic 3000-word list (sample, should be replaced with a real list for production)
    const basicWords = new Set(["the","be","to","of","and","a","in","that","have","i","it","for","not","on","with","he","as","you","do","at","this","but","his","by","from","they","we","say","her","she","or","an","will","my","one","all","would","there","their","what","so","up","out","if","about","who","get","which","go","me"]); // ...
    function getWordFrequency(text) {
        const freq = {};
        text.toLowerCase().replace(/[^\w\s']/g, '').split(/\s+/).forEach(word => {
            if (!word) return;
            freq[word] = (freq[word] || 0) + 1;
        });
        return freq;
    }
    function getKeywords(text) {
        // Simple noun/verb guess: words not in basic list, >2 chars
        const freq = getWordFrequency(text);
        const entries = Object.entries(freq).filter(([w]) => w.length > 2);
        entries.sort((a, b) => b[1] - a[1]);
        return entries.slice(0, 5).map(([w]) => w);
    }
    function highlightText(text) {
        if (!highlightToggle || !highlightToggle.checked) return '';
        const freq = getWordFrequency(text);
        const keywords = new Set(getKeywords(text));
        const words = text.split(/(\s+)/);
        return words.map(word => {
            const clean = word.replace(/[^\w']/g, '').toLowerCase();
            let classes = [];
            let tooltip = '';
            if (freq[clean] > 3) classes.push('overused');
            if (!basicWords.has(clean) && clean.length > 2) classes.push('complex');
            if (keywords.has(clean) && clean.length > 2) {
                classes.push('keyword');
                tooltip = `data-tooltip="${freq[clean]}×"`;
            }
            if (classes.length) {
                return `<span class="${classes.join(' ')}" ${tooltip}>${word}</span>`;
            } else {
                return word;
            }
        }).join('');
    }
    function updateHighlightOverlay() {
        if (!highlightOverlay || !highlightToggle) return;
        if (!highlightToggle.checked) {
            highlightOverlay.innerHTML = '';
            highlightOverlay.style.display = 'none';
            return;
        }
        highlightOverlay.innerHTML = highlightText(textInput.value);
        highlightOverlay.style.display = 'block';
    }
    if (highlightToggle) highlightToggle.addEventListener('change', updateHighlightOverlay);
    if (textInput) textInput.addEventListener('input', updateHighlightOverlay);
    // Overlay follows scroll
    if (textInput && highlightOverlay) {
        textInput.addEventListener('scroll', () => {
            highlightOverlay.scrollTop = textInput.scrollTop;
        });
    }
    // Overlay resizes
    if (textInput && highlightOverlay) {
        textInput.addEventListener('input', () => {
            highlightOverlay.style.height = textInput.scrollHeight + 'px';
        });
    }
    // Keyboard accessibility for toggles
    if (highlightToggle) {
        highlightToggle.addEventListener('keydown', (e) => {
            if (e.key === ' ' || e.key === 'Enter') highlightToggle.click();
        });
    }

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
        // Alt+S to toggle Simulation Mode
        if ((e.altKey || e.metaKey) && e.key.toLowerCase() === 's') {
            if (simulationBtn) simulationBtn.click();
        }
        // Alt+H to toggle Highlight Mode
        if ((e.altKey || e.metaKey) && e.key.toLowerCase() === 'h') {
            if (highlightToggle) highlightToggle.click();
        }
    });
    
    // Initialize
    initTheme();
    updateStats();
    updateHighlightOverlay();
    updateTeleprompterContent();
    pauseTeleprompter();
    
    // Show welcome message
    setTimeout(() => {
        showToast('Welcome to WordTally! Start typing or paste your text.');
    }, 500);
});
