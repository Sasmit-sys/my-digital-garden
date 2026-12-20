const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'himalayan-geology-tools.html'), 'utf8');
const script = html.match(/<script>\s*\/\/ ============ SECURITY ============([\s\S]*?)<\/script>/)?.[1];

assert.ok(script, 'geology tools script should be present');

function runPageScript(expression, values = {}) {
    const elements = new Map();
    const getElementById = (id) => {
        if (!elements.has(id)) {
            elements.set(id, {
                value: values[id] ?? '',
                textContent: '',
                innerHTML: '',
                style: {},
                classList: { add() {}, remove() {} },
            });
        }
        return elements.get(id);
    };
    const context = {
        document: {
            addEventListener() {},
            getElementById,
            querySelectorAll() { return []; },
        },
        localStorage: { getItem() { return null; }, setItem() {} },
        navigator: {},
        window: {},
        setTimeout() {},
    };
    const result = vm.runInNewContext(`${script}\n${expression}`, context);
    return { result, elements };
}

test('reverse solver handles signed apparent dips and recovers dip direction', () => {
    const { elements } = runPageScript('calcReverse()', {
        r_t1: '0',
        r_a1: '26.5651',
        r_t2: '90',
        r_a2: '-16.1021',
    });

    assert.equal(elements.get('r_true').textContent, 'True Dip: 30.0° / 330°');
});

test('reverse solver accepts a valid zero apparent dip', () => {
    const { elements } = runPageScript('calcReverse()', {
        r_t1: '60',
        r_a1: '0',
        r_t2: '30',
        r_a2: '16.1021',
    });

    assert.equal(elements.get('r_true').textContent, 'True Dip: 30.0° / 330°');
});

test('Siwalik ages are separated and fault presets are labeled illustrative', () => {
    const { result } = runPageScript(
        'JSON.stringify({ages: Object.values(SIWALIK_INFO).map(info => info.age), stdsDipDirection: THRUST_PRESETS.STDS.dipDir})',
    );
    const data = JSON.parse(result);

    assert.deepEqual(data.ages, [
        '~16 to 10 Ma (approximate; Miocene)',
        '~10 to 5 Ma (approximate; Miocene)',
        '~5 to 1 Ma (approximate; Pliocene to Early Pleistocene)',
    ]);
    assert.equal(data.stdsDipDirection, 0);
    assert.match(html, /unvalidated, educational scoring heuristic/);
    assert.match(html, /not a probability or confidence estimate/);
    assert.match(html, /not regional measurements/);
    assert.doesNotMatch(html, /100% Offline/);
});
