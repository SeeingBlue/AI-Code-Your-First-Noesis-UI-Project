import * as hz from 'horizon/core';
import { NoesisGizmo } from "horizon/noesis";

enum CubeScale {
    Small = 0.25,
    Medium = 0.5,
    Large = 1
}

class TogglesCheckboxes extends hz.Component<typeof TogglesCheckboxes> {
    static propsDefinition = {
        targetCubeEntity: { type: hz.PropTypes.Entity },
        rotationSpeed: { type: hz.PropTypes.Number, default: 20 }
    };

    // Cube color
    private cubeTintColor: hz.Color = new hz.Color(0, 0, 0);

    // Cube rotation
    private rotationIntervalHandle: number | null = null;
    private currentRotationAngle: number = 0;

    // Noesis event handlers
    private readonly eventHandlers = {
        smallRadioChecked: () => this.updateMeshScale(CubeScale.Small),
        mediumRadioChecked: () => this.updateMeshScale(CubeScale.Medium),
        largeRadioChecked: () => this.updateMeshScale(CubeScale.Large),
        rotateChecked: () => this.startRotation(),
        rotateUnchecked: () => this.stopRotation(),
        colorChecked: () => this.updateMeshColor(true),
        colorUnchecked: () => this.updateMeshColor(false)
    };

    // ===== Lifecycle Method =====
    start() {
        this.cubeTintColor = this.hexToColor("#FF0000");

        this.entity.as(NoesisGizmo).dataContext = { events: this.eventHandlers };

        this.updateMeshScale(CubeScale.Medium);
        this.updateMeshColor(false);
    }

    // ===== Scale Methods =====
    private updateMeshScale(size: number) {
        const cube = this.props.targetCubeEntity;
        if (!cube) return;

        const scale = cube.scale.get();
        scale.x = size;
        scale.y = size;
        scale.z = size;
        cube.scale.set(scale);
    }

    // ===== Color Methods =====
    private updateMeshColor(shouldApplyColor: boolean) {
        const cube = this.props.targetCubeEntity?.as(hz.MeshEntity);
        if (!cube) return;

        if (shouldApplyColor) {
            cube.style.tintColor.set(this.cubeTintColor);
            cube.style.tintStrength.set(1);
        } else {
            cube.style.tintStrength.set(0);
        }
    }

    private hexToColor(hex: string): hz.Color {
        const cleanHex = hex.replace('#', '');
        const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
        const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
        const b = parseInt(cleanHex.substring(4, 6), 16) / 255;
        return new hz.Color(r, g, b);
    }

    // ===== Rotation Methods =====
    private startRotation() {
        if (this.rotationIntervalHandle !== null) {
            return;
        }

        const intervalMs = 16;
        const deltaTime = intervalMs / 1000;

        const cube = this.props.targetCubeEntity;

        this.rotationIntervalHandle = this.async.setInterval(() => {
            if (!cube) return;

            this.currentRotationAngle += this.props.rotationSpeed * deltaTime; // Add the rotation speed
            this.currentRotationAngle = this.currentRotationAngle % 360; // Wrap around 360 degrees

            const angleInRadians = this.currentRotationAngle * (Math.PI / 180); // Convert to radians
            const newRotation = hz.Quaternion.fromAxisAngle(hz.Vec3.up, angleInRadians); // Rotate around the Y axis
            cube.transform.localRotation.set(newRotation); // Set the new rotation
        }, intervalMs);
    }

    private stopRotation() {
        if (this.rotationIntervalHandle !== null) {
            this.async.clearInterval(this.rotationIntervalHandle);
            this.rotationIntervalHandle = null; // Clear the interval handle

            this.currentRotationAngle = 0; // Reset the rotation angle
            const cube = this.props.targetCubeEntity;
            if (cube) {
                cube.transform.localRotation.set(hz.Quaternion.one);
            }
        }
    }
}

hz.Component.register(TogglesCheckboxes);
