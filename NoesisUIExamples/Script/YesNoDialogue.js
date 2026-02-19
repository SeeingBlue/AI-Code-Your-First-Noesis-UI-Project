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
class YesNoDialog extends hz.Component {
    constructor() {
        super(...arguments);
        this.dataContext = {
            events: {
                acceptEvent: () => this.updateOutputText("You accepted the co-op party!"),
                cancelEvent: () => this.updateOutputText("You canceled the co-op party.")
            }
        };
    }
    start() {
        this.entity.as(noesis_1.NoesisGizmo).dataContext = this.dataContext;
    }
    updateOutputText(text) {
        const outputEntity = this.props.outputTextGizmo;
        if (outputEntity) {
            const textGizmo = outputEntity.as(hz.TextGizmo);
            if (textGizmo) {
                textGizmo.text.set(text);
            }
        }
    }
}
YesNoDialog.propsDefinition = {
    outputTextGizmo: { type: hz.PropTypes.Entity }
};
hz.Component.register(YesNoDialog);
