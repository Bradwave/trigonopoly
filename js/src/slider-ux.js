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
})();
