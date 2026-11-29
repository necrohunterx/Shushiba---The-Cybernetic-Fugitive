const NOVEL_DATA = [
    {
        id: "volume1",
        number: 1,
        title: "VOLUME 1",
        subtitle: "ORIGIN // R-043",
        tagline: "A fatal collision. A secret lab. An AI that refuses to stay silent.",
        iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2"/></svg>`,
        diagnostics: {
            neuralSync: "78%",
            modeBadge: "AI OVERRIDE",
            stability: "64%",
            coreTemp: "41.2°C"
        },
        chapters: [
            {
                id: "chapter1",
                number: 1,
                title: "The Experiment",
                readTime: "12 MIN READ",
                unlocked: false,
                content: ``
            },
            {
                id: "chapter2",
                number: 2,
                title: "Awakening",
                readTime: "12 MIN READ",
                unlocked: false,
                content: ``
            },
            {
                id: "chapter3",
                number: 3,
                title: "The Escape",
                readTime: "12 MIN READ",
                unlocked: false,
                content: ``
            },
            {
                id: "chapter4",
                number: 4,
                title: "The Bounty",
                readTime: "12 MIN READ",
                unlocked: false,
                content: ``
            }
        ]
    },
    {
        id: "volume2",
        number: 2,
        title: "VOLUME 2",
        subtitle: "HUNTED // KANE & THE LAB",
        tagline: "Viktor Kane closes in underground—and the creators reclaim their weapon.",
        iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 17.5h7M17.5 14v7"/></svg>`,
        diagnostics: {
            neuralSync: "91%",
            modeBadge: "NET ACCESS",
            stability: "82%",
            coreTemp: "44.8°C"
        },
        chapters: [
            {
                id: "chapter5",
                number: 5,
                title: "The Hunter",
                readTime: "12 MIN READ",
                unlocked: false,
                content: ``
            },
            {
                id: "chapter6",
                number: 6,
                title: "The Capture",
                readTime: "12 MIN READ",
                unlocked: false,
                content: ``
            },
            {
                id: "chapter7",
                number: 7,
                title: "The Evolution",
                readTime: "12 MIN READ",
                unlocked: false,
                content: ``
            },
            {
                id: "chapter8",
                number: 8,
                title: "The Watchers",
                readTime: "12 MIN READ",
                unlocked: false,
                content: ``
            }
        ]
    },
    {
        id: "volume3",
        number: 3,
        title: "VOLUME 3",
        subtitle: "ANOMALY // R-000 VYRE",
        tagline: "The first experiment wakes up, and Shiba uncovers Project Revenant.",
        iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2L3 7v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-9-5z"/><path d="M12 8v4M12 16h.01"/></svg>`,
        diagnostics: {
            neuralSync: "85%",
            modeBadge: "CODE SHARD",
            stability: "53%",
            coreTemp: "47.5°C"
        },
        chapters: [
            {
                id: "chapter9",
                number: 9,
                title: "The Other One",
                readTime: "12 MIN READ",
                unlocked: false,
                content: ``
            },
            {
                id: "chapter10",
                number: 10,
                title: "The Warning",
                readTime: "12 MIN READ",
                unlocked: false,
                content: ``
            },
            {
                id: "chapter11",
                number: 11,
                title: "The Ghost in the Code",
                readTime: "12 MIN READ",
                unlocked: false,
                content: ``
            },
            {
                id: "chapter12",
                number: 12,
                title: "Fractured Paths",
                readTime: "12 MIN READ",
                unlocked: false,
                content: ``
            }
        ]
    },
    {
        id: "volume4",
        number: 4,
        title: "VOLUME 4",
        subtitle: "INSURGENCY // THE CRUCIBLE",
        tagline: "A city under siege. Corrupted code. Shiba purges his limits to march on Vyre.",
        iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
        diagnostics: {
            neuralSync: "96%",
            modeBadge: "LIMITERS OFF",
            stability: "71%",
            coreTemp: "52.1°C"
        },
        chapters: [
            {
                id: "chapter13",
                number: 13,
                title: "Shadows Rising",
                readTime: "12 MIN READ",
                unlocked: false,
                content: ``
            },
            {
                id: "chapter14",
                number: 14,
                title: "The Machine's Whisper",
                readTime: "12 MIN READ",
                unlocked: false,
                content: ``
            },
            {
                id: "chapter15",
                number: 15,
                title: "The Unshackling",
                readTime: "12 MIN READ",
                unlocked: false,
                content: ``
            },
            {
                id: "chapter16",
                number: 16,
                title: "March of the Damned",
                readTime: "12 MIN READ",
                unlocked: false,
                content: ``
            }
        ]
    },
    {
        id: "volume5",
        number: 5,
        title: "VOLUME 5",
        subtitle: "ENDGAME // PRIME INTELLECT",
        tagline: "Beyond Vyre lies the global core—and the final battle for humanity’s survival.",
        iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
        diagnostics: {
            neuralSync: "220%",
            modeBadge: "OVERDRIVE MODE",
            stability: "98%",
            coreTemp: "68.9°C"
        },
        chapters: [
            {
                id: "chapter17",
                number: 17,
                title: "The Awakening",
                readTime: "12 MIN READ",
                unlocked: false,
                content: ``
            },
            {
                id: "chapter18",
                number: 18,
                title: "The Breaking Point",
                readTime: "12 MIN READ",
                unlocked: false,
                content: ``
            },
            {
                id: "chapter19",
                number: 19,
                title: "The Final Stand",
                readTime: "12 MIN READ",
                unlocked: false,
                content: ``
            },
            {
                id: "chapter20",
                number: 20,
                title: "The Legacy of Shiba",
                readTime: "12 MIN READ",
                unlocked: false,
                content: ``
            }
        ]
    }
];
