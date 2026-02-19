"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("horizon/core");
const noesis_1 = require("horizon/noesis");
var ProgressBar;
(function (ProgressBar) {
    ProgressBar[ProgressBar["Repair"] = 0] = "Repair";
    ProgressBar[ProgressBar["Destroy"] = 1] = "Destroy";
    ProgressBar[ProgressBar["Disabled"] = 2] = "Disabled";
})(ProgressBar || (ProgressBar = {}));
class ProgressBarsView extends core_1.Component {
    constructor() {
        super(...arguments);
        this.MIN_VALUE = 0;
        this.MAX_VALUE = 100;
        this.DISPLAY_SCALING_FACTOR = 0.83; // Compensates for progress bar overflow
        this.animationSpeeds = {
            [ProgressBar.Repair]: 0.2,
            [ProgressBar.Destroy]: -0.2,
            [ProgressBar.Disabled]: 0.2 // Increment by 0.2
        };
        this.initialProgressValues = {
            [ProgressBar.Repair]: 0.30,
            [ProgressBar.Destroy]: 0.80,
            [ProgressBar.Disabled]: 0.50
        };
        this.progressValues = { ...this.initialProgressValues };
        this.isBarEnabled = {
            [ProgressBar.Repair]: false,
            [ProgressBar.Destroy]: false,
            [ProgressBar.Disabled]: false
        };
        this.eventHandlers = {
            toggleRepair: () => this.toggleProgressBar(ProgressBar.Repair),
            toggleDestroy: () => this.toggleProgressBar(ProgressBar.Destroy),
            toggleDisabled: () => this.toggleProgressBar(ProgressBar.Disabled)
        };
    }
    start() {
        this.updateUI();
        this.connectLocalBroadcastEvent(core_1.World.onUpdate, (data) => this.animateProgressBars(data.deltaTime));
    }
    animateProgressBars(deltaTime) {
        const barTypes = [ProgressBar.Repair, ProgressBar.Destroy, ProgressBar.Disabled];
        // If all bars are disabled, don't animate anything
        if (!barTypes.some(barType => this.isBarEnabled[barType])) {
            return;
        }
        for (const barType of barTypes) {
            if (!this.isBarEnabled[barType]) {
                continue;
            }
            const currentValue = this.progressValues[barType];
            const speed = this.animationSpeeds[barType];
            const newValue = currentValue + speed * deltaTime;
            this.progressValues[barType] = this.wrapValueToRange(newValue);
        }
        this.updateUI();
    }
    wrapValueToRange(value) {
        return ((value % 1) + 1) % 1;
    }
    updateUI() {
        const scaledProgressValues = [
            this.scaleProgressForDisplay(this.progressValues[ProgressBar.Repair]),
            this.scaleProgressForDisplay(this.progressValues[ProgressBar.Destroy]),
            this.scaleProgressForDisplay(this.progressValues[ProgressBar.Disabled])
        ];
        const dataContext = {
            progression: scaledProgressValues,
            minValue: this.MIN_VALUE,
            maxValue: this.MAX_VALUE,
            events: this.eventHandlers
        };
        const noesisGizmo = this.entity.as(noesis_1.NoesisGizmo);
        if (noesisGizmo) {
            noesisGizmo.dataContext = dataContext;
        }
    }
    scaleProgressForDisplay(normalizedValue) {
        const adjustedValue = normalizedValue * this.DISPLAY_SCALING_FACTOR;
        const valueRange = this.MAX_VALUE - this.MIN_VALUE;
        const scaledValue = this.MIN_VALUE + adjustedValue * valueRange;
        return Math.min(Math.max(scaledValue, 0), 100);
    }
    toggleProgressBar(barType) {
        this.isBarEnabled[barType] = !this.isBarEnabled[barType];
        this.updateUI();
    }
}
core_1.Component.register(ProgressBarsView);
