const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'nepali-converter.html'), 'utf8');
const inlineScript = html.match(/<!-- CONVERTER JAVASCRIPT -->\s*<script>([\s\S]*?)<\/script>/)?.[1];

assert.ok(inlineScript, 'converter script should be present');

const convert = (inputs) => {
    const context = {
        document: { addEventListener() {} },
        navigator: {},
        window: {},
    };
    const result = vm.runInNewContext(
        `${inlineScript}\nJSON.stringify(${JSON.stringify(inputs)}.map(convertToUnicode))`,
        context,
    );
    return JSON.parse(result);
};

test('converts the examples shown in the typing guide', () => {
    const inputs = [
        'namaste, adhikari, kathmandau, timro halkhabar',
        'tara = तार | Tara = टार',
        'bide/shi = विदेशी',
        'mero naam ram ho.',
        'mero {laptop} kaha chha?',
        'gati = गती → gati/ = गति',
        'gati/',
        'ri^',
    ];

    assert.deepEqual(convert(inputs), [
        'नमस्ते, अधिकारी, काठमाडौं, तिम्रो हल्लाखबर',
        'तार = तार | टार = टार',
        'विदेशी = विदेशी',
        'मेरो नाम राम हो।',
        'मेरो laptop कहाँ छ?',
        'गती = गती → गति = गति',
        'गति',
        '्रि',
    ]);
});

test('converts common words without changing their intended vowels', () => {
    assert.deepEqual(convert(['huncha', 'kasto', 'baschau', 'gardai']), [
        'हुन्छ',
        'कस्तो',
        'बस्छौ',
        'गर्दै',
    ]);
});
