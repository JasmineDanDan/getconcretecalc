(function () {
    const app = document.querySelector('[data-calculator]');

    if (!app) {
        return;
    }

    const toMeters = {
        meters: 1,
        centimeters: 0.01,
        feet: 0.3048,
        inches: 0.0254,
        yards: 0.9144
    };

    const volumeTypes = {
        slab: ({ length, width, depth, quantity }) => length * width * depth * quantity,
        footing: ({ length, width, depth, quantity }) => length * width * depth * quantity,
        column: ({ width, depth, quantity }) => Math.PI * Math.pow(width / 2, 2) * depth * quantity
    };

    const typeConfig = {
        slab: {
            title: 'Slab Quick Calculator',
            description: 'For driveways, patios, sidewalks, floors, and concrete pads.',
            labels: {
                length: 'Slab length L',
                width: 'Slab width W',
                depth: 'Slab thickness T',
                quantity: 'Number of slabs'
            },
            defaults: {
                length: { value: 10, unit: 'feet' },
                width: { value: 10, unit: 'feet' },
                depth: { value: 4, unit: 'inches' },
                quantity: 1,
                waste: 5
            },
            resultLabel: 'Concrete needed with waste',
            resultNote: 'Slab formula: length x width x thickness x quantity.',
            fullPageText: 'Open full Slab Calculator page',
            fullPageHref: 'slab-calculator.html'
        },
        footing: {
            title: 'Footing Quick Calculator',
            description: 'For foundations, trenches, wall footings, and continuous footings.',
            labels: {
                length: 'Total footing length L',
                width: 'Footing width W',
                depth: 'Footing depth D',
                quantity: 'Number of footings'
            },
            defaults: {
                length: { value: 20, unit: 'feet' },
                width: { value: 16, unit: 'inches' },
                depth: { value: 12, unit: 'inches' },
                quantity: 1,
                waste: 8
            },
            resultLabel: 'Concrete needed with waste',
            resultNote: 'Footing formula: total length x width x depth x quantity.',
            fullPageText: 'Open full Footing Calculator page',
            fullPageHref: 'footing-calculator.html'
        },
        column: {
            title: 'Column Quick Calculator',
            description: 'For post holes, piers, round columns, drilled shafts, and tube forms.',
            labels: {
                length: 'Length L',
                width: 'Diameter D',
                depth: 'Height or depth H',
                quantity: 'Number of columns or holes'
            },
            defaults: {
                length: { value: 0, unit: 'feet' },
                width: { value: 12, unit: 'inches' },
                depth: { value: 4, unit: 'feet' },
                quantity: 1,
                waste: 10
            },
            resultLabel: 'Concrete needed with waste',
            resultNote: 'Column formula: pi x (diameter / 2)^2 x height x quantity.',
            fullPageText: 'Open full Column Calculator page',
            fullPageHref: 'column-calculator.html'
        }
    };

    const fields = {
        length: app.querySelector('[data-field="length"]'),
        lengthUnit: app.querySelector('[data-unit="length"]'),
        width: app.querySelector('[data-field="width"]'),
        widthUnit: app.querySelector('[data-unit="width"]'),
        depth: app.querySelector('[data-field="depth"]'),
        depthUnit: app.querySelector('[data-unit="depth"]'),
        quantity: app.querySelector('[data-field="quantity"]'),
        waste: app.querySelector('[data-field="waste"]'),
        priceVolume: app.querySelector('[data-field="price-volume"]'),
        priceBag: app.querySelector('[data-field="price-bag"]'),
        displayUnit: app.querySelector('[data-field="display-unit"]')
    };

    const outputs = {
        wasteValue: app.querySelector('[data-output="waste"]'),
        volume: app.querySelector('[data-output="volume"]'),
        volumeUnit: app.querySelector('[data-output="volume-unit"]'),
        netVolume: app.querySelector('[data-output="net-volume"]'),
        bags: app.querySelector('[data-output="bags"]'),
        readyMixCost: app.querySelector('[data-output="ready-mix-cost"]'),
        bagCost: app.querySelector('[data-output="bag-cost"]'),
        typeTitle: app.querySelector('[data-output="type-title"]'),
        typeDescription: app.querySelector('[data-output="type-description"]'),
        resultLabel: app.querySelector('[data-output="result-label"]'),
        resultNote: app.querySelector('[data-output="result-note"]'),
        fullPageLink: app.querySelector('[data-output="full-page-link"]')
    };

    const labels = {
        length: app.querySelector('[data-label="length"]'),
        width: app.querySelector('[data-label="width"]'),
        depth: app.querySelector('[data-label="depth"]'),
        quantity: app.querySelector('[data-label="quantity"]')
    };

    const dimensionRows = {
        length: app.querySelector('[data-dimension="length"]')
    };

    const typeButtons = Array.from(app.querySelectorAll('[data-type-option]'));
    const editableNumberInputs = Array.from(app.querySelectorAll('input[type="number"]:not(.sr-only)'));

    const getNumber = (field, fallback = 0) => {
        if (!field) {
            return fallback;
        }

        const value = Number(field.value);
        return Number.isFinite(value) ? value : fallback;
    };

    const convert = (value, unit) => value * (toMeters[unit] || 1);
    const setPristineState = (field, pristine) => {
        if (!field) {
            return;
        }

        field.dataset.pristine = pristine ? 'true' : 'false';
        field.classList.toggle('is-pristine', pristine);
    };

    const formatMoney = (value) => value.toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

    const calculate = () => {
        const type = app.dataset.calculator;
        const displayUnit = fields.displayUnit ? fields.displayUnit.value : 'imperial';
        const quantity = Math.max(1, getNumber(fields.quantity, 1));
        const waste = Math.max(0, getNumber(fields.waste, 0));
        const priceVolume = Math.max(0, getNumber(fields.priceVolume, 0));
        const priceBag = Math.max(0, getNumber(fields.priceBag, 0));

        const dimensions = {
            length: convert(getNumber(fields.length), fields.lengthUnit ? fields.lengthUnit.value : 'feet'),
            width: convert(getNumber(fields.width), fields.widthUnit ? fields.widthUnit.value : 'feet'),
            depth: convert(getNumber(fields.depth), fields.depthUnit ? fields.depthUnit.value : 'inches'),
            quantity
        };

        const netM3 = Math.max(0, (volumeTypes[type] || volumeTypes.slab)(dimensions));
        const grossM3 = netM3 * (1 + waste / 100);
        const netDisplay = displayUnit === 'metric' ? netM3 : netM3 * 1.30795062;
        const grossDisplay = displayUnit === 'metric' ? grossM3 : grossM3 * 1.30795062;
        const unitLabel = displayUnit === 'metric' ? 'm3' : 'yd3';
        const bags = Math.ceil((grossM3 * 35.3147) / 0.45);

        outputs.wasteValue.textContent = `${waste}%`;
        outputs.volume.textContent = grossDisplay.toFixed(2);
        outputs.volumeUnit.textContent = unitLabel;
        outputs.netVolume.textContent = `${netDisplay.toFixed(2)} ${unitLabel}`;
        outputs.bags.textContent = String(bags);
        outputs.readyMixCost.textContent = formatMoney(grossDisplay * priceVolume);
        outputs.bagCost.textContent = formatMoney(bags * priceBag);
    };

    const setFieldDefault = (field, unitField, config) => {
        if (field && config) {
            field.value = config.value;
            setPristineState(field, true);
        }

        if (unitField && config) {
            unitField.value = config.unit;
        }
    };

    const applyType = (type, resetValues = false) => {
        const config = typeConfig[type] || typeConfig.slab;
        app.dataset.calculator = type;

        if (outputs.typeTitle) {
            outputs.typeTitle.textContent = config.title;
        }

        if (outputs.typeDescription) {
            outputs.typeDescription.textContent = config.description;
        }

        if (outputs.resultLabel) {
            outputs.resultLabel.textContent = config.resultLabel;
        }

        if (outputs.resultNote) {
            outputs.resultNote.textContent = config.resultNote;
        }

        if (outputs.fullPageLink) {
            outputs.fullPageLink.textContent = config.fullPageText;
            outputs.fullPageLink.href = config.fullPageHref;
        }

        Object.entries(config.labels).forEach(([key, text]) => {
            if (labels[key]) {
                labels[key].textContent = text;
            }
        });

        if (dimensionRows.length) {
            dimensionRows.length.hidden = type === 'column';
        }

        if (resetValues) {
            setFieldDefault(fields.length, fields.lengthUnit, config.defaults.length);
            setFieldDefault(fields.width, fields.widthUnit, config.defaults.width);
            setFieldDefault(fields.depth, fields.depthUnit, config.defaults.depth);

            if (fields.quantity) {
                fields.quantity.value = config.defaults.quantity;
                setPristineState(fields.quantity, true);
            }

            if (fields.waste) {
                fields.waste.value = config.defaults.waste;
            }
        }

        typeButtons.forEach((button) => {
            button.classList.toggle('active', button.dataset.typeOption === type);
        });

        calculate();
    };

    Object.values(fields).forEach((field) => {
        if (field) {
            field.addEventListener('input', calculate);
            field.addEventListener('change', calculate);
        }
    });

    editableNumberInputs.forEach((field) => {
        if (field.value !== '') {
            setPristineState(field, true);
        }

        field.addEventListener('focus', () => {
            if (field.dataset.pristine === 'true') {
                window.requestAnimationFrame(() => field.select());
            }
        });

        field.addEventListener('input', () => {
            if (field.dataset.pristine === 'true') {
                setPristineState(field, false);
            }
        });
    });

    typeButtons.forEach((button) => {
        button.addEventListener('click', () => applyType(button.dataset.typeOption, true));
    });

    applyType(app.dataset.calculator || 'slab', false);
})();
