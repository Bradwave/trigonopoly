/**
 * Manages plots, sort of...
 */
let plotsManager = new function () {

    /**
     * Number of milliseconds to wait after resizing.
     * @type {Number}
     */
    const waitTime = 200;

    let resizeTimeout;

    /**
     * Plots.
     */
    plots = new Map();

    /**
     * Spinning loaders
     */
    let loaders = [...document.getElementsByClassName("plot loader")];

    let canvases = [...document.getElementsByName("plot")];

    /**
     * Colors that depend on the theme (css/theme.css).
     */
    const themeColors = () => {
        let rootStyle = getComputedStyle(document.documentElement);
        let plotGrid = rootStyle.getPropertyValue("--plot-grid").trim();
        return {
            clockwiseColor: rootStyle.getPropertyValue("--crimson-red").trim(),
            counterclockwiseColor: rootStyle.getPropertyValue("--accent").trim(),
            pathColor: rootStyle.getPropertyValue("--plot-path").trim(),
            pathActiveColor: rootStyle.getPropertyValue("--plot-path-active").trim(),
            backgroundColor: rootStyle.getPropertyValue("--plot-background").trim(),
            axisColor: plotGrid,
            gridColor: plotGrid,
            secondaryGridColor: rootStyle.getPropertyValue("--plot-secondary-grid").trim()
        };
    };

    function init() {
        // Init plots here
        const options = {
            viewportCenter: { x: 0, y: 0 },
            initialPixelsPerUnit: 100,
            parameters: [
                { id: "c_{-3}", freq: -3 },
                { id: "c_{-2}", freq: -2 },
                { id: "c_{-1}", freq: -1 },
                { id: "c_{+1}", freq: +1 },
                { id: "c_{+2}", freq: +2 },
                { id: "c_{+3}", freq: +3 },
            ],
            labelSize: 15,
            vectorWidth: 4,
            arrowSize: 20,
            epicycleWidth: 2,
            pathWidth: 5,
            axisLineWidth: 3,
            gridLineWidth: 1,
            secondaryGridLineWidth: 1,
            ...themeColors()
        };
        plots.set('trigonopoly', new trigonopolyPlot("trigonopoly", options));

        plots.forEach((plot) => {
            plot.drawPlot();
        });

        window.addEventListener("themechange", () => {
            Object.assign(options, themeColors());
            plots.forEach(plot => plot.drawPlot());
        });
    }

    window.addEventListener("resize", () => {
        plots.forEach(plot => {
            // Clear the canvas
            plot.clearPlot();
        });

        canvases.forEach(canvas => {
            canvas.style.opacity = 0;
            canvas.style.visibility = "collapse";
        })

        loaders.forEach(loader => {
            // Displays the loader while waiting
            loader.style.visibility = "visible";
            loader.style.animationPlayState = "running";
        });

        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            loaders.forEach(loader => {
                // Displays the loader while waiting
                loader.style.visibility = "collapse";
                loader.style.animationPlayState = "paused";
            });

            canvases.forEach(canvas => {
                canvas.style.visibility = "visible";
                canvas.style.opacity = 1;
            })

            plots.forEach(plot => {
                // Resize the after waiting (for better performances)
                plot.resizeCanvas();
                // Draws the plot
                plot.drawPlot();
            });
        }, waitTime);
    });

    window.onclick = (e) => {
        e.target.focus();
    }

    /**
     * Converts the input value to float and sets the input box value.
     * @param {*} id Id of the input box. 
     * @returns Returns the float value of the input box.
     */
    const getInputNumber = (inputsMap, id) => {
        let newValue = parseFloat(inputsMap.get(id).value);
        inputsMap.get(id).value = newValue;
        return newValue;
    }

    init();
}