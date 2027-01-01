(function () {
    const paramIds = ["c_{-3}", "c_{-2}", "c_{-1}", "c_{+1}", "c_{+2}", "c_{+3}"];

    function syncRow(id) {
        const group = document.getElementById(`trigonopoly-param-${id}-group`);
        const rSlider = document.getElementById(`trigonopoly-param-${id}`);
        const pSlider = document.getElementById(`trigonopoly-param-${id}-phase`);
        const clearBtn = document.getElementById(`trigonopoly-param-${id}-clear`);
        if (!group || !rSlider) return;

        const isZero = parseFloat(rSlider.value) === 0;
        group.classList.toggle("is-zero", isZero);
        if (pSlider) pSlider.classList.toggle("is-inactive", isZero);
        if (clearBtn) clearBtn.classList.toggle("is-hidden", isZero);
    }

    function setSlider(slider, val) {
        if (!slider) return;
        slider.value = String(val);
        slider.dispatchEvent(new Event("input", { bubbles: true }));
        slider.dispatchEvent(new Event("change", { bubbles: true }));
    }

    window.addEventListener("load", () => {
        paramIds.forEach((id) => {
            const rSlider = document.getElementById(`trigonopoly-param-${id}`);
            const pSlider = document.getElementById(`trigonopoly-param-${id}-phase`);
            const clearBtn = document.getElementById(`trigonopoly-param-${id}-clear`);

            if (rSlider) {
                rSlider.addEventListener("input", () => syncRow(id));
                rSlider.addEventListener("dblclick", () => setSlider(rSlider, 0));
            }
            if (pSlider) {
                pSlider.addEventListener("dblclick", () => setSlider(pSlider, 0));
            }
            if (clearBtn) {
                clearBtn.addEventListener("click", () => {
                    setSlider(rSlider, 0);
                    setSlider(pSlider, 0);
                });
            }
            syncRow(id);
        });

        const resetBtn = document.getElementById("reset-all-button");
        if (resetBtn) {
            resetBtn.addEventListener("click", () => {
                paramIds.forEach((id) => {
                    setSlider(document.getElementById(`trigonopoly-param-${id}`), 0);
                    setSlider(document.getElementById(`trigonopoly-param-${id}-phase`), 0);
                });
            });
        }
    });

    /**
     * Prevents vertical touch scrolling over range sliders from accidentally moving them.
     * On coarse-pointer devices (where CSS sets pointer-events: none on range inputs),
     * only horizontal drags or clean taps update the slider value.
     */
    function initTouchSliderGuard() {
        const SLOP = 6;
        const rangeInputs = [...document.querySelectorAll('input[type="range"]')];
        if (!rangeInputs.length) return;

        let held = null;
        let tapped = null;
        let swallowClick = false;

        function isGuardedSlider(input) {
            return getComputedStyle(input).pointerEvents === "none" && !input.disabled;
        }

        function findSliderUnderPointer(e) {
            if (!e.target.parentElement) return null;
            if (e.target.closest('button, a, input:not([type="range"])')) return null;

            let best = null;
            for (const input of rangeInputs) {
                if (!input.parentElement || !input.parentElement.contains(e.target)) continue;
                const box = input.getBoundingClientRect();
                if (!box.width || e.clientX < box.left - 8 || e.clientX > box.right + 8 || e.clientY < box.top - 4 || e.clientY > box.bottom + 4) {
                    continue;
                }
                if (!isGuardedSlider(input)) continue;

                const min = parseFloat(input.min) || 0;
                const max = input.max === "" ? 100 : parseFloat(input.max);
                const thumbX = box.left + ((parseFloat(input.value) - min) / (max - min)) * box.width;
                const distance = Math.abs(e.clientX - thumbX);
                if (!best || distance < best.distance) {
                    best = { input, box, min, max, distance };
                }
            }
            return best;
        }

        function updateGuardedValue(input, value) {
            const before = input.value;
            input.value = value;
            if (input.value !== before) {
                input.dispatchEvent(new Event("input", { bubbles: true }));
            }
        }

        function commitGuardedValue(input) {
            input.dispatchEvent(new Event("change", { bubbles: true }));
        }

        document.addEventListener("pointerdown", (e) => {
            if (e.pointerType !== "touch") return;
            tapped = null;
            swallowClick = false;
            if (!e.isPrimary) {
                held = null;
                return;
            }
            if (e.button) return;

            const found = findSliderUnderPointer(e);
            held = found && {
                ...found,
                id: e.pointerId,
                startX: e.clientX,
                startY: e.clientY,
                startValue: parseFloat(found.input.value),
                moving: false
            };
        });

        document.addEventListener("pointermove", (e) => {
            if (!held || e.pointerId !== held.id) return;
            const dx = e.clientX - held.startX;
            const dy = e.clientY - held.startY;
            if (!held.moving) {
                if (Math.abs(dx) < SLOP && Math.abs(dy) < SLOP) return;
                if (Math.abs(dy) > Math.abs(dx)) {
                    held = null;
                    return;
                }
                held.moving = true;
                held.startX = e.clientX;
                held.input.classList.add("moving");
                return;
            }
            updateGuardedValue(held.input, held.startValue + (dx / held.box.width) * (held.max - held.min));
        });

        function handlePointerEnd(e) {
            if (!held || e.pointerId !== held.id) return;
            held.input.classList.remove("moving");
            if (held.moving) {
                commitGuardedValue(held.input);
                swallowClick = true;
            } else if (e.type === "pointerup") {
                tapped = held;
            }
            held = null;
        }

        document.addEventListener("pointerup", handlePointerEnd);
        document.addEventListener("pointercancel", handlePointerEnd);

        document.addEventListener("click", (e) => {
            if (tapped && e.isTrusted) {
                const { input, box, min, max } = tapped;
                e.preventDefault();
                const ratio = Math.max(0, Math.min(1, (e.clientX - box.left) / box.width));
                updateGuardedValue(input, min + ratio * (max - min));
                commitGuardedValue(input);
            } else if (swallowClick) {
                e.preventDefault();
                e.stopPropagation();
            }
            tapped = null;
            swallowClick = false;
        }, true);
    }

    initTouchSliderGuard();
})();
