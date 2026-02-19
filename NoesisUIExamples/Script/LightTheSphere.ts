import { Component, Entity, PropTypes, Player, Color, MeshEntity } from "horizon/core";
import { NoesisGizmo } from "horizon/noesis";

class LightTheSphere extends Component<typeof LightTheSphere> {
    static propsDefinition = {
        targetSphereEntity: { type: PropTypes.Entity }
    };

    private dataContext = {
        events: {
            displayOne: () => this.setSphereColor(0, 0, 1),
            displayTwo: () => this.setSphereColor(1, 0, 1),
            displayThree: () => this.setSphereColor(0, 1, 0)
        }
    };

    start() {
        const targetEntity = this.props.targetSphereEntity as Entity | null;
        if (!targetEntity) {
            console.warn("LightTheSphere: No target sphere entity set");
        }

        this.entity.as(NoesisGizmo).dataContext = this.dataContext;
    }

    private setSphereColor(r: number, g: number, b: number): void {
        const targetEntity = this.props.targetSphereEntity as Entity | null;

        if (targetEntity) {
            const meshEntity = targetEntity.as(MeshEntity);
            if (meshEntity) {
                const color = new Color(r, g, b);
                meshEntity.style.tintColor.set(color);
                meshEntity.style.tintStrength.set(1);
            } else {
                console.warn("[LightTheSphere] Target entity is not a MeshEntity (custom model)");
            }
        } else {
            console.warn("[LightTheSphere] No target sphere entity set to change color");
        }
    }
}

Component.register(LightTheSphere);
