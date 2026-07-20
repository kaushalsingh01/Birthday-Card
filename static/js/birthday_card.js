(function () {
    // ================================================================
    //  🛠️ CUSTOMIZE THESE
    // ================================================================
    const data = document.getElementById("birthday-data");

    const FRIEND_NAME = data.dataset.name;

    const GIFT_LIST = [
        // "🍕 A pizza night, fully paid by me!",
        "🎧 A custom Spotify playlist just for you.",
        "☕ Your favorite coffee order, on me.",
        "🎮 A guilt-free 3-hour gaming session.",
        "📚 A book of your choice (I'll buy it).",
        "🧸 A virtual hug + a real care package.",
        "🎬 Movie night with snacks (my treat).",
        // "💆 A relaxing day off (I'll cover your chores)."
    ];

    // ================================================================
    //  🛠️ SET UP HOW YOU RECEIVE THE WISH (Optional)
    // ================================================================
    const WEB3FORMS_ACCESS_KEY = "2072a767-016a-4759-bafe-4a3216f921e9";
    const DISCORD_WEBHOOK_URL = ""; // Discord Webhook URL
    // ================================================================

    const canvas = document.getElementById('scratchCanvas');
    const ctx = canvas.getContext('2d');
    const wrapper = document.getElementById('scratchWrapper');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');

    const modal = document.getElementById('wishModal');
    const modalBox = document.getElementById('modalBox');
    const wishInput = document.getElementById('wishInput');
    const submitBtn = document.getElementById('submitWishBtn');
    const giftReveal = document.getElementById('giftReveal');
    const giftText = document.getElementById('giftText');
    const modalPrompt = document.getElementById('modalPrompt');
    const wishDisplay = document.getElementById('wishDisplay');
    const wishTextContent = document.getElementById('wishTextContent');
    const copyBtn = document.getElementById('copyWishBtn');

    // --- Scratch Card Logic (Unchanged, works perfectly) ---
    function resizeCanvas() {
        const rect = wrapper.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;
        drawScratchLayer();
        isRevealed = false;
        scratchedPercent = 0;
        updateProgress(0);
    }

    function drawScratchLayer() {
        const w = canvas.width,
            h = canvas.height;
        const gradient = ctx.createLinearGradient(0, 0, w, h);
        gradient.addColorStop(0, '#c0a86a');
        gradient.addColorStop(0.3, '#f8e7a2');
        gradient.addColorStop(0.6, '#b8943c');
        gradient.addColorStop(1, '#d4af37');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(255,255,255,0.15)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 20; i++) {
            ctx.beginPath();
            ctx.moveTo(Math.random() * w, Math.random() * h);
            ctx.lineTo(Math.random() * w, Math.random() * h);
            ctx.stroke();
        }
        ctx.fillStyle = 'rgba(60, 40, 20, 0.4)';
        ctx.font = `bold ${Math.min(w, h) * 0.1}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('✨ SCRATCH ME ✨', w / 2, h / 2);
    }

    let isDrawing = false;
    let isRevealed = false;
    let scratchedPercent = 0;
    const RADIUS = 28;

    function getPos(e) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        let clientX, clientY;
        if (e.touches) {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
            e.preventDefault();
        } else {
            clientX = e.clientX;
            clientY = e.clientY;
        }
        return {
            x: (clientX - rect.left) * scaleX,
            y: (clientY - rect.top) * scaleY
        };
    }

    function scratch(x, y) {
        if (isRevealed) return;
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(x, y, RADIUS, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        updateScratchPercentage();
    }

    function updateScratchPercentage() {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        let transparent = 0;
        const total = data.length / 4;
        for (let i = 3; i < data.length; i += 4) {
            if (data[i] < 128) transparent++;
        }
        const percent = Math.min(100, Math.floor((transparent / total) * 100));
        scratchedPercent = percent;
        updateProgress(percent);

        if (percent > 45 && !isRevealed) {
            isRevealed = true;
            ctx.globalCompositeOperation = 'destination-out';
            ctx.fillStyle = '#fff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.globalCompositeOperation = 'source-over';
            setTimeout(openModal, 400);
        }
    }

    function updateProgress(val) {
        progressFill.style.width = Math.min(100, val) + '%';
        progressText.textContent = Math.min(100, val) + '%';
    }

    canvas.addEventListener('mousedown', function (e) {
        e.preventDefault(); if (isRevealed) return;
        isDrawing = true; const pos = getPos(e); scratch(pos.x, pos.y);
    });
    window.addEventListener('mousemove', function (e) {
        if (!isDrawing || isRevealed) return; const pos = getPos(e);
        scratch(pos.x, pos.y);
    });
    window.addEventListener('mouseup', function (e) { isDrawing = false; });
    canvas.addEventListener('touchstart', function (e) {
        e.preventDefault(); if (isRevealed) return;
        isDrawing = true; const pos = getPos(e); scratch(pos.x, pos.y);
    }, { passive: false });
    window.addEventListener('touchmove', function (e) {
        if (!isDrawing || isRevealed) return; const pos = getPos(e);
        scratch(pos.x, pos.y);
    }, { passive: false });
    window.addEventListener('touchend', function (e) { isDrawing = false; }, { passive: false });

    // ================================================================
    // ✅ THE BULLETPROOF MOBILE FIX FOR THE WISH FORM
    // ================================================================

    // 1. Open modal (just shows it, DOES NOT try to focus)
    function openModal() {
        modalPrompt.innerHTML =
            `What's your biggest wish this year, <strong>${FRIEND_NAME}</strong>?<br /><small style="color:#999;">👇 Tap the box below to type</small>`;
        modal.classList.add('active');
        giftReveal.classList.remove('show');
        submitBtn.textContent = '✨ Grant My Wish ✨';
        wishInput.value = '';
        submitBtn.disabled = false;
        wishDisplay.style.display = 'none';
        copyBtn.style.display = 'none';

        // Log to console so you can debug if needed
        console.log("Modal opened. Tap the input box to type.");
    }

    // 2. Focus the input ONLY when the user physically taps the modal box or input wrapper.
    // This ensures a DIRECT user gesture triggers the keyboard.
    function focusWishInput(e) {
        // If they clicked a button, do NOT steal focus.
        if (e.target.closest('button')) {
            return;
        }
        // Otherwise, focus the input!
        console.log("✅ User tapped modal, focusing input...");
        wishInput.focus();
    }

    // Attach the focus trigger to the modal box and the input wrapper.
    // Using 'click' works for both mouse and touch on modern mobile browsers.
    modalBox.addEventListener('click', focusWishInput);

    // Also explicitly let the input handle its own click natively,
    // but our listener ensures the whole box is a target.

    // 3. Close modal when tapping background (only after gift is shown)
    modal.addEventListener('click', function (e) {
        if (e.target === modal && giftReveal.classList.contains('show')) {
            closeModal();
        }
    });

    function closeModal() {
        modal.classList.remove('active');
    }

    // --- Send Wish (Email/Discord) ---
    function sendWishToYou(wish) {
        if (WEB3FORMS_ACCESS_KEY && WEB3FORMS_ACCESS_KEY.length > 5) {
            fetch("https://api.web3forms.com/submit", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    access_key: WEB3FORMS_ACCESS_KEY,
                    name: FRIEND_NAME,
                    message: `🎂 Birthday Wish from ${FRIEND_NAME}: "${wish}"`,
                    subject: `🎉 ${FRIEND_NAME} made a wish!`
                })
            }).then(res => res.json()).then(data => console.log("Web3Forms Success:", data))
                .catch(err => console.warn("Web3Forms Error:", err));
        }
        if (DISCORD_WEBHOOK_URL && DISCORD_WEBHOOK_URL.startsWith("https://")) {
            fetch(DISCORD_WEBHOOK_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    content: `🎂 **${FRIEND_NAME}** just made a wish!`,
                    embeds: [{ title: "✨ The Wish", description: `"${wish}"`, color: 0xd4af37 }]
                })
            }).then(() => console.log("Discord Success")).catch(err => console.warn("Discord Error:", err));
        }
        if (!WEB3FORMS_ACCESS_KEY && !DISCORD_WEBHOOK_URL) {
            copyBtn.style.display = 'block';
        }
    }

    // --- Submit Wish ---
    submitBtn.addEventListener('click', function (e) {
        e.preventDefault();
        if (submitBtn.disabled) return;
        const wish = wishInput.value.trim();
        if (wish === '') {
            wishInput.style.borderColor = '#ff6b6b';
            wishInput.placeholder = 'Please type a wish! 🙏';
            // Focus immediately so they can type
            wishInput.focus();
            setTimeout(() => {
                wishInput.style.borderColor = 'transparent';
                wishInput.placeholder = 'e.g. Travel the world 🌍';
            }, 2000);
            return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = '🪄 Sending...';
        sendWishToYou(wish);

        wishTextContent.textContent = `"${wish}"`;
        wishDisplay.style.display = 'block';

        const randomGift = GIFT_LIST[Math.floor(Math.random() * GIFT_LIST.length)];
        giftText.textContent = randomGift;

        setTimeout(() => {
            giftReveal.classList.add('show');
            submitBtn.textContent = '🎉 Wish Granted! 🎉';
            confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
            confetti({ particleCount: 100, spread: 100, origin: { y: 0.5, x: 0.2 } });
            confetti({ particleCount: 100, spread: 100, origin: { y: 0.5, x: 0.8 } });
            if (WEB3FORMS_ACCESS_KEY || DISCORD_WEBHOOK_URL) {
                copyBtn.style.display = 'none';
            } else {
                copyBtn.style.display = 'block';
            }
        }, 600);
    });

    // --- Copy Fallback ---
    copyBtn.addEventListener('click', function () {
        const wish = wishTextContent.textContent.replace(/"/g, '');
        if (navigator.clipboard) {
            navigator.clipboard.writeText(`Wish from ${FRIEND_NAME}: ${wish}`).then(() => {
                copyBtn.textContent = '✅ Copied!';
                setTimeout(() => { copyBtn.textContent = '📋 Copy Wish'; }, 3000);
            });
        } else {
            alert('Select the wish text above and copy it manually!');
        }
    });

    // --- Init Canvas ---
    function init() {
        resizeCanvas();
        if (canvas.width > 0) drawScratchLayer();
    }
    let resizeTimeout;
    window.addEventListener('resize', function () {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(init, 200);
    });
    init();
    if (canvas.width === 0) setTimeout(init, 100);

    console.log(`🎂 Birthday Scratch Card ready for ${FRIEND_NAME}!`);
})();