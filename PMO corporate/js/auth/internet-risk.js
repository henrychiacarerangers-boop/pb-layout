document.addEventListener('DOMContentLoaded', function () {
    // Form Controls
    const disagreeBtn = document.getElementById('disagreeBtn');
    const agreeBtn = document.getElementById('agreeBtn');
    const btnText = document.getElementById('btnText');
    const btnSpinner = document.getElementById('btnSpinner');

    const btnRequestPac = document.getElementById('btn-request-pac');
    const pacMessage = document.getElementById('pac-message');
    const pacInput = document.getElementById('pacInput');
    const pacError = document.getElementById('pac-error');
    const pacSuccess = document.getElementById('pac-success');
    const pacTimer = document.getElementById('pac-timer');
    const timerSeconds = document.getElementById('timer-seconds');
    const agreeCheckbox = document.getElementById('agreeCheckbox');

    const smsToast = document.getElementById('smsToast');

    // State
    let pacSent = false;
    let pacVerified = false;
    let countdownValue = 60;
    let timerInterval = null;
    const correctPAC = "12345678";

    // --- Scroll progress bar + latch “complete” at bottom (no footer UI) ---
    const scrollMerged = document.getElementById('scroll-container-merged');
    const progressFill = document.getElementById('legal-scroll-progress-fill');
    let legalReadComplete = false;

    function updateScrollProgress() {
        if (!scrollMerged || !progressFill || legalReadComplete) return;
        const maxScroll = scrollMerged.scrollHeight - scrollMerged.clientHeight;
        const pct = maxScroll <= 0 ? 100 : Math.min(100, (scrollMerged.scrollTop / maxScroll) * 100);
        progressFill.style.width = pct + '%';
    }

    function markReadIfAtBottom() {
        if (!scrollMerged) return;
        updateScrollProgress();
        if (legalReadComplete) return;
        const atBottom = scrollMerged.scrollHeight - scrollMerged.scrollTop <= scrollMerged.clientHeight + 12;
        if (atBottom) {
            legalReadComplete = true;
            if (progressFill) {
                progressFill.style.width = '100%';
                progressFill.classList.add('is-done');
            }
        }
    }

    scrollMerged?.addEventListener('scroll', markReadIfAtBottom);
    setTimeout(function () {
        if (scrollMerged && scrollMerged.scrollHeight <= scrollMerged.clientHeight) {
            updateScrollProgress();
            markReadIfAtBottom();
        }
    }, 400);

    // --- Request PAC logic ---
    btnRequestPac.addEventListener('click', function (e) {
        e.preventDefault();

        if (!agreeCheckbox.checked) return;

        // Show loading text state
        btnRequestPac.disabled = true;
        btnRequestPac.textContent = 'REQUESTING...';

        setTimeout(() => {
            pacSent = true;
            btnRequestPac.textContent = 'REQUEST PAC';

            // Enable PAC input field
            pacInput.removeAttribute('disabled');
            pacInput.value = '12345678'; // Pre-populate standard demo PAC code
            pacInput.classList.remove('is-valid', 'is-invalid');
            pacInput.focus();

            // Display Push Notification Toast with animation
            smsToast.classList.remove('d-none');
            // Force reflow
            smsToast.offsetHeight;
            smsToast.classList.add('show');

            // Clear existing timer if any
            if (timerInterval) clearInterval(timerInterval);

            // Countdown timer
            countdownValue = 60;
            pacTimer.style.display = 'block';
            timerSeconds.textContent = countdownValue;

            timerInterval = setInterval(() => {
                countdownValue--;
                timerSeconds.textContent = countdownValue;
                if (countdownValue <= 0) {
                    clearInterval(timerInterval);
                    timerInterval = null;
                    if (agreeCheckbox.checked) {
                        btnRequestPac.disabled = false;
                    }
                    pacTimer.style.display = 'none';
                    btnRequestPac.textContent = 'RESEND PAC';
                }
            }, 1000);

            // Auto-dismiss the toast after 8 seconds
            setTimeout(() => {
                smsToast.classList.remove('show');
                setTimeout(() => {
                    smsToast.classList.add('d-none');
                }, 500);
            }, 8000);

            // Update text inside pac-message box
            if (pacMessage) {
                pacMessage.innerHTML = 'PAC Sent to XXX12XXXXX3<br>Security Number: QD5788156';
            }

            // Trigger input event to run validation instantly
            pacInput.dispatchEvent(new Event('input'));

        }, 1000);
    });

    // --- PAC Input verification check ---
    pacInput.addEventListener('input', function () {
        const val = pacInput.value.trim();

        if (val.length === 8) {
            if (val === correctPAC) {
                // Success verification
                pacVerified = true;
                pacInput.classList.add('is-valid');
                pacInput.classList.remove('is-invalid');
                pacSuccess.style.display = 'block';
                pacError.style.display = 'none';

                // Enable Agree & Proceed button directly
                agreeBtn.removeAttribute('disabled');
            } else {
                // Failed verification
                pacVerified = false;
                pacInput.classList.add('is-invalid');
                pacInput.classList.remove('is-valid');
                pacError.style.display = 'block';
                pacSuccess.style.display = 'none';

                agreeBtn.setAttribute('disabled', 'true');
            }
        } else {
            // Reset validation styling when editing
            pacVerified = false;
            pacInput.classList.remove('is-valid', 'is-invalid');
            pacError.style.display = 'none';
            pacSuccess.style.display = 'none';

            agreeBtn.setAttribute('disabled', 'true');
        }
    });

    // --- Consent checkbox trigger ---
    agreeCheckbox.addEventListener('change', function () {
        if (agreeCheckbox.checked) {
            if (!timerInterval) {
                btnRequestPac.removeAttribute('disabled');
            }
        } else {
            btnRequestPac.setAttribute('disabled', 'true');
            pacInput.setAttribute('disabled', 'true');
            pacInput.value = '';
            pacInput.classList.remove('is-valid', 'is-invalid');
            pacSuccess.style.display = 'none';
            pacError.style.display = 'none';
            pacVerified = false;
            agreeBtn.setAttribute('disabled', 'true');

            if (timerInterval) {
                clearInterval(timerInterval);
                timerInterval = null;
            }
            pacTimer.style.display = 'none';
            btnRequestPac.textContent = 'REQUEST PAC';
            countdownValue = 60;
        }
    });

    // --- Disagree logic (logout redirect) ---
    disagreeBtn.addEventListener('click', function () {
        if (confirm('Are you sure you wish to disagree? By disagreeing, you will terminate your current session and be logged out of your PMO Corporate Portal.')) {
            window.location.href = 'index.html';
        }
    });

    // --- Agree and Proceed transition ---
    agreeBtn.addEventListener('click', function () {
        if (agreeBtn.hasAttribute('disabled')) return;

        // Set loading status
        agreeBtn.setAttribute('disabled', 'true');
        disagreeBtn.setAttribute('disabled', 'true');
        pacInput.setAttribute('disabled', 'true');
        agreeCheckbox.setAttribute('disabled', 'true');

        btnText.textContent = 'Authorizing Agreement... ';
        btnSpinner.classList.remove('d-none');

        setTimeout(() => {
            btnSpinner.classList.add('d-none');
            btnText.textContent = 'Authorised!';
            agreeBtn.style.backgroundColor = 'var(--success)';

            setTimeout(() => {
                window.location.href = 'unit-trust/dashboard.html';
            }, 500);
        }, 1500);
    });
});
