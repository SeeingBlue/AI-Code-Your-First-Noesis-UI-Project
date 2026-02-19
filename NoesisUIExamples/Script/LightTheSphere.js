"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("horizon/core");
const noesis_1 = require("horizon/noesis");
class LightTheSphere extends core_1.Component {
    constructor() {
        super(...arguments);
        this.dataContext = {
            events: {
                displayOne: () => this.setSphereColor(0, 0, 1),
                displayTwo: () => this.setSphereColor(1, 0, 1),
                displayThree: () => this.setSphereColor(0, 1, 0)
            }
        };
    }
    start() {
        const targetEntity = this.props.targetSphereEntity;
        if (!targetEntity) {
            console.warn("LightTheSphere: No target sphere entity set");
        }
        this.entity.as(noesis_1.NoesisGizmo).dataContext = this.dataContext;
    }
    setSphereColor(r, g, b) {
        const targetEntity = this.props.targetSphereEntity;
        if (targetEntity) {
            const meshEntity = targetEntity.as(core_1.MeshEntity);
            if (meshEntity) {
                const color = new core_1.Color(r, g, b);
                meshEntity.style.tintColor.set(color);
                meshEntity.style.tintStrength.set(1);
            }
            else {
                console.warn("[LightTheSphere] Target entity is not a MeshEntity (custom model)");
            }
        }
        else {
            console.warn("[LightTheSphere] No target sphere entity set to change color");
        }
    }
}
LightTheSphere.propsDefinition = {
    targetSphereEntity: { type: core_1.PropTypes.Entity }
};
core_1.Component.register(LightTheSphere);
