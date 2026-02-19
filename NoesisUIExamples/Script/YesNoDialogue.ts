import * as hz from "horizon/core";
import { NoesisGizmo } from "horizon/noesis";

class YesNoDialog extends hz.Component<typeof YesNoDialog> {
    static propsDefinition = {
        outputTextGizmo: { type: hz.PropTypes.Entity }
    };

    private dataContext = {
        events: {
            acceptEvent: () => this.updateOutputText("You accepted the co-op party!"),
            cancelEvent: () => this.updateOutputText("You canceled the co-op party.")
        }
    };

    start() {
        this.entity.as(NoesisGizmo).dataContext = this.dataContext;
    }

    private updateOutputText(text: string): void {
        const outputEntity = this.props.outputTextGizmo;
        if (outputEntity) {
            const textGizmo = outputEntity.as(hz.TextGizmo);
            if (textGizmo) {
                textGizmo.text.set(text);
            }
        }
    }
}

hz.Component.register(YesNoDialog);
