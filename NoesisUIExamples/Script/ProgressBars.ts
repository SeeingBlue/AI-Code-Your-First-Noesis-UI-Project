import { Component, World } from "horizon/core";
import { NoesisGizmo } from "horizon/noesis";

enum ProgressBar {
    Repair = 0,
    Destroy = 1,
    Disabled = 2
}

class ProgressBarsView extends Component<typeof ProgressBarsView> {
    private readonly MIN_VALUE = 0;
    private readonly MAX_VALUE = 100;
    private readonly DISPLAY_SCALING_FACTOR = 0.83; // Compensates for progress bar overflow

    private readonly animationSpeeds: Record<ProgressBar, number> = {
        [ProgressBar.Repair]: 0.2, // Increment by 0.2
        [ProgressBar.Destroy]: -0.2, // Decrement by 0.2
        [ProgressBar.Disabled]: 0.2 // Increment by 0.2
    };

    private readonly initialProgressValues: Record<ProgressBar, number> = {
        [ProgressBar.Repair]: 0.30,
        [ProgressBar.Destroy]: 0.80,
        [ProgressBar.Disabled]: 0.50
    };

    private progressValues: Record<ProgressBar, number> = { ...this.initialProgressValues };

    private isBarEnabled: Record<ProgressBar, boolean> = {
        [ProgressBar.Repair]: false,
        [ProgressBar.Destroy]: false,
        [ProgressBar.Disabled]: false
    };

    private readonly eventHandlers = {
        toggleRepair: () => this.toggleProgressBar(ProgressBar.Repair),
        toggleDestroy: () => this.toggleProgressBar(ProgressBar.Destroy),
        toggleDisabled: () => this.toggleProgressBar(ProgressBar.Disabled)
    };

    start() {
        this.updateUI();
        this.connectLocalBroadcastEvent(
            World.onUpdate,
            (data: { deltaTime: number }) => this.animateProgressBars(data.deltaTime)
        );
    }

    private animateProgressBars(deltaTime: number) {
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

    private wrapValueToRange(value: number): number {
        return ((value % 1) + 1) % 1;
    }

    private updateUI() {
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

        const noesisGizmo = this.entity.as(NoesisGizmo);
        if (noesisGizmo) {
            noesisGizmo.dataContext = dataContext;
        }
    }

    private scaleProgressForDisplay(normalizedValue: number): number {
        const adjustedValue = normalizedValue * this.DISPLAY_SCALING_FACTOR;
        const valueRange = this.MAX_VALUE - this.MIN_VALUE;
        const scaledValue = this.MIN_VALUE + adjustedValue * valueRange;

        return Math.min(Math.max(scaledValue, 0), 100);
    }

    private toggleProgressBar(barType: ProgressBar): void {
        this.isBarEnabled[barType] = !this.isBarEnabled[barType];
        this.updateUI();
    }
}

Component.register(ProgressBarsView);
