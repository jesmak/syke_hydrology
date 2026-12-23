/** The snow load card's own styles, over the look it shares with the other cards. */
import { css } from "lit";
import type { CSSResultGroup } from "lit";

import { lookDialog, lookHeader, lookLine, lookMessage, lookPlot, lookTip } from "./look";

export const styles: CSSResultGroup = [
    lookHeader,
    lookMessage,
    lookPlot,
    lookTip,
    lookLine,
    lookDialog,
    css`
        :host {
            display: block;
            height: 100%;
            container-type: inline-size;
            --load: var(--blue-color, #2196f3);
            --forecast: var(--purple-color, #926bc7);
            --course: var(--syke-measured-color, var(--orange-color, #ff9800));
            --quiet: var(--secondary-text-color);
        }

        ha-card {
            box-sizing: border-box;
            display: flex;
            flex-direction: column;
            overflow: hidden;
            color: var(--primary-text-color);
            transition: none;
        }

        .whole {
            padding: 16px;
        }

        @container (max-width: 399px) {
            .whole {
                padding: 12px;
            }
        }

        button {
            margin: 0;
            border: 0;
            font: inherit;
            cursor: pointer;
        }

        .reading {
            flex: none;
            padding: 0;
            border-radius: 4px;
            background: none;
            color: var(--primary-text-color);
            font-size: 24px;
            line-height: 30px;
            white-space: nowrap;
        }

        .unit {
            font-size: 14px;
            color: var(--quiet);
        }

        .close {
            flex: none;
            display: grid;
            place-items: center;
            width: 40px;
            height: 40px;
            margin: -4px -8px -4px 0;
            padding: 0;
            border-radius: 50%;
            background: none;
            color: var(--quiet);
            --mdc-icon-size: 20px;
        }

        .close ha-icon {
            display: flex;
        }

        /* In two parts, so a long name is cut before the forecast after it. */
        .look-sub {
            display: flex;
        }

        .cut {
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: pre;
        }

        /* The forecast is cut only when it has no room even alone. */
        .kept {
            flex-shrink: 0;
            max-width: 100%;
        }

        /* A problem on the line fills its row, and keeps off the card's edges when its text is cut. */
        ha-card:not(.whole) > .look-message {
            height: 100%;
            box-sizing: border-box;
            padding: 0 12px;
        }

        /* ---- The winters ---- */

        .winters {
            flex: 1 1 0;
            min-height: 0;
            display: flex;
            flex-direction: column;
            gap: 4px;
            margin-top: 10px;
            border-radius: 7px;
            touch-action: pan-y;
            user-select: none;
            -webkit-user-select: none;
        }

        .chart {
            position: relative;
            flex: none;
        }

        .chart:first-child {
            flex: 1 1 0;
            min-height: 0;
        }

        .now {
            height: 100%;
        }

        .lane {
            height: 24px;
        }

        svg {
            position: absolute;
            top: 0;
            left: 0;
        }

        .axis {
            flex: none;
            position: relative;
            height: 18px;
            margin-top: -4px;
            font-size: 10.5px;
            line-height: 18px;
            color: var(--quiet);
        }

        .axis span {
            position: absolute;
            transform: translateX(-50%);
        }

        .grid {
            stroke: color-mix(in srgb, var(--quiet) 14%, transparent);
        }

        .highest {
            stroke: var(--course);
            stroke-dasharray: 4 3;
            opacity: 0.8;
        }

        .today {
            stroke: var(--quiet);
            stroke-dasharray: 2 3;
        }

        .hover {
            stroke: var(--quiet);
            opacity: 0.6;
        }

        path {
            fill: none;
            stroke-width: 2;
            stroke-linejoin: round;
        }

        path.load {
            stroke: var(--load);
        }

        path.ahead {
            stroke: var(--forecast);
            stroke-dasharray: 5 3;
        }

        path.ghost {
            stroke: var(--quiet);
            stroke-dasharray: 2 2;
            opacity: 0.8;
        }

        path.earlier {
            stroke: color-mix(in srgb, var(--quiet) 90%, transparent);
            stroke-width: 1.5;
        }

        path.area {
            fill: color-mix(in srgb, var(--quiet) 35%, transparent);
            stroke: none;
        }

        .measured {
            fill: var(--course);
        }

        .now .measured {
            stroke: var(--card-background-color, #fff);
            stroke-width: 1.5;
        }

        .hovered {
            fill: var(--primary-text-color);
            stroke: var(--card-background-color, #fff);
            stroke-width: 1.5;
        }

        .number {
            left: 3px;
        }

        .record {
            left: 32px;
        }

        .look-legend {
            top: 3px;
            right: 3px;
        }

        .key {
            display: inline-block;
            width: 14px;
            margin-inline-end: 4px;
            vertical-align: middle;
            border-top: 2px solid var(--load);
        }

        .key.ahead {
            border-top: 2px dashed var(--forecast);
        }

        .key.ghost {
            border-top: 2px dotted var(--quiet);
        }

        .name,
        .peak {
            top: 3px;
            font-size: 11px;
            line-height: 16px;
        }

        .name {
            left: 3px;
        }

        .peak {
            right: 3px;
        }

        .look-tip {
            top: 4px;
        }

        .look-tip b {
            font-weight: 600;
        }

        .look-tip.beside {
            top: 50%;
            transform: translateY(-50%);
        }

        /* ---- The footer ---- */

        .footer {
            flex: none;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            height: 18px;
            margin-top: 10px;
        }

        .pill {
            box-sizing: border-box;
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            padding: 0 8px;
            border-radius: 99px;
            font-size: 12px;
            line-height: 18px;
            color: var(--quiet);
            background: color-mix(in srgb, var(--quiet) 12%, transparent);
        }

        .dot {
            display: inline-block;
            width: 7px;
            height: 7px;
            margin-inline-end: 5px;
            vertical-align: 1px;
            border-radius: 50%;
            background: var(--course);
        }

        .missing {
            min-width: 0;
            display: flex;
            align-items: center;
            gap: 4px;
            color: var(--quiet);
        }

        .link {
            flex: none;
            margin-inline-start: auto;
            display: flex;
            align-items: center;
            gap: 4px;
            border-radius: 4px;
            font-size: 12px;
            line-height: 18px;
            color: var(--quiet);
            text-decoration: none;
            --mdc-icon-size: 16px;
        }

        .link ha-icon {
            display: flex;
        }

        /* ---- The line and the whole card over it ---- */

        .look-line {
            cursor: pointer;
        }

        .metered {
            flex: 1 1 0;
            min-width: 0;
        }

        .top {
            display: flex;
            align-items: baseline;
            gap: 8px;
        }

        .top .look-line-main {
            line-height: 20px;
        }

        .top .unit {
            font-size: 12px;
        }

        .meter {
            position: relative;
            height: 8px;
            margin-top: 4px;
            border-radius: 4px;
            background: color-mix(in srgb, var(--quiet) 14%, transparent);
        }

        .fill,
        .mark {
            position: absolute;
            top: 0;
            bottom: 0;
        }

        .fill {
            left: 0;
            border-radius: 4px;
            background: var(--load);
            transition:
                left 0.6s ease-out,
                width 0.6s ease-out;
        }

        .fill.ahead {
            background: color-mix(in srgb, var(--forecast) 75%, transparent);
        }

        .mark {
            top: -2px;
            bottom: -2px;
            width: 2px;
            border-radius: 1px;
            background: var(--quiet);
            transition: left 0.6s ease-out;
        }

        .mark.latest {
            background: var(--course);
        }

        @media (prefers-reduced-motion: reduce) {
            .fill,
            .mark {
                transition: none;
            }
        }

        /* In the top layer, placed in the window by the pointer. */
        .line-tip {
            position: fixed;
            inset: auto;
            margin: 0;
        }

        .tip-row {
            display: flex;
            align-items: center;
            gap: 6px;
        }

        .tip-row b {
            margin-inline-start: auto;
            padding-inline-start: 10px;
            font-variant-numeric: tabular-nums;
        }

        /* A square for what fills the meter, and a line for a mark on it. */
        .swatch {
            flex: none;
            width: 8px;
            height: 8px;
            border-radius: 2px;
            background: var(--load);
        }

        .swatch.ahead {
            background: color-mix(in srgb, var(--forecast) 75%, transparent);
        }

        .swatch.latest,
        .swatch.most {
            width: 2px;
            height: 10px;
            margin: 0 3px;
            border-radius: 1px;
            background: var(--course);
        }

        .swatch.most {
            background: var(--quiet);
        }

        /* As wide as the card and as high as the window lets it be. */
        .look-dialog {
            padding: 0;
            max-height: calc(100dvh - 16px);
            overflow: auto;
        }

        .look-dialog > * {
            flex: none;
            width: 100%;
            height: auto;
        }

        /* The dialog is its card's frame. Set on the card, as the dialog's own background reads the same variable. */
        :host([in-dialog]) ha-card {
            --ha-card-border-width: 0;
            --ha-card-box-shadow: none;
            --ha-card-background: transparent;
        }

        .winters:focus-visible,
        .reading:focus-visible,
        .close:focus-visible,
        .pill:focus-visible,
        .link:focus-visible,
        .look-line:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: 1px;
        }

        .winters:focus-visible {
            outline-offset: -2px;
        }

        .look-line:focus-visible {
            outline-offset: -2px;
            border-radius: var(--ha-card-border-radius, 12px);
        }

        @media (hover: hover) {
            .link:hover {
                color: var(--primary-text-color);
            }

            button.pill:hover {
                color: var(--primary-text-color);
            }

            .reading:hover .unit {
                color: var(--primary-text-color);
            }

            .close:hover {
                color: var(--primary-text-color);
                background: color-mix(in srgb, var(--quiet) 12%, transparent);
            }

            .look-line:hover {
                background: color-mix(in srgb, var(--quiet) 12%, transparent);
            }
        }
    `,
];
