'use strict';

/**
 * FretboardRenderer — SVG fretboard display engine.
 *
 * Usage:
 *   const fb = new FretboardRenderer('container-id', { numFrets: 22 });
 *   fb.highlight([{ string: 0, fret: 5, type: 'root', label: 'A' }, ...]);
 *   fb.clearHighlights();
 */
class FretboardRenderer {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        if (!this.container) {
            console.error(`FretboardRenderer: #${containerId} not found`);
            return;
        }

        // Tuning: index 0 = string 6 (lowest), index 5 = string 1 (highest)
        this.tuning   = options.tuning   || ['E', 'A', 'D', 'G', 'B', 'E'];
        this.numFrets = options.numFrets || 22;

        // Layout constants
        this.NUT_X     = 72;   // x-position of the nut line
        this.OPEN_X    = 48;   // x-position of open-string dot centre
        this.FRET_W    = 57;   // width of each fret space
        this.STR_SPC   = 28;   // vertical gap between strings
        this.PAD_TOP   = 26;   // space above top string (fret numbers sit here)
        this.PAD_BOT   = 18;   // space below bottom string
        this.DOT_R     = 10;   // radius of highlighted note dots

        // Fret marker positions
        this.SINGLE_DOTS = [3, 5, 7, 9, 15, 17, 19, 21];
        this.DOUBLE_DOTS = [12];

        // String thicknesses (index 0 = low E → thickest)
        this.STR_THICK = [2.6, 2.1, 1.7, 1.4, 1.1, 0.8];

        // Colours
        this.COLOR = {
            bg:         '#0a0a12',
            wood:       '#130b01',
            nut:        '#d4a843',
            fretBar:    '#555',
            string:     '#9a7830',
            marker:     '#8888aa',
            fretNum:    '#6a6a88',
            fretNumHi:  '#b0b0cc',
            label:      '#5a5a70',
            root:       '#14b8a6',   // teal
            rootStroke: '#5eead4',
            tone:       '#818cf8',   // indigo
            toneStroke: '#a5b4fc',
            dotText:    '#000',
        };

        this.highlights = [];
        this.svg = null;

        this._calcLayout();
        this._build();
    }

    _calcLayout() {
        this.numStrings = this.tuning.length;
        this.svgW = this.NUT_X + this.numFrets * this.FRET_W + 20;
        this.svgH = this.PAD_TOP + (this.numStrings - 1) * this.STR_SPC + this.PAD_BOT;

        // Y position for each string (0 = low E at bottom, 5 = high e at top)
        this.strY = Array.from({ length: this.numStrings },
            (_, i) => this.PAD_TOP + (this.numStrings - 1 - i) * this.STR_SPC);
    }

    // X-centre of a fret space (fret 0 = open string area)
    _fretX(fret) {
        if (fret === 0) return this.OPEN_X;
        return this.NUT_X + (fret - 0.5) * this.FRET_W;
    }

    // X position of a fret bar (vertical line between fret spaces)
    _barX(n) {
        return this.NUT_X + n * this.FRET_W;
    }

    _el(tag, attrs = {}, text = null) {
        const NS = 'http://www.w3.org/2000/svg';
        const el = document.createElementNS(NS, tag);
        for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
        if (text !== null) el.textContent = text;
        return el;
    }

    _build() {
        const { svgW: W, svgH: H, COLOR: C } = this;

        const svg = this._el('svg', {
            viewBox: `0 0 ${W} ${H}`,
            width: W,
            height: H,
            style: 'display:block;',
        });

        // Background
        svg.appendChild(this._el('rect', { x: 0, y: 0, width: W, height: H, fill: C.bg }));

        // Fretboard body (wood colour between outermost strings)
        svg.appendChild(this._el('rect', {
            x: this.NUT_X,
            y: this.strY[0] - 6,
            width: this.numFrets * this.FRET_W,
            height: (this.numStrings - 1) * this.STR_SPC + 12,
            fill: C.wood,
            rx: 2,
        }));

        // Fret marker dots — drawn ON the fretboard before fret bars
        const midY = (this.strY[0] + this.strY[this.numStrings - 1]) / 2;
        for (const f of this.SINGLE_DOTS) {
            svg.appendChild(this._el('circle', {
                cx: this._fretX(f), cy: midY, r: 7, fill: C.marker,
            }));
        }
        for (const f of this.DOUBLE_DOTS) {
            const cx = this._fretX(f);
            const y1 = (this.strY[1] + this.strY[2]) / 2;
            const y2 = (this.strY[3] + this.strY[4]) / 2;
            svg.appendChild(this._el('circle', { cx, cy: y1, r: 7, fill: C.marker }));
            svg.appendChild(this._el('circle', { cx, cy: y2, r: 7, fill: C.marker }));
        }

        // Fret bars (vertical lines); index 0 = nut
        for (let f = 0; f <= this.numFrets; f++) {
            const x = this._barX(f);
            svg.appendChild(this._el('line', {
                x1: x, y1: this.strY[0],
                x2: x, y2: this.strY[this.numStrings - 1],
                stroke:         f === 0 ? C.nut     : C.fretBar,
                'stroke-width': f === 0 ? 5         : 1.5,
                'stroke-linecap': 'round',
            }));
        }

        // Strings (horizontal lines) + labels
        for (let s = 0; s < this.numStrings; s++) {
            const y = this.strY[s];
            svg.appendChild(this._el('line', {
                x1: 0, y1: y, x2: W, y2: y,
                stroke: C.string,
                'stroke-width': this.STR_THICK[s] || 1,
            }));
            svg.appendChild(this._el('text', {
                x: 14, y: y + 4,
                fill: C.label,
                'font-size': 11,
                'font-family': 'monospace',
                'text-anchor': 'middle',
            }, this.tuning[s]));
        }

        // Fret numbers (above top string, in PAD_TOP area)
        for (let f = 1; f <= this.numFrets; f++) {
            const isMarker = this.SINGLE_DOTS.includes(f) || this.DOUBLE_DOTS.includes(f);
            svg.appendChild(this._el('text', {
                x: this._fretX(f),
                y: 17,
                fill: isMarker ? C.fretNumHi : C.fretNum,
                'font-size': isMarker ? 11 : 10,
                'font-family': 'monospace',
                'text-anchor': 'middle',
            }, String(f)));
        }

        this.svg = svg;
        this._renderHighlights();
        this.container.innerHTML = '';
        this.container.appendChild(svg);
    }

    _renderHighlights() {
        if (!this.svg) return;
        this.svg.querySelectorAll('.hl').forEach(el => el.remove());

        const { COLOR: C } = this;

        for (const h of this.highlights) {
            const cx   = this._fretX(h.fret);
            const cy   = this.strY[h.string];
            const root = h.type === 'root';
            const fill   = root ? C.root : C.tone;
            const stroke = root ? C.rootStroke : C.toneStroke;

            const g = this._el('g', { class: 'hl' });

            g.appendChild(this._el('circle', {
                cx, cy,
                r: this.DOT_R,
                fill,
                stroke,
                'stroke-width': 1.5,
            }));

            if (h.label) {
                const small = h.label.length > 1;
                g.appendChild(this._el('text', {
                    x: cx, y: cy + 4,
                    fill: C.dotText,
                    'font-size': small ? 7.5 : 9,
                    'font-weight': 'bold',
                    'font-family': 'sans-serif',
                    'text-anchor': 'middle',
                    'pointer-events': 'none',
                }, h.label));
            }

            this.svg.appendChild(g);
        }
    }

    /**
     * Highlight positions on the fretboard.
     * @param {Array<{string, fret, type, label}>} positions
     *   string: 0–5 (0 = low E)
     *   fret:   0–22 (0 = open string)
     *   type:   'root' | 'tone'
     *   label:  note name string (optional)
     */
    highlight(positions) {
        this.highlights = positions;
        this._renderHighlights();
    }

    clearHighlights() {
        this.highlights = [];
        this._renderHighlights();
    }

    /** Re-render with a new tuning (array of note names, low→high). */
    setTuning(tuning) {
        this.tuning = tuning;
        this._calcLayout();
        this._build();
    }
}
