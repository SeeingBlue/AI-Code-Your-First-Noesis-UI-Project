"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
const hz = __importStar(require("horizon/core"));
const noesis_1 = require("horizon/noesis");
var CubeScale;
(function (CubeScale) {
    CubeScale[CubeScale["Small"] = 0.25] = "Small";
    CubeScale[CubeScale["Medium"] = 0.5] = "Medium";
    CubeScale[CubeScale["Large"] = 1] = "Large";
})(CubeScale || (CubeScale = {}));
class TogglesCheckboxes extends hz.Component {
    constructor() {
        super(...arguments);
        // Cube color
        this.cubeTintColor = new hz.Color(0, 0, 0);
        // Cube rotation
        this.rotationIntervalHandle = null;
        this.currentRotationAngle = 0;
        // Noesis event handlers
        this.eventHandlers = {
            smallRadioChecked: () => this.updateMeshScale(CubeScale.Small),
            mediumRadioChecked: () => this.updateMeshScale(CubeScale.Medium),
            largeRadioChecked: () => this.updateMeshScale(CubeScale.Large),
            rotateChecked: () => this.startRotation(),
            rotateUnchecked: () => this.stopRotation(),
            colorChecked: () => this.updateMeshColor(true),
            colorUnchecked: () => this.updateMeshColor(false)
        };
    }
    // ===== Lifecycle Method =====
    start() {
        this.cubeTintColor = this.hexToColor("#FF0000");
        this.entity.as(noesis_1.NoesisGizmo).dataContext = { events: this.eventHandlers };
        this.updateMeshScale(CubeScale.Medium);
        this.updateMeshColor(false);
    }
    // ===== Scale Methods =====
    updateMeshScale(size) {
        const cube = this.props.targetCubeEntity;
        if (!cube)
            return;
        const scale = cube.scale.get();
        scale.x = size;
        scale.y = size;
        scale.z = size;
        cube.scale.set(scale);
    }
    // ===== Color Methods =====
    updateMeshColor(shouldApplyColor) {
        const cube = this.props.targetCubeEntity?.as(hz.MeshEntity);
        if (!cube)
            return;
        if (shouldApplyColor) {
            cube.style.tintColor.set(this.cubeTintColor);
            cube.style.tintStrength.set(1);
        }
        else {
            cube.style.tintStrength.set(0);
        }
    }
    hexToColor(hex) {
        const cleanHex = hex.replace('#', '');
        const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
        const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
        const b = parseInt(cleanHex.substring(4, 6), 16) / 255;
        return new hz.Color(r, g, b);
    }
    // ===== Rotation Methods =====
    startRotation() {
        if (this.rotationIntervalHandle !== null) {
            return;
        }
        const intervalMs = 16;
        const deltaTime = intervalMs / 1000;
        const cube = this.props.targetCubeEntity;
        this.rotationIntervalHandle = this.async.setInterval(() => {
            if (!cube)
                return;
            this.currentRotationAngle += this.props.rotationSpeed * deltaTime; // Add the rotation speed
            this.currentRotationAngle = this.currentRotationAngle % 360; // Wrap around 360 degrees
            const angleInRadians = this.currentRotationAngle * (Math.PI / 180); // Convert to radians
            const newRotation = hz.Quaternion.fromAxisAngle(hz.Vec3.up, angleInRadians); // Rotate around the Y axis
            cube.transform.localRotation.set(newRotation); // Set the new rotation
        }, intervalMs);
    }
    stopRotation() {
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
TogglesCheckboxes.propsDefinition = {
    targetCubeEntity: { type: hz.PropTypes.Entity },
    rotationSpeed: { type: hz.PropTypes.Number, default: 20 }
};
hz.Component.register(TogglesCheckboxes);
