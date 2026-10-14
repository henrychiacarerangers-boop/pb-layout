document.addEventListener('DOMContentLoaded', function () {
    // Stepper elements
    const step1Card = document.getElementById('step-1-card');
    const step2Card = document.getElementById('step-2-card');
    const step3Card = document.getElementById('step-3-card');

    const indStep1 = document.getElementById('indicator-step-1');
    const indStep2 = document.getElementById('indicator-step-2');
    const indStep3 = document.getElementById('indicator-step-3');

    const line1 = document.getElementById('line-1');
    const line2 = document.getElementById('line-2');

    // Choice Cards
    const optPasswordOnly = document.getElementById('opt-password-only');
    const optBoth = document.getElementById('opt-both');

    const fieldsPasswordOnly = document.getElementById('fields-password-only');
    const fieldsBoth = document.getElementById('fields-both');

    // Stepper Label Variables
    const step1Label = document.getElementById('step1-label');
    const step2Label = document.getElementById('step2-label');
    const step3Subtitle = document.getElementById('step3-subtitle');

    // Step 1 Controls
    const step1Form = document.getElementById('step1Form');
    const refreshCaptchaBtn = document.getElementById('refresh-captcha');
    const captchaBox = document.getElementById('captcha-box');
    const captchaInput = document.getElementById('captchaInput');
    const pmoUserId = document.getElementById('pmoUserId');

    // Step 2 Controls (New Password & PAC Verification)
    const step2Form = document.getElementById('step2Form');
    const newPassword = document.getElementById('newPassword');
    const confirmPassword = document.getElementById('confirmPassword');
    const toggleNewPassword = document.getElementById('toggleNewPassword');
    const toggleConfirmPassword = document.getElementById('toggleConfirmPassword');
    const eyeIconNew = document.getElementById('eyeIconNew');
    const eyeIconConfirm = document.getElementById('eyeIconConfirm');
    const btnNext2 = document.getElementById('btn-next-2');
    const usernameUpdateContainer = document.getElementById('username-update-container');
    const newUsername = document.getElementById('newUsername');
    const step2Title = document.getElementById('step2-title');
    const step2Subtitle = document.getElementById('step2-subtitle');

    // Step 2 PAC Controls
    const pacInput = document.getElementById('pacInput');
    const btnRequestPac = document.getElementById('btn-request-pac');
    const pacMessage = document.getElementById('pac-message');
    const smsToast = document.getElementById('smsToast');
    const pacError = document.getElementById('pac-error');
    const pacSuccess = document.getElementById('pac-success');
    const pacTimer = document.getElementById('pac-timer');
    const timerSeconds = document.getElementById('timer-seconds');

    // Step 3 Controls (Completed Screen)
    const completedTitle = document.getElementById('completed-title');
    const completedSubtitle = document.getElementById('completed-subtitle');
    const useridRetrievalContainer = document.getElementById('userid-retrieval-container');
    const retrievedUseridVal = document.getElementById('retrieved-userid-val');

    // Back buttons
    const btnBack1 = document.getElementById('btn-back-1');

    // Active state tracker
    let selectedOption = 'password-only'; // 'password-only' or 'both'
    let currentStep = 1;

    // CAPTCHA list
    const captchas = ['4P8DX', '9KW4V', '2YA8U', 'K7Z2M', 'X4F9S'];
    let currentCaptchaIdx = 0;

    // --- Path Selection Handler ---
    if (optPasswordOnly && optBoth) {
        optPasswordOnly.addEventListener('click', function () {
            selectedOption = 'password-only';
            optPasswordOnly.classList.add('selected');
            optBoth.classList.remove('selected');

            // Toggle form views
            fieldsPasswordOnly.classList.remove('d-none');
            fieldsBoth.classList.add('d-none');

            // Refresh Captcha
            currentCaptchaIdx = 0;
            captchaBox.textContent = captchas[currentCaptchaIdx];
            captchaInput.value = captchas[currentCaptchaIdx];
        });

        optBoth.addEventListener('click', function () {
            selectedOption = 'both';
            optBoth.classList.add('selected');
            optPasswordOnly.classList.remove('selected');

            // Toggle form views
            fieldsBoth.classList.remove('d-none');
            fieldsPasswordOnly.classList.add('d-none');

            // Refresh Captcha
            currentCaptchaIdx = 1;
            captchaBox.textContent = captchas[currentCaptchaIdx];
            captchaInput.value = captchas[currentCaptchaIdx];
        });
    }

    // Refresh Captcha click
    if (refreshCaptchaBtn) {
        refreshCaptchaBtn.addEventListener('click', function (e) {
            e.preventDefault();
            currentCaptchaIdx = (currentCaptchaIdx + 1) % captchas.length;
            captchaBox.textContent = captchas[currentCaptchaIdx];
            captchaInput.value = captchas[currentCaptchaIdx];
        });
    }

    function formatCurrentDateTime() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        return `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`;
    }

    // --- Navigation Mechanics ---
    function showStep(step) {
        // Toggle card d-none states
        step1Card.classList.add('d-none');
        step2Card.classList.add('d-none');
        step3Card.classList.add('d-none');

        // Reset Stepper indicators
        indStep1.classList.remove('active');
        indStep2.classList.remove('active');
        indStep3.classList.remove('active');
        line1.classList.remove('active');
        line2.classList.remove('active');

        // Render stepper styles up to active step
        if (step >= 1) indStep1.classList.add('active');
        if (step >= 2) {
            indStep2.classList.add('active');
            line1.classList.add('active');
        }
        if (step >= 3) {
            indStep3.classList.add('active');
            line2.classList.add('active');
        }

        // Display targeted card
        if (step === 1) step1Card.classList.remove('d-none');
        if (step === 2) {
            step2Card.classList.remove('d-none');
            if (selectedOption === 'both') {
                if (usernameUpdateContainer) usernameUpdateContainer.classList.remove('d-none');
                if (step2Title) step2Title.textContent = "Update Credentials";
                if (step2Subtitle) step2Subtitle.textContent = "Please update your User ID, configure a new password, and verify with PAC.";
                if (btnNext2) btnNext2.textContent = "Update & Reset";
            } else {
                if (usernameUpdateContainer) usernameUpdateContainer.classList.add('d-none');
                if (step2Title) step2Title.textContent = "Reset User Password";
                if (btnNext2) btnNext2.textContent = "Reset Password";
            }
        }
        if (step === 3) {
            step3Card.classList.remove('d-none');

            const effectiveUser = selectedOption === 'both'
                ? (newUsername && newUsername.value.trim() ? newUsername.value.trim() : 'franklinjunior01')
                : (pmoUserId && pmoUserId.value.trim() ? pmoUserId.value.trim() : 'franklinjunior01');

            const completedP1 = document.getElementById('completed-p1');

            if (selectedOption === 'both') {
                if (useridRetrievalContainer) useridRetrievalContainer.classList.remove('d-none');
                if (retrievedUseridVal) retrievedUseridVal.textContent = effectiveUser;
                if (completedTitle) completedTitle.textContent = "Reset PMO ID & Password";
                if (completedP1) completedP1.textContent = "Your request to reset PMO User ID and Password is completed.";
            } else {
                if (useridRetrievalContainer) useridRetrievalContainer.classList.add('d-none');
                if (completedTitle) completedTitle.textContent = "Reset PMO Password";
                if (completedP1) completedP1.textContent = "Your request to reset PMO Password is completed.";
            }
        }

        currentStep = step;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // --- Form Step 1 Submit Handler ---
    if (step1Form) {
        step1Form.addEventListener('submit', function (e) {
            e.preventDefault();

            // Validate Captcha
            if (captchaInput.value.toUpperCase() !== captchaBox.textContent.trim()) {
                captchaInput.classList.add('is-invalid');
                return;
            } else {
                captchaInput.classList.remove('is-invalid');
            }

            // Move to Step 2
            showStep(2);
        });
    }

    let pacSent = false;
    let pacVerified = false;
    let countdownValue = 60;
    let timerInterval = null;
    const correctPAC = "12345678";

    // PAC simulated request with loading, Toast alerts, countdown timer, and autocomplete input
    if (btnRequestPac) {
        btnRequestPac.addEventListener('click', function (e) {
            e.preventDefault();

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
                        btnRequestPac.disabled = false;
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

                // Trigger input event to run validation instantly
                pacInput.dispatchEvent(new Event('input'));

            }, 1000);
        });
    }

    // --- PAC Input verification check ---
    if (pacInput) {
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
                } else {
                    // Failed verification
                    pacVerified = false;
                    pacInput.classList.add('is-invalid');
                    pacInput.classList.remove('is-valid');
                    pacError.style.display = 'block';
                    pacSuccess.style.display = 'none';
                }
            } else {
                // Reset validation styling when editing
                pacVerified = false;
                pacInput.classList.remove('is-valid', 'is-invalid');
                pacError.style.display = 'none';
                pacSuccess.style.display = 'none';
            }
        });
    }

    // --- Form Step 2 Submit Handler (New Password & PAC Verification) ---
    if (step2Form) {
        step2Form.addEventListener('submit', function (e) {
            e.preventDefault();

            // Validate User ID if option is both
            if (selectedOption === 'both' && newUsername) {
                if (!newUsername.value.trim()) {
                    newUsername.classList.add('is-invalid');
                    alert("User ID cannot be empty.");
                    newUsername.focus();
                    return;
                } else {
                    newUsername.classList.remove('is-invalid');
                }
            }

            // Validate match
            if (newPassword.value !== confirmPassword.value) {
                confirmPassword.classList.add('is-invalid');
                alert("Passwords do not match. Please ensure both fields are identical.");
                confirmPassword.focus();
                return;
            } else {
                confirmPassword.classList.remove('is-invalid');
            }

            // Verify password requirements
            if (!checkPasswordComplexity(newPassword.value)) {
                alert("Password does not meet the complexity requirements.");
                newPassword.focus();
                return;
            }

            // Verify PAC code
            if (!pacInput || pacInput.value.trim() !== correctPAC) {
                if (pacInput) {
                    pacInput.classList.add('is-invalid');
                    pacInput.classList.remove('is-valid');
                    pacInput.focus();
                }
                if (pacError) pacError.style.display = 'block';
                if (pacSuccess) pacSuccess.style.display = 'none';
                return;
            } else {
                pacInput.classList.remove('is-invalid');
                pacInput.classList.add('is-valid');
                if (pacError) pacError.style.display = 'none';
                if (pacSuccess) pacSuccess.style.display = 'block';
            }

            // All validations passed -> Advance to Step 3 Completed Screen
            showStep(3);
        });
    }

    // --- Password Validation Logic (Step 2) ---
    const ruleCasing = document.getElementById('rule-casing');
    const ruleNumeric = document.getElementById('rule-numeric');
    const ruleLength = document.getElementById('rule-length');
    const ruleSpecial = document.getElementById('rule-special');

    function checkPasswordComplexity(pass) {
        // Casing: both upper and lower
        const hasUpper = /[A-Z]/.test(pass);
        const hasLower = /[a-z]/.test(pass);
        const casingValid = hasUpper && hasLower;
        updateRuleUI(ruleCasing, casingValid);

        // Numeric
        const hasNumeric = /[0-9]/.test(pass);
        updateRuleUI(ruleNumeric, hasNumeric);

        // Length: between 8 and 16
        const lengthValid = pass.length >= 8 && pass.length <= 16;
        updateRuleUI(ruleLength, lengthValid);

        // Special char
        const hasSpecial = /[`~!@#$%^_+=\-[\]|;./?]/.test(pass);
        updateRuleUI(ruleSpecial, hasSpecial);

        return casingValid && hasNumeric && lengthValid && hasSpecial;
    }

    function updateRuleUI(element, isValid) {
        if (!element) return;
        const icon = element.querySelector('i');
        if (isValid) {
            element.classList.add('valid');
            element.classList.remove('invalid');
            if (icon) {
                icon.className = 'iconoir-check-circle-solid';
            }
        } else {
            element.classList.remove('valid');
            element.classList.add('invalid');
            if (icon) {
                icon.className = 'iconoir-check-circle';
            }
        }
    }

    if (newPassword) {
        newPassword.addEventListener('input', function () {
            checkPasswordComplexity(this.value);
        });
        // Initial verification
        checkPasswordComplexity(newPassword.value);
    }

    // Toggle password visibility
    if (toggleNewPassword) {
        toggleNewPassword.addEventListener('click', function () {
            const type = newPassword.getAttribute('type') === 'password' ? 'text' : 'password';
            newPassword.setAttribute('type', type);
            eyeIconNew.className = type === 'password' ? 'iconoir-eye text-primary' : 'iconoir-eye-closed text-primary';
        });
    }

    if (toggleConfirmPassword) {
        toggleConfirmPassword.addEventListener('click', function () {
            const type = confirmPassword.getAttribute('type') === 'password' ? 'text' : 'password';
            confirmPassword.setAttribute('type', type);
            eyeIconConfirm.className = type === 'password' ? 'iconoir-eye text-primary' : 'iconoir-eye-closed text-primary';
        });
    }

    // --- Back Buttons Mechanics ---
    if (btnBack1) {
        btnBack1.addEventListener('click', function () {
            showStep(1);
        });
    }
});
