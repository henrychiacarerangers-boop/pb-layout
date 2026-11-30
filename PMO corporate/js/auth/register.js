/**
 * Registration — UI / display only (prototype). 3-Step Corporate PMO Activation Wizard.
 */
document.addEventListener('DOMContentLoaded', function () {
    const step1Card = document.getElementById('step-1-card');
    const step2Card = document.getElementById('step-2-card');
    const step3Card = document.getElementById('step-3-card');
    const indStep1 = document.getElementById('indicator-step-1');
    const indStep2 = document.getElementById('indicator-step-2');
    const indStep3 = document.getElementById('indicator-step-3');
    const line1 = document.getElementById('line-1');
    const line2 = document.getElementById('line-2');

    const step1Form = document.getElementById('step1Form');
    const btnBack1 = document.getElementById('btn-back-1');
    const refreshCaptchaBtn = document.getElementById('refresh-captcha');
    const captchaBox = document.getElementById('captcha-box');
    const captchaInput = document.getElementById('captchaInput');

    const step2Form = document.getElementById('step2Form');
    const btnBack2 = document.getElementById('btn-back-2');
    const passwordInputReg = document.getElementById('passwordInputReg');
    const confirmPasswordInputReg = document.getElementById('confirmPasswordInputReg');
    const togglePasswordReg = document.getElementById('togglePasswordReg');
    const toggleConfirmPasswordReg = document.getElementById('toggleConfirmPasswordReg');
    const eyeIconReg = document.getElementById('eyeIconReg');
    const eyeIconConfirmReg = document.getElementById('eyeIconConfirmReg');

    const pacInput = document.getElementById('pacInput');
    const btnRequestPac = document.getElementById('btn-request-pac');
    const pacSuccess = document.getElementById('pac-success');
    const pacError = document.getElementById('pac-error');
    const pacMessage = document.getElementById('pac-message');
    const pacTimer = document.getElementById('pac-timer');
    const timerSeconds = document.getElementById('timer-seconds');
    const smsToast = document.getElementById('smsToast');
    let timerInterval = null;
    let countdownValue = 60;
    const correctPAC = '12345678';

    const btnComplete = document.getElementById('btn-complete');
    const regCompleteSpinner = document.getElementById('regCompleteSpinner');
    const regCompleteLabel = document.getElementById('regCompleteLabel');
    const captchaSamples = ['2YA8U2', '4P8DX', '9KW4V', 'K7Z2M', 'X4F9S'];
    let captchaIdx = 0;

    function showStep(step) {
        if (!step1Card || !step2Card || !step3Card) return;

        step1Card.classList.add('d-none');
        step2Card.classList.add('d-none');
        step3Card.classList.add('d-none');

        [indStep1, indStep2, indStep3].forEach(function (el) {
            if (el) el.classList.remove('active');
        });
        if (line1) line1.classList.remove('active');
        if (line2) line2.classList.remove('active');

        if (step >= 1 && indStep1) {
            indStep1.classList.add('active');
            var ic1 = indStep1.querySelector('.step-circle i');
            if (ic1) ic1.className = step > 1 ? 'iconoir-check' : 'iconoir-user';
        }

        if (step >= 2 && indStep2) {
            indStep2.classList.add('active');
            if (line1) line1.classList.add('active');
            var ic2 = indStep2.querySelector('.step-circle i');
            if (ic2) ic2.className = step > 2 ? 'iconoir-check' : 'iconoir-smartphone-device';
        } else if (indStep2) {
            var ic2b = indStep2.querySelector('.step-circle i');
            if (ic2b) ic2b.className = 'iconoir-smartphone-device';
        }

        if (step >= 3 && indStep3) {
            indStep3.classList.add('active');
            if (line2) line2.classList.add('active');
            var ic3 = indStep3.querySelector('.step-circle i');
            if (ic3) ic3.className = 'iconoir-check-circle';
        } else if (indStep3) {
            var ic3b = indStep3.querySelector('.step-circle i');
            if (ic3b) ic3b.className = 'iconoir-check-circle';
        }

        var a1 = document.getElementById('step1Alert');
        var a2 = document.getElementById('step2Alert');
        if (a1) a1.classList.add('d-none');
        if (a2) a2.classList.add('d-none');

        if (step === 1) step1Card.classList.remove('d-none');
        if (step === 2) step2Card.classList.remove('d-none');
        if (step === 3) step3Card.classList.remove('d-none');

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function syncStep2Summary() {
        var regNoEl = document.getElementById('companyRegNo') || document.getElementById('NewcompanyRegNo');
        var displayCompany = document.getElementById('display-company');
        var roleUt = document.getElementById('regRoleUt');
        var roleEop = document.getElementById('regRoleEop');
        var displayRoleUt = document.getElementById('displayRoleUt');
        var displayRoleEop = document.getElementById('displayRoleEop');

        if (displayCompany && regNoEl) {
            var id = regNoEl.value.trim();
            const companyRegistry = {
                '1i2020-2-A': 'Ativa Studio Solution SDN. BHD. (200901006231)',
                '2b2021-3-C': 'Global Tech Consulting Sdn Bhd',
                '3c2022-4-D': 'Quantum Logistics Berhad'
            };
            var resolvedName = companyRegistry[id] || ('Company ID: ' + id);
            displayCompany.textContent = resolvedName;
        }
        if (displayRoleUt && roleUt && roleUt.selectedIndex >= 0) {
            displayRoleUt.textContent = roleUt.options[roleUt.selectedIndex].text;
        }
        if (displayRoleEop && roleEop && roleEop.selectedIndex >= 0) {
            displayRoleEop.textContent = roleEop.options[roleEop.selectedIndex].text;
        }
    }

    function refreshCaptchaDisplay() {
        if (!captchaBox) return;
        captchaIdx = (captchaIdx + 1) % captchaSamples.length;
        captchaBox.textContent = captchaSamples[captchaIdx];
        if (captchaInput) {
            captchaInput.value = captchaSamples[captchaIdx];
            captchaInput.classList.remove('is-invalid');
        }
    }

    // --- User ID & Password rule checklist: visual feedback ---
    var ruleUsernameAlphanumeric = document.getElementById('rule-username-alphanumeric');
    var ruleCasing = document.getElementById('rule-casing');
    var ruleNumeric = document.getElementById('rule-numeric');
    var ruleLength = document.getElementById('rule-length');
    var ruleSpecial = document.getElementById('rule-special');

    function updateRuleUI(element, isValid) {
        if (!element) return;
        var icon = element.querySelector('i');
        if (isValid) {
            element.classList.add('valid');
            element.classList.remove('invalid');
            if (icon) icon.className = 'iconoir-check-circle-solid';
        } else {
            element.classList.remove('valid');
            element.classList.add('invalid');
            if (icon) icon.className = 'iconoir-check-circle';
        }
    }

    function checkUsernameComplexity(username) {
        var val = username ? username.trim() : '';
        var isAlphanumeric = val.length > 0 && /^[a-zA-Z0-9]+$/.test(val);
        updateRuleUI(ruleUsernameAlphanumeric, isAlphanumeric);
        return isAlphanumeric;
    }

    function checkPasswordComplexity(pass) {
        var hasUpper = /[A-Z]/.test(pass);
        var hasLower = /[a-z]/.test(pass);
        var casingValid = hasUpper && hasLower;
        var numericValid = /[0-9]/.test(pass);
        var lengthValid = pass.length >= 8 && pass.length <= 16;
        var specialValid = /[`~!@#$%^&*_=+\-[\]|;./?]/.test(pass);
        return casingValid && numericValid && lengthValid && specialValid;
    }

    function paintPasswordRules(pass) {
        var hasUpper = /[A-Z]/.test(pass);
        var hasLower = /[a-z]/.test(pass);
        updateRuleUI(ruleCasing, hasUpper && hasLower);
        updateRuleUI(ruleNumeric, /[0-9]/.test(pass));
        updateRuleUI(ruleLength, pass.length >= 8 && pass.length <= 16);
        updateRuleUI(ruleSpecial, /[`~!@#$%^&*_=+\-[\]|;./?]/.test(pass));
    }

    if (refreshCaptchaBtn) {
        refreshCaptchaBtn.addEventListener('click', function (e) {
            e.preventDefault();
            refreshCaptchaDisplay();
        });
    }

    if (step1Form) {
        step1Form.addEventListener('submit', function (e) {
            e.preventDefault();

            var alertEl = document.getElementById('step1Alert');
            var hasError = false;

            var regNoEl = document.getElementById('companyRegNo') || document.getElementById('NewcompanyRegNo');
            var fullNameEl = document.getElementById('fullName');
            var idNoEl = document.getElementById('idNo');
            var mobileNoEl = document.getElementById('mobileNo');

            if (regNoEl && !regNoEl.value.trim()) {
                regNoEl.classList.add('is-invalid');
                hasError = true;
            } else if (regNoEl) {
                regNoEl.classList.remove('is-invalid');
            }

            if (fullNameEl && !fullNameEl.value.trim()) {
                fullNameEl.classList.add('is-invalid');
                hasError = true;
            } else if (fullNameEl) {
                fullNameEl.classList.remove('is-invalid');
            }

            if (idNoEl && !idNoEl.value.trim()) {
                idNoEl.classList.add('is-invalid');
                hasError = true;
            } else if (idNoEl) {
                idNoEl.classList.remove('is-invalid');
            }

            if (mobileNoEl && !mobileNoEl.value.trim()) {
                mobileNoEl.classList.add('is-invalid');
                hasError = true;
            } else if (mobileNoEl) {
                mobileNoEl.classList.remove('is-invalid');
            }

            // Validate Captcha
            var enteredCaptcha = captchaInput ? captchaInput.value.replace(/\s+/g, '').toUpperCase() : '';
            var expectedCaptcha = captchaBox ? captchaBox.textContent.replace(/\s+/g, '').toUpperCase() : '';
            if (enteredCaptcha !== expectedCaptcha) {
                if (captchaInput) captchaInput.classList.add('is-invalid');
                hasError = true;
            } else if (captchaInput) {
                captchaInput.classList.remove('is-invalid');
            }

            if (hasError) {
                if (alertEl) {
                    alertEl.classList.remove('d-none');
                    alertEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }
                return;
            }

            if (alertEl) alertEl.classList.add('d-none');

            syncStep2Summary();
            showStep(2);
        });
    }

    var regInputsStep1 = [
        document.getElementById('companyRegNo'),
        document.getElementById('NewcompanyRegNo'),
        document.getElementById('fullName'),
        document.getElementById('idNo'),
        document.getElementById('mobileNo'),
        captchaInput
    ];
    regInputsStep1.forEach(function (input) {
        if (input) {
            input.addEventListener('input', function () {
                input.classList.remove('is-invalid');
                var alertEl = document.getElementById('step1Alert');
                if (alertEl) alertEl.classList.add('d-none');
            });
        }
    });

    if (togglePasswordReg && passwordInputReg) {
        togglePasswordReg.addEventListener('click', function () {
            var type = passwordInputReg.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInputReg.setAttribute('type', type);
            if (eyeIconReg) {
                eyeIconReg.className = type === 'password' ? 'iconoir-eye text-primary' : 'iconoir-eye-closed text-primary';
            }
        });
    }

    if (toggleConfirmPasswordReg && confirmPasswordInputReg) {
        toggleConfirmPasswordReg.addEventListener('click', function () {
            var type = confirmPasswordInputReg.getAttribute('type') === 'password' ? 'text' : 'password';
            confirmPasswordInputReg.setAttribute('type', type);
            if (eyeIconConfirmReg) {
                eyeIconConfirmReg.className = type === 'password' ? 'iconoir-eye text-primary' : 'iconoir-eye-closed text-primary';
            }
        });
    }

    var usernameInput = document.getElementById('username');
    if (usernameInput) {
        usernameInput.addEventListener('input', function () {
            checkUsernameComplexity(this.value);
        });
        checkUsernameComplexity(usernameInput.value);
    }

    if (passwordInputReg) {
        passwordInputReg.addEventListener('input', function () {
            paintPasswordRules(this.value);
        });
        paintPasswordRules(passwordInputReg.value);
    }

    if (btnRequestPac) {
        btnRequestPac.addEventListener('click', function (e) {
            e.preventDefault();

            // Show loading text state
            btnRequestPac.disabled = true;
            btnRequestPac.textContent = 'REQUESTING...';

            setTimeout(() => {
                btnRequestPac.textContent = 'REQUEST PAC';

                // Enable PAC input field
                if (pacInput) {
                    pacInput.removeAttribute('disabled');
                    pacInput.value = correctPAC; // Pre-populate standard demo PAC code
                    pacInput.classList.remove('is-valid', 'is-invalid');
                    pacInput.focus();
                }

                // Display Push Notification Toast with animation
                if (smsToast) {
                    smsToast.classList.remove('d-none');
                    smsToast.offsetHeight; // force reflow
                    smsToast.classList.add('show');
                    setTimeout(() => {
                        smsToast.classList.remove('show');
                        setTimeout(() => {
                            smsToast.classList.add('d-none');
                        }, 500);
                    }, 8000);
                }

                // Clear existing timer if any
                if (timerInterval) clearInterval(timerInterval);

                // Countdown timer
                countdownValue = 60;
                if (pacTimer) pacTimer.style.display = 'block';
                if (timerSeconds) timerSeconds.textContent = countdownValue;

                timerInterval = setInterval(() => {
                    countdownValue--;
                    if (timerSeconds) timerSeconds.textContent = countdownValue;
                    if (countdownValue <= 0) {
                        clearInterval(timerInterval);
                        btnRequestPac.disabled = false;
                        if (pacTimer) pacTimer.style.display = 'none';
                        btnRequestPac.textContent = 'RESEND PAC';
                    }
                }, 1000);

                // Update text inside pac-message box
                if (pacMessage) {
                    pacMessage.innerHTML = 'PAC Sent to XXX12XXXXX3<br>Security Number: QD5788156';
                }

                // Trigger input event to run validation instantly
                if (pacInput) {
                    pacInput.dispatchEvent(new Event('input'));
                }

            }, 1000);
        });
    }

    if (pacInput) {
        pacInput.addEventListener('input', function () {
            const val = pacInput.value.trim();

            if (val.length === 8) {
                if (val === correctPAC) {
                    // Success verification
                    pacInput.classList.add('is-valid');
                    pacInput.classList.remove('is-invalid');
                    if (pacSuccess) pacSuccess.style.display = 'block';
                    if (pacError) pacError.style.display = 'none';
                } else {
                    // Failed verification
                    pacInput.classList.add('is-invalid');
                    pacInput.classList.remove('is-valid');
                    if (pacError) pacError.style.display = 'block';
                    if (pacSuccess) pacSuccess.style.display = 'none';
                }
            } else {
                // Reset validation styling when editing
                pacInput.classList.remove('is-valid', 'is-invalid');
                if (pacError) pacError.style.display = 'none';
                if (pacSuccess) pacSuccess.style.display = 'none';
            }
        });
    }

    if (step2Form) {
        step2Form.addEventListener('submit', function (e) {
            e.preventDefault();

            var alertEl = document.getElementById('step2Alert');
            var hasError = false;

            // Validate User ID
            const usernameInput = document.getElementById('username');
            if (usernameInput && (!usernameInput.value.trim() || !checkUsernameComplexity(usernameInput.value))) {
                usernameInput.classList.add('is-invalid');
                hasError = true;
            } else if (usernameInput) {
                usernameInput.classList.remove('is-invalid');
            }

            // Validate Passwords
            if (passwordInputReg && confirmPasswordInputReg) {
                if (passwordInputReg.value !== confirmPasswordInputReg.value) {
                    confirmPasswordInputReg.classList.add('is-invalid');
                    hasError = true;
                } else {
                    confirmPasswordInputReg.classList.remove('is-invalid');
                }

                if (!checkPasswordComplexity(passwordInputReg.value)) {
                    passwordInputReg.classList.add('is-invalid');
                    hasError = true;
                } else {
                    passwordInputReg.classList.remove('is-invalid');
                }
            }

            // Validate PAC
            if (pacInput && pacInput.value.trim() !== correctPAC) {
                pacInput.classList.add('is-invalid');
                pacInput.classList.remove('is-valid');
                if (pacError) pacError.style.display = 'block';
                if (pacSuccess) pacSuccess.style.display = 'none';
                hasError = true;
            } else if (pacInput) {
                pacInput.classList.remove('is-invalid');
                pacInput.classList.add('is-valid');
                if (pacSuccess) pacSuccess.style.display = 'block';
                if (pacError) pacError.style.display = 'none';
            }

            if (hasError) {
                if (alertEl) {
                    alertEl.classList.remove('d-none');
                    alertEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }
                return;
            }

            if (alertEl) alertEl.classList.add('d-none');

            if (btnComplete) btnComplete.disabled = true;
            if (regCompleteSpinner) regCompleteSpinner.classList.remove('d-none');
            if (regCompleteLabel) regCompleteLabel.textContent = 'Processing…';

            window.setTimeout(function () {
                if (btnComplete) btnComplete.disabled = false;
                if (regCompleteSpinner) regCompleteSpinner.classList.add('d-none');
                if (regCompleteLabel) regCompleteLabel.textContent = 'Complete';

                // Sync registered User ID to Completed Screen
                const completedUseridVal = document.getElementById('completed-userid-val');
                if (completedUseridVal) {
                    completedUseridVal.textContent = (usernameInput && usernameInput.value.trim()) ? usernameInput.value.trim() : 'franklinjunior01';
                }

                showStep(3);
            }, 600);
        });
    }

    var regInputsStep2 = [
        document.getElementById('username'),
        passwordInputReg,
        confirmPasswordInputReg,
        pacInput
    ];
    regInputsStep2.forEach(function (input) {
        if (input) {
            input.addEventListener('input', function () {
                input.classList.remove('is-invalid');
                var alertEl = document.getElementById('step2Alert');
                if (alertEl) alertEl.classList.add('d-none');
            });
        }
    });

    if (btnBack2) btnBack2.addEventListener('click', function () { showStep(1); });
});
