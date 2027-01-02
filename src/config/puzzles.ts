/**
 * Questions for Commit City, the game on the 404 page.
 *
 * Outputs and errors are never typed here. After any change run `npm run puzzles`:
 * it runs every possible answer for real and saves what came out in puzzle-results.ts.
 *
 * fill    `___` in the code is replaced by one of the options.
 * order   the pieces are listed in a working order and shown mixed up.
 * output  the options are possible outputs.
 * bug     `answer` is the line to change and `fix` is the line that repairs it.
 */
export type Puzzle = {
  id: string
  level: 1 | 2 | 3
  lang: 'JavaScript' | 'Python' | 'SQL'
  kind: 'fill' | 'order' | 'output' | 'bug'
  ask: string
  code: string[]
  options?: string[]
  /** Right option or line, counted from 0. Not used for `order`: any order that works is right. */
  answer?: number
  fix?: string
  /** Shown after the right answer. */
  why: string
}

export const LEVELS = { 1: 'Beginner', 2: 'Intermediate', 3: 'Advanced' } as const

/** The tables every SQL question uses. */
export const SQL_TABLES = `CREATE TABLE users (id INTEGER, name TEXT);
INSERT INTO users VALUES (1, 'Asha'), (2, 'Ravi'), (3, 'Meena');
CREATE TABLE bugs (id INTEGER, title TEXT, status TEXT, priority INTEGER, owner_id INTEGER);
INSERT INTO bugs VALUES (1, 'Login fails', 'open', 3, 1), (2, 'Slow search', 'closed', 1, 1), (3, 'Wrong total', 'open', 2, 2);`

export const puzzles: Puzzle[] = [
  // ─── Beginner ─────────────────────────────────────────────
  { id: 'js-total', level: 1, lang: 'JavaScript', kind: 'order', ask: 'Put the lines in order to print the total of two prices.',
    code: ['const prices = [40, 60];', 'const total = prices[0] + prices[1];', 'console.log(total);'],
    why: 'A const can only be used after the line that creates it.' },
  { id: 'js-plus', level: 1, lang: 'JavaScript', kind: 'output', ask: 'What does this print?',
    code: ['console.log(1 + "2");'], options: ['12', '3', 'NaN'], answer: 0,
    why: 'When one side of + is text, JavaScript joins them as text.' },
  { id: 'js-length', level: 1, lang: 'JavaScript', kind: 'fill', ask: 'Print how many letters the word has.',
    code: ['const word = "testing";', 'console.log(word.___);'], options: ['size', 'length', 'count()'], answer: 1,
    why: 'Text and arrays have length. A missing property gives undefined, and calling it gives an error.' },
  { id: 'js-upper', level: 1, lang: 'JavaScript', kind: 'bug', ask: 'This should print ASHA. Which line is wrong?',
    code: ['const names = ["Asha", "Ravi"];', 'const first = names[0];', 'console.log(first.toUppercase());'], answer: 2, fix: 'console.log(first.toUpperCase());',
    why: 'Names are case sensitive: it is toUpperCase, with a capital C.' },
  { id: 'js-loop', level: 1, lang: 'JavaScript', kind: 'fill', ask: 'Print the numbers 0, 1 and 2.',
    code: ['for (let i = 0; ___; i++) {', '  console.log(i);', '}'], options: ['i <= 3', 'i > 3', 'i < 3'], answer: 2,
    why: 'The loop runs while the condition is true. With <= it runs once too often.' },
  { id: 'py-greet', level: 1, lang: 'Python', kind: 'order', ask: 'Put the lines in order to greet Ravi.',
    code: ['name = "Ravi"', 'greeting = "Hello " + name', 'print(greeting)'],
    why: 'Python runs from top to bottom, so a name must exist before it is used.' },
  { id: 'py-age', level: 1, lang: 'Python', kind: 'bug', ask: 'This should print Age: 25. Which line is wrong?',
    code: ['age = 25', 'label = "Age: "', 'print(label + age)'], answer: 2, fix: 'print(label + str(age))',
    why: 'Python does not join text and a number. Turn the number into text first.' },
  { id: 'py-range', level: 1, lang: 'Python', kind: 'output', ask: 'What does this print?',
    code: ['print(list(range(3)))'], options: ['[1, 2, 3]', '[0, 1, 2, 3]', '[0, 1, 2]'], answer: 2,
    why: 'range starts at 0 and stops before the number you give it.' },
  { id: 'py-pass', level: 1, lang: 'Python', kind: 'fill', ask: 'Print Pass when the marks are 35 or more.',
    code: ['marks = 72', 'if ___:', '    print("Pass")'], options: ['marks => 35', 'marks >= 35', 'marks = 35'], answer: 1,
    why: 'The comparison is written >=. A single = gives a value and does not compare.' },
  { id: 'py-double', level: 1, lang: 'Python', kind: 'order', ask: 'Write a function that doubles a number, then use it.',
    code: ['def double(n):', '    return n * 2', 'print(double(21))'],
    why: 'The indented line belongs to the function above it.' },
  { id: 'sql-where', level: 1, lang: 'SQL', kind: 'fill', ask: 'List only the open bugs.',
    code: ['SELECT title FROM bugs', "___ status = 'open';"], options: ['IF', 'WHEN', 'WHERE'], answer: 2,
    why: 'WHERE keeps the rows that match.' },
  { id: 'sql-count', level: 1, lang: 'SQL', kind: 'fill', ask: 'Count all the bugs.',
    code: ['SELECT ___ FROM bugs;'], options: ['COUNT(*)', 'SUM(*)', 'LENGTH(*)'], answer: 0,
    why: 'COUNT(*) counts rows. SUM adds up the values of one column.' },

  // ─── Intermediate ─────────────────────────────────────────
  { id: 'js-map', level: 2, lang: 'JavaScript', kind: 'bug', ask: 'This should print [ 2, 4, 6 ]. Which line is wrong?',
    code: ['const numbers = [1, 2, 3];', 'const doubled = numbers.map((n) => { n * 2; });', 'console.log(doubled);'], answer: 1, fix: 'const doubled = numbers.map((n) => n * 2);',
    why: 'With curly brackets an arrow function needs return. Without it, every item is undefined.' },
  { id: 'js-sort', level: 2, lang: 'JavaScript', kind: 'output', ask: 'What does this print?',
    code: ['console.log([10, 9, 1].sort());'], options: ['[ 1, 9, 10 ]', '[ 1, 10, 9 ]', '[ 10, 9, 1 ]'], answer: 1,
    why: 'sort compares items as text unless you pass a function such as (a, b) => a - b.' },
  { id: 'js-failed', level: 2, lang: 'JavaScript', kind: 'fill', ask: 'Print the names of the tests that failed.',
    code: ['const tests = [{ name: "login", passed: true }, { name: "search", passed: false }];', 'const failed = tests.filter((test) => ___);', 'console.log(failed.map((test) => test.name));'],
    options: ['test.passed = false', 'test.failed', '!test.passed'], answer: 2,
    why: 'filter keeps an item when the function gives true. A single = changes the data instead of checking it.' },
  { id: 'js-copy', level: 2, lang: 'JavaScript', kind: 'output', ask: 'What does this print?',
    code: ['const first = [1];', 'const second = first;', 'second.push(2);', 'console.log(first.length);'], options: ['1', '2', 'undefined'], answer: 1,
    why: 'Both names point to the same array. Use [...first] to make a copy.' },
  { id: 'js-reduce', level: 2, lang: 'JavaScript', kind: 'fill', ask: 'Add up all the numbers.',
    code: ['const sum = [5, 10, 15].reduce((total, n) => ___, 0);', 'console.log(sum);'], options: ['total + n', 'total + 1', 'n'], answer: 0,
    why: 'What the function returns becomes total for the next item.' },
  { id: 'js-json', level: 2, lang: 'JavaScript', kind: 'order', ask: 'Read the JSON answer and print the result.',
    code: ['const text = \'{"ok": true}\';', 'const data = JSON.parse(text);', 'const result = data.ok ? "passed" : "failed";', 'console.log(result);'],
    why: 'An API answer arrives as text. Parse it before you read its fields.' },
  { id: 'py-slice', level: 2, lang: 'Python', kind: 'output', ask: 'What does this print?',
    code: ['print("testing"[1:4])'], options: ['est', 'test', 'esti'], answer: 0,
    why: 'Counting starts at 0, and the end position is left out.' },
  { id: 'py-count', level: 2, lang: 'Python', kind: 'fill', ask: 'Count how often each word appears.',
    code: ['counts = {}', 'for word in ["bug", "fix", "bug"]:', '    counts[word] = ___', 'print(counts)'], options: ['counts[word] + 1', 'counts.get(word) + 1', 'counts.get(word, 0) + 1'], answer: 2,
    why: 'The first time a word appears it is not in the dictionary yet, so get needs a starting value.' },
  { id: 'py-total', level: 2, lang: 'Python', kind: 'order', ask: 'Add up the numbers in a loop.',
    code: ['total = 0', 'for n in [3, 4, 5]:', '    total += n', 'print(total)'],
    why: 'Create the total before the loop and print it after the loop.' },
  { id: 'py-sum', level: 2, lang: 'Python', kind: 'bug', ask: 'This should print 11. Which line is wrong?',
    code: ['values = ["4", "7"]', 'total = sum(values)', 'print(total)'], answer: 1, fix: 'total = sum(int(value) for value in values)',
    why: 'Values from a form or a file are text. Turn them into numbers before adding.' },
  { id: 'py-float', level: 2, lang: 'Python', kind: 'bug', ask: 'This should print True. Which line is wrong?',
    code: ['total = 0.1 + 0.2', 'same = total == 0.3', 'print(same)'], answer: 1, fix: 'same = abs(total - 0.3) < 0.000001',
    why: 'Decimals are stored with a tiny error. Check that they are close, not equal.' },
  { id: 'sql-top', level: 2, lang: 'SQL', kind: 'fill', ask: 'Show the bug with the highest priority number.',
    code: ['SELECT title FROM bugs', 'ORDER BY priority ___', 'LIMIT 1;'], options: ['ASC', 'DESC', 'TOP'], answer: 1,
    why: 'DESC puts the largest first, and LIMIT 1 keeps only that row.' },
  { id: 'sql-join', level: 2, lang: 'SQL', kind: 'fill', ask: 'Show each bug with the name of its owner.',
    code: ['SELECT bugs.title, users.name', 'FROM bugs JOIN users', '___;'], options: ['ON bugs.title = users.name', 'ON bugs.owner = users.id', 'ON bugs.owner_id = users.id'], answer: 2,
    why: 'A join needs the two columns that hold the same value in both tables.' },
  { id: 'sql-group', level: 2, lang: 'SQL', kind: 'fill', ask: 'Count the bugs for each status.',
    code: ['SELECT status, COUNT(*) FROM bugs', '___ status;'], options: ['GROUP BY', 'ORDER BY', 'SORT BY'], answer: 0,
    why: 'GROUP BY makes one row for each status. ORDER BY only sorts.' },

  // ─── Advanced ─────────────────────────────────────────────
  { id: 'js-loop-order', level: 3, lang: 'JavaScript', kind: 'output', ask: 'In which order do the letters print?',
    code: ['console.log("A");', 'setTimeout(() => console.log("B"), 0);', 'Promise.resolve().then(() => console.log("C"));', 'console.log("D");'], options: ['A\nB\nC\nD', 'A\nD\nB\nC', 'A\nD\nC\nB'], answer: 2,
    why: 'Normal code runs first, then promises, then timers.' },
  { id: 'js-await', level: 3, lang: 'JavaScript', kind: 'fill', ask: 'Print the name of the user.',
    code: ['const getUser = async () => ({ name: "Asha" });', 'const user = ___;', 'console.log(user.name);'], options: ['getUser()', 'await getUser()', 'getUser'], answer: 1,
    why: 'An async function gives a promise. await waits for the value inside it.' },
  { id: 'js-var', level: 3, lang: 'JavaScript', kind: 'output', ask: 'What does this print?',
    code: ['const jobs = [];', 'for (var i = 0; i < 3; i++) jobs.push(() => i);', 'console.log(jobs.map((job) => job()));'], options: ['[ 0, 1, 2 ]', '[ 3, 3, 3 ]', '[ 2, 2, 2 ]'], answer: 1,
    why: 'var makes one shared i, which is 3 when the jobs run. let makes a new one each time.' },
  { id: 'js-nan', level: 3, lang: 'JavaScript', kind: 'output', ask: 'What does this print?',
    code: ['console.log([NaN].includes(NaN), [NaN].indexOf(NaN));'], options: ['true -1', 'true 0', 'false -1'], answer: 0,
    why: 'NaN is not equal to itself. indexOf uses ===, but includes treats NaN as a match.' },
  { id: 'js-wait', level: 3, lang: 'JavaScript', kind: 'order', ask: 'Print start, wait a moment, then print end.',
    code: ['const wait = (ms) => new Promise((done) => setTimeout(done, ms));', 'console.log("start");', 'await wait(10);', 'console.log("end");'],
    why: 'await holds back the lines after it until the promise is done.' },
  { id: 'js-this', level: 3, lang: 'JavaScript', kind: 'bug', ask: 'This should print 1. Which line is wrong?',
    code: ['const counter = {', '  count: 0,', '  add: () => { this.count += 1; },', '};', 'counter.add();', 'console.log(counter.count);'], answer: 2, fix: '  add() { this.count += 1; },',
    why: 'An arrow function has no this of its own, so it never reaches the counter.' },
  { id: 'py-default', level: 3, lang: 'Python', kind: 'output', ask: 'What does this print?',
    code: ['def add(item, items=[]):', '    items.append(item)', '    return items', 'add(1)', 'print(add(2))'], options: ['[2]', '[1]', '[1, 2]'], answer: 2,
    why: 'The default list is made once and kept between calls. Use None and create the list inside.' },
  { id: 'py-generator', level: 3, lang: 'Python', kind: 'output', ask: 'What does this print?',
    code: ['squares = (n * n for n in range(3))', 'print(sum(squares))', 'print(sum(squares))'], options: ['5\n5', '5\n0', '14\n14'], answer: 1,
    why: 'A generator can be read only once. The second sum finds nothing left.' },
  { id: 'py-decorator', level: 3, lang: 'Python', kind: 'order', ask: 'Use a decorator so that hello gives HI.',
    code: ['def shout(func):\n    return lambda: func().upper()', '@shout', 'def hello(): return "hi"', 'print(hello())'],
    why: 'The decorator must exist first, and it sits directly above the function it changes.' },
  { id: 'py-grid', level: 3, lang: 'Python', kind: 'output', ask: 'What does this print?',
    code: ['grid = [[0] * 2] * 2', 'grid[0][0] = 1', 'print(grid)'], options: ['[[1, 0], [0, 0]]', '[[1, 1], [0, 0]]', '[[1, 0], [1, 0]]'], answer: 2,
    why: '* 2 repeats the same inner list, so both rows change together.' },
  { id: 'py-suppress', level: 3, lang: 'Python', kind: 'fill', ask: 'Ignore only the error that int("x") raises, then carry on.',
    code: ['from contextlib import suppress', 'with suppress(___):', '    int("x")', 'print("still running")'], options: ['TypeError', 'ValueError', 'KeyError'], answer: 1,
    why: 'The type is right (text) but its value is not a number, so it is a ValueError.' },
  { id: 'sql-having', level: 3, lang: 'SQL', kind: 'fill', ask: 'Show the owners who have more than one bug.',
    code: ['SELECT owner_id, COUNT(*) FROM bugs', 'GROUP BY owner_id', '___ COUNT(*) > 1;'], options: ['WHERE', 'HAVING', 'AND'], answer: 1,
    why: 'WHERE checks rows before they are grouped. HAVING checks the groups.' },
  { id: 'sql-missing', level: 3, lang: 'SQL', kind: 'fill', ask: 'Find the users who own no bugs.',
    code: ['SELECT users.name FROM users', 'LEFT JOIN bugs ON bugs.owner_id = users.id', 'WHERE ___;'], options: ['bugs.id = NULL', 'users.id IS NULL', 'bugs.id IS NULL'], answer: 2,
    why: 'Nothing is ever equal to NULL, so it needs IS NULL.' },
  { id: 'sql-window', level: 3, lang: 'SQL', kind: 'fill', ask: 'Number the bugs from the highest priority down.',
    code: ['SELECT ___ OVER (ORDER BY priority DESC), title', 'FROM bugs;'], options: ['ROW_NUMBER()', 'ROW_COUNT()', 'SUM(title)'], answer: 0,
    why: 'ROW_NUMBER is a window function: it numbers the rows without grouping them.' },
]
