import { css } from "lit";

import { lookDialog, lookHeader, lookLine, lookPlot, lookTip } from "./look";

export const styles = [
    lookHeader,
    lookPlot,
    lookTip,
    lookLine,
    lookDialog,
    css`
        :host {
            display: block;
            --syke-measured: var(--syke-measured-color, var(--orange-color, #ff9800));
            --syke-average: var(--syke-average-color, var(--info-color, #039be5));
            --syke-freeze: var(--syke-freeze-color, var(--cyan-color, #00bcd4));
            --syke-thaw: var(--syke-thaw-color, var(--green-color, #4caf50));
            --syke-old: var(--syke-old-color, var(--warning-color, #ffa600));
        }

        ha-card {
            /* ha-card's own transition covers every property, so a change in the card's height would slide. */
            transition: none;
            box-sizing: border-box;
            overflow: hidden;
            container: syke / inline-size;
        }

        /* The parts' heights and gaps are what size.ts adds up. */
        .card {
            --pad: 16px;
            position: relative;
            box-sizing: border-box;
            height: 100%;
            padding: var(--pad);
            display: flex;
            flex-direction: column;
        }

        /* A container query measures the card inside its border, so this is a card under 400 px. */
        @container syke (max-width: 397px) {
            .card {
                --pad: 12px;
            }
        }
        @container syke (max-width: 357px) {
            .more {
                display: none;
            }
        }

        .card > * {
            flex: none;
            min-width: 0;
        }

        .cut {
            display: block;
            min-width: 0;
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
        }

        .close {
            font: inherit;
            background: none;
            border: 0;
            padding: 0;
            cursor: pointer;
            flex: none;
            display: grid;
            place-items: center;
            width: 40px;
            height: 40px;
            margin: -4px -8px -4px 0;
            border-radius: 50%;
            color: var(--secondary-text-color);
            --mdc-icon-size: 20px;
            line-height: 0;
        }

        [role="button"] {
            cursor: pointer;
            -webkit-touch-callout: none;
            user-select: none;
        }

        .close:focus-visible,
        [role="button"]:focus-visible,
        .plot:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: 1px;
        }

        /* ---- The header ---- */

        .look-disc ha-state-icon {
            display: flex;
        }

        .reading {
            flex: none;
            font-size: 24px;
            line-height: 30px;
            border-radius: 8px;
            white-space: nowrap;
        }
        .unit {
            font-size: 14px;
            color: var(--secondary-text-color);
        }

        .card > .look-sub {
            display: flex;
            align-items: center;
            gap: 8px;
            height: 18px;
        }
        .told {
            flex: 1 1 auto;
            min-width: 0;
            display: flex;
            white-space: pre;
        }
        /* The part that tells the most is cut only when it has no room even alone. */
        .told > .cut {
            white-space: pre;
            flex: 0 1 auto;
        }
        .told > .kept {
            flex-shrink: 0;
            max-width: 100%;
        }
        .old {
            color: var(--syke-old);
        }

        .pill {
            flex: none;
            padding: 0 8px;
            border-radius: 9px;
            font-size: 12px;
            line-height: 18px;
            white-space: nowrap;
            color: var(--secondary-text-color);
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        }

        /* ---- The chart ---- */

        .card > .chart {
            position: relative;
            flex: 1 1 0;
            min-height: 0;
            display: flex;
            flex-direction: column;
            margin-top: 10px;
        }
        .plot {
            flex: 1 1 0;
            min-height: 0;
            cursor: crosshair;
            /* A finger drawn sideways moves along the chart, up and down it still scrolls the page. */
            touch-action: pan-y;
        }
        .plot svg {
            position: absolute;
            inset: 0;
            display: block;
        }
        .plot .number {
            left: 3px;
            display: flex;
            align-items: center;
            gap: 2px;
            font-variant-numeric: tabular-nums;
            --mdc-icon-size: 12px;
        }
        .number ha-icon {
            display: flex;
            line-height: 0;
        }
        .plot .look-legend {
            top: 3px;
            right: 3px;
        }
        .look-legend > span {
            display: flex;
            align-items: center;
            gap: 4px;
        }

        /* A line as the chart draws it, in the legend, the tooltip and beside the ice's dates. */
        .key {
            display: inline-block;
            flex: none;
            width: 14px;
            border-top: 2px solid var(--syke-measured);
        }
        .key.average {
            border-top: 2px dashed var(--syke-average);
        }
        .key.ghost {
            border-top: 2px dotted var(--secondary-text-color);
        }
        .key.freeze,
        .key.thaw {
            width: 0;
            height: 12px;
            border-top: 0;
            border-inline-start: 2px solid var(--syke-freeze);
        }
        .key.thaw {
            border-inline-start-color: var(--syke-thaw);
        }
        .key.coming {
            border-inline-start-style: dashed;
        }

        .axis {
            flex: none;
            position: relative;
            height: 18px;
            font-size: 10.5px;
            line-height: 18px;
            color: var(--secondary-text-color);
        }
        .axis span {
            position: absolute;
            transform: translateX(-50%);
            white-space: nowrap;
        }
        .axis .now {
            color: var(--primary-text-color);
        }

        .grid {
            stroke: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
        }
        .zero {
            stroke: color-mix(in srgb, var(--secondary-text-color) 45%, transparent);
        }
        .future {
            fill: color-mix(in srgb, var(--syke-average) 7%, transparent);
        }
        path.average {
            fill: none;
            stroke: var(--syke-average);
            stroke-width: 1.5;
            stroke-dasharray: 5 4;
        }
        path.measured {
            fill: none;
            stroke: var(--syke-measured);
            stroke-width: 2;
            stroke-linejoin: round;
        }
        .last {
            fill: var(--syke-measured);
        }
        .today {
            stroke: var(--secondary-text-color);
            stroke-dasharray: 2 3;
        }
        .bar-above {
            fill: var(--syke-measured);
        }
        .bar-below {
            fill: var(--syke-average);
        }
        path.ghost {
            fill: none;
            stroke: var(--secondary-text-color);
            stroke-width: 2;
            stroke-dasharray: 2 2;
            opacity: 0.8;
        }
        .point {
            stroke: var(--card-background-color, #fff);
            stroke-width: 1.5;
        }
        .limit {
            stroke-opacity: 0.55;
            stroke-dasharray: 2 3;
        }
        .freeze,
        .freeze-average {
            stroke: var(--syke-freeze);
            stroke-width: 1.5;
        }
        .thaw,
        .thaw-average {
            stroke: var(--syke-thaw);
            stroke-width: 1.5;
        }
        .freeze-average,
        .thaw-average {
            stroke-dasharray: 4 3;
        }
        .hover {
            stroke: var(--secondary-text-color);
            opacity: 0.6;
        }

        .look-tip b {
            font-weight: 600;
        }
        .look-tip > div {
            display: flex;
            align-items: center;
            gap: 5px;
        }
        .dot {
            width: 8px;
            height: 8px;
            margin: 0 3px;
            border-radius: 50%;
        }

        /* ---- The tiles ---- */

        .tiles {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 8px;
            margin-top: 10px;
        }
        .tile {
            box-sizing: border-box;
            height: 58px;
            min-width: 0;
            padding: 8px 10px;
            border-radius: 12px;
            background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
            font-size: 12px;
            line-height: 16px;
            color: var(--secondary-text-color);
        }
        /* Three beside each other have no room for the 24 px of a tile's value. */
        .tile-value {
            font-size: 20px;
            line-height: 26px;
            color: var(--primary-text-color);
        }
        .tile-value .unit {
            font-size: 13px;
        }

        /* ---- The ice's layers and dates ---- */

        .layers {
            margin-top: 10px;
        }
        .layer-bar {
            display: flex;
            height: 8px;
            border-radius: 4px;
            overflow: hidden;
            background: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
        }
        .layer-names {
            display: flex;
            gap: 12px;
            height: 18px;
            overflow: hidden;
            white-space: nowrap;
            font-size: 11px;
            line-height: 18px;
            color: var(--secondary-text-color);
        }
        .layer-names i {
            display: inline-block;
            width: 8px;
            height: 8px;
            margin-inline-end: 4px;
            border-radius: 2px;
        }
        .snow {
            background: var(--syke-snow-color, #e5e9f0);
        }
        .snow-ice {
            background: var(--syke-snow-ice-color, #9aa5b8);
        }
        .clear-ice {
            background: var(--syke-clear-ice-color, #5e81ac);
        }
        /* The snow is as pale as a light card. */
        .layer-names .snow {
            box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--secondary-text-color) 40%, transparent);
        }

        .season {
            display: grid;
            grid-template-columns: auto minmax(0, 1fr);
            column-gap: 12px;
            row-gap: 2px;
            margin-top: 10px;
            padding-top: 7px;
            border-top: 1px solid var(--divider-color);
            font-size: 13px;
            line-height: 18px;
        }
        .date {
            display: grid;
            grid-template-columns: subgrid;
            grid-column: 1 / -1;
            border-radius: 4px;
        }
        .date-name {
            display: flex;
            align-items: center;
            gap: 6px;
            color: var(--secondary-text-color);
        }

        .message {
            position: absolute;
            inset: 0;
            display: grid;
            place-content: center;
            padding: var(--pad, 12px);
            text-align: center;
            font-size: 13px;
            line-height: 18px;
            color: var(--secondary-text-color);
        }

        /* ---- The line and the whole card over it ---- */

        .look-line:focus-visible {
            outline-offset: -2px;
            border-radius: var(--ha-card-border-radius, 12px);
        }

        /* As wide as the card and as high as the window lets it be. */
        .look-dialog {
            padding: 0;
            max-width: none;
            max-height: calc(100dvh - 16px);
            overflow: auto;
        }
        .look-dialog > * {
            flex: none;
            width: 100%;
        }
        /* The dialog is its card's frame. Set on the card, as the dialog's own background reads the same variable. */
        :host([in-dialog]) ha-card {
            --ha-card-border-width: 0;
            --ha-card-box-shadow: none;
            --ha-card-background: transparent;
        }

        @media (hover: hover) {
            .close:hover {
                color: var(--primary-text-color);
                background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            }
            .look-line:hover {
                background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            }
            .reading[role="button"]:hover {
                background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                box-shadow: 0 0 0 4px color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            }
            .date[role="button"]:hover {
                background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                box-shadow: 0 0 0 1px color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            }
        }
    `,
];
