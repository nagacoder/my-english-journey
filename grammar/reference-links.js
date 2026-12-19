/*
 * Links each quiz explanation to the matching tense page in the
 * "12 tense Bahasa Inggris" reference guide (deep link: #<tense-id>),
 * and adds a "Reference" link to the quiz header.
 *
 * Works with quiz.html, quiz2.html and quiz3.html: it watches
 * #explanationText and reads #tenseTag / #formulaText, so the quiz
 * logic itself does not need to change.
 */
(function () {
    var REF = '../12%20tense%20Bahasa%20Inggris.html';

    var NAMES = {
        'present-simple': 'Simple Present',
        'present-continuous': 'Present Continuous',
        'present-perfect': 'Present Perfect',
        'present-perfect-continuous': 'Present Perfect Continuous',
        'past-simple': 'Simple Past',
        'past-continuous': 'Past Continuous',
        'past-perfect': 'Past Perfect',
        'past-perfect-continuous': 'Past Perfect Continuous',
        'future-simple': 'Simple Future',
        'future-continuous': 'Future Continuous',
        'future-perfect': 'Future Perfect',
        'future-perfect-continuous': 'Future Perfect Continuous'
    };

    // Quiz category (#tenseTag) -> tense page(s) in the guide.
    var CATEGORY = {
        'simple present': ['present-simple'],
        'present continuous': ['present-continuous'],
        'present perfect': ['present-perfect'],
        'present perfect continuous': ['present-perfect-continuous'],
        'simple past': ['past-simple'],
        'past continuous': ['past-continuous'],
        'past perfect': ['past-perfect'],
        'past perfect continuous': ['past-perfect-continuous'],
        'simple future': ['future-simple'],
        'be going to': ['future-simple'],
        // Conditionals: link to the tense used in the if-clause.
        'second conditional': ['past-simple'],
        'third conditional': ['past-perfect'],
        'mixed conditional (past->present)': ['past-perfect'],
        'mixed conditional (present->past)': ['past-simple']
    };

    // Tense names written in explanations, longest first so
    // "past perfect continuous" wins over "past perfect".
    var TEXT = [
        [/present perfect (continuous|progressive)/, 'present-perfect-continuous'],
        [/past perfect (continuous|progressive)/, 'past-perfect-continuous'],
        [/future perfect (continuous|progressive)/, 'future-perfect-continuous'],
        [/present perfect/, 'present-perfect'],
        [/past perfect/, 'past-perfect'],
        [/future perfect/, 'future-perfect'],
        [/present (continuous|progressive)/, 'present-continuous'],
        [/past (continuous|progressive)/, 'past-continuous'],
        [/future (continuous|progressive)/, 'future-continuous'],
        [/(present simple|simple present)/, 'present-simple'],
        [/(past simple|simple past)/, 'past-simple'],
        [/(future simple|simple future)/, 'future-simple']
    ];

    // Formula patterns, used when no tense is named in the text.
    // A null id means "no single tense": link to the overview instead.
    var FORMULA = [
        [/\bwould (have|be|like|appreciate)\b/, null],
        [/had been \+ v-ing/, 'past-perfect-continuous'],
        [/(has|have)(\/have)? been \+ v-ing/, 'present-perfect-continuous'],
        [/\bhad \+ v3/, 'past-perfect'],
        [/\b(has|have|hasn't|haven't)(\/(has|have|hasn't|haven't))? (\+ )?(v3|caused)/, 'present-perfect'],
        [/\b(was|were)(\/were)? \+ v-ing/, 'past-continuous'],
        [/\b(am|is|are)(\/is\/are)? (\+ v-ing|writing)/, 'present-continuous'],
        [/\bwill\b|\bgoing to\b/, 'future-simple'],
        [/past simple|\bv2\b/, 'past-simple'],
        [/present simple/, 'present-simple']
    ];

    function findTenses(category, explanation, formula) {
        var found = [];
        function add(id) { if (id && found.indexOf(id) === -1) found.push(id); }

        var cat = CATEGORY[category.trim().toLowerCase()];
        if (cat) { cat.forEach(add); return found; }

        // Every tense named in the explanation, in reading order
        // (e.g. "Present simple ... becomes past simple" -> both).
        var text = (explanation + ' ' + formula).toLowerCase();
        var hits = [];
        TEXT.forEach(function (rule) {
            var re = new RegExp(rule[0].source, 'g'), m;
            while ((m = re.exec(text))) hits.push({ at: m.index, end: m.index + m[0].length, id: rule[1] });
        });
        // Drop hits contained in a longer one, then keep reading order.
        hits = hits.filter(function (h) {
            return !hits.some(function (o) { return o !== h && o.at <= h.at && o.end >= h.end && (o.end - o.at) > (h.end - h.at); });
        });
        hits.sort(function (a, b) { return a.at - b.at; }).forEach(function (h) { add(h.id); });
        if (found.length) return found;

        var f = formula.toLowerCase();
        for (var i = 0; i < FORMULA.length; i++) {
            if (FORMULA[i][0].test(f)) { add(FORMULA[i][1]); break; }
        }
        return found;
    }

    function makeLink(href, label) {
        var a = document.createElement('a');
        a.href = href;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = label;
        a.style.cssText = 'display:inline-block;margin:4px 8px 0 0;padding:6px 12px;border-radius:15px;' +
            'background:rgba(102,126,234,0.12);color:#667eea;font-weight:600;font-size:0.9em;text-decoration:none;';
        return a;
    }

    function update() {
        var box = document.getElementById('explanation');
        var expl = document.getElementById('explanationText');
        if (!box || !expl) return;

        var wrap = document.getElementById('refLinks');
        if (!wrap) {
            wrap = document.createElement('div');
            wrap.id = 'refLinks';
            wrap.style.marginTop = '10px';
            box.appendChild(wrap);
        }
        wrap.innerHTML = '';
        if (!expl.textContent.trim()) return;

        var tag = document.getElementById('tenseTag');
        var formula = document.getElementById('formulaText');
        var ids = findTenses(tag ? tag.textContent : '', expl.textContent, formula ? formula.textContent : '');

        var title = document.createElement('div');
        title.textContent = '📖 Pelajari di referensi:';
        title.style.cssText = 'font-size:0.85em;color:#666;';
        wrap.appendChild(title);

        if (ids.length) {
            ids.forEach(function (id) { wrap.appendChild(makeLink(REF + '#' + id, NAMES[id] + ' →')); });
        } else {
            wrap.appendChild(makeLink(REF + '#ringkasan', 'Semua 12 tense →'));
        }
    }

    function addHeaderLink() {
        var header = document.querySelector('.header');
        if (!header || document.getElementById('refHeaderLink')) return;
        var a = document.createElement('a');
        a.id = 'refHeaderLink';
        a.href = REF;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = '📖 Reference';
        a.style.cssText = 'display:inline-block;margin-top:12px;padding:6px 16px;border-radius:20px;' +
            'border:1px solid currentColor;color:inherit;font-weight:600;text-decoration:none;opacity:0.9;';
        header.appendChild(a);
    }

    function init() {
        addHeaderLink();
        var expl = document.getElementById('explanationText');
        if (!expl) return;
        new MutationObserver(update).observe(expl, { childList: true, characterData: true, subtree: true });
        update();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
