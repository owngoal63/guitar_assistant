'use strict';

const MusicTheory = (() => {
    // Chromatic scale (sharp notation)
    const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

    // Flat-to-sharp lookup for input normalisation
    const FLAT_TO_SHARP = {
        Db: 'C#', Eb: 'D#', Fb: 'E', Gb: 'F#', Ab: 'G#', Bb: 'A#', Cb: 'B',
    };

    // Standard tuning: index 0 = string 6 (low E), index 5 = string 1 (high e)
    const STANDARD_TUNING = ['E', 'A', 'D', 'G', 'B', 'E'];

    // Chord formulas (intervals in semitones from root, reduced to within one octave)
    const CHORD_FORMULAS = {
        maj:   { name: 'Major',           intervals: [0, 4, 7] },
        min:   { name: 'Minor',           intervals: [0, 3, 7] },
        '5':   { name: 'Power Chord',     intervals: [0, 7] },
        '7':   { name: 'Dominant 7th',    intervals: [0, 4, 7, 10] },
        maj7:  { name: 'Major 7th',       intervals: [0, 4, 7, 11] },
        min7:  { name: 'Minor 7th',       intervals: [0, 3, 7, 10] },
        dim:   { name: 'Diminished',      intervals: [0, 3, 6] },
        dim7:  { name: 'Diminished 7th',  intervals: [0, 3, 6, 9] },
        aug:   { name: 'Augmented',       intervals: [0, 4, 8] },
        sus2:  { name: 'Sus2',            intervals: [0, 2, 7] },
        sus4:  { name: 'Sus4',            intervals: [0, 5, 7] },
        add9:  { name: 'Add9',            intervals: [0, 4, 7, 2] },
        '6':   { name: 'Major 6th',       intervals: [0, 4, 7, 9] },
        min6:  { name: 'Minor 6th',       intervals: [0, 3, 7, 9] },
        '9':   { name: 'Dominant 9th',    intervals: [0, 4, 7, 10, 2] },
        maj9:  { name: 'Major 9th',       intervals: [0, 4, 7, 11, 2] },
        min9:  { name: 'Minor 9th',       intervals: [0, 3, 7, 10, 2] },
        '11':  { name: 'Dominant 11th',   intervals: [0, 4, 7, 10, 2, 5] },
        min11: { name: 'Minor 11th',      intervals: [0, 3, 7, 10, 2, 5] },
    };

    // Interval quality names (for inversion display)
    const INTERVAL_NAMES = {
        0: 'Root', 1: 'b2', 2: '2nd', 3: 'b3', 4: '3rd', 5: '4th',
        6: 'b5', 7: '5th', 8: '#5', 9: '6th', 10: 'b7', 11: 'maj7',
    };

    // --- Core functions ---

    function noteIndex(name) {
        const normalised = FLAT_TO_SHARP[name] || name;
        const idx = NOTES.indexOf(normalised);
        if (idx === -1) throw new Error(`Unknown note: ${name}`);
        return idx;
    }

    // Note at a given fret on a string with the specified open-string note
    function noteAt(openNote, fret) {
        return NOTES[(noteIndex(openNote) + fret) % 12];
    }

    // Returns array of note names in the chord (root first)
    function getChordNotes(root, chordType) {
        const formula = CHORD_FORMULAS[chordType];
        if (!formula) return [];
        const rootIdx = noteIndex(root);
        return formula.intervals.map(interval => NOTES[(rootIdx + interval) % 12]);
    }

    // Returns every fretboard position where a chord tone appears
    // [{string, fret, note, isRoot, intervalName}]
    function getAllFretboardPositions(chordNotes, tuning, numFrets = 22) {
        const rootNote = chordNotes[0];
        const result = [];
        for (let s = 0; s < tuning.length; s++) {
            for (let f = 0; f <= numFrets; f++) {
                const note = noteAt(tuning[s], f);
                if (chordNotes.includes(note)) {
                    const semitonesFromRoot = (noteIndex(note) - noteIndex(rootNote) + 12) % 12;
                    result.push({
                        string: s,
                        fret: f,
                        note,
                        isRoot: note === rootNote,
                        intervalName: INTERVAL_NAMES[semitonesFromRoot] || '',
                    });
                }
            }
        }
        return result;
    }

    // Returns every fretboard position for all 12 notes (full note map)
    function getAllNotePositions(tuning, numFrets = 22) {
        const result = [];
        for (let s = 0; s < tuning.length; s++) {
            for (let f = 0; f <= numFrets; f++) {
                result.push({ string: s, fret: f, note: noteAt(tuning[s], f) });
            }
        }
        return result;
    }

    // Format chord name for display (e.g. root="C", type="min" → "Cm")
    function formatChordName(root, chordType) {
        const suffixMap = {
            maj: '', min: 'm', '5': '5', '7': '7', maj7: 'maj7', min7: 'm7',
            dim: '°', dim7: '°7', aug: '+', sus2: 'sus2', sus4: 'sus4',
            add9: 'add9', '6': '6', min6: 'm6', '9': '9', maj9: 'maj9',
            min9: 'm9', '11': '11', min11: 'm11',
        };
        return root + (suffixMap[chordType] !== undefined ? suffixMap[chordType] : chordType);
    }

    return {
        NOTES,
        STANDARD_TUNING,
        CHORD_FORMULAS,
        INTERVAL_NAMES,
        noteIndex,
        noteAt,
        getChordNotes,
        getAllFretboardPositions,
        getAllNotePositions,
        formatChordName,
    };
})();
