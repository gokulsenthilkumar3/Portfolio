/** What the game teaches. Each question belongs to one idea, and each idea to one topic. */
export const TOPICS = {
  basics: 'Basics', text: 'Text and lists', functions: 'Functions', oop: 'OOP', dsa: 'DSA', errors: 'Async and errors', testing: 'Testing', sql: 'SQL',
} as const
export type Topic = keyof typeof TOPICS

type Lesson = { topic: Topic; title: string; text: string }

export const LESSONS = {
  // Basics
  order: { topic: 'basics', title: 'Order of lines', text: 'A program runs from top to bottom, like a recipe. Create a value first, work with it next, and print it last.' },
  types: { topic: 'basics', title: 'Text and numbers', text: 'The text "2" and the number 2 are different things. Decide which one you need, and convert before you combine them.' },
  conditions: { topic: 'basics', title: 'Conditions', text: 'An if asks a question with a yes or no answer. Use == or === to compare, and a single = only to store a value.' },
  loops: { topic: 'basics', title: 'Loops', text: 'A loop repeats lines. Check three things: where it starts, when it stops, and what changes each time. Most loop mistakes are one step too many or too few.' },
  decimals: { topic: 'basics', title: 'Decimals', text: 'Computers store 0.1 as a number that is very close to 0.1, not exactly it. Small errors add up, so check that two decimals are close.' },
  // Text and lists
  text: { topic: 'text', title: 'Working with text', text: 'Text is a row of letters, and the first one is number 0. Ready-made tools such as length, toUpperCase and slicing do the common jobs.' },
  lists: { topic: 'text', title: 'Changing lists', text: 'map changes every item, filter keeps some of them, and reduce turns the whole list into one value.' },
  copies: { topic: 'text', title: 'Same list or a copy', text: 'A name is like a label on a box. Two labels can be on the same box, so a change through one is seen through the other. Make a copy when you need a second box.' },
  dictionary: { topic: 'text', title: 'Dictionaries', text: 'A dictionary stores a value under a key, like a phone book. Asking for a key that is not there needs a plan, such as a starting value.' },
  json: { topic: 'text', title: 'JSON', text: 'JSON is data written as text, so that programs can send it to each other. Parse it into real data before you use it.' },
  patterns: { topic: 'text', title: 'Text patterns', text: 'A regular expression describes what text looks like: \\d is a digit, \\w is a letter or digit, and + means one or more.' },
  // Functions
  functions: { topic: 'functions', title: 'Functions', text: 'A function is a named piece of work. Values go in, and return sends the answer back. Without return, nothing comes back.' },
  scope: { topic: 'functions', title: 'Where a name lives', text: 'A name made inside a function belongs to that function. The same name outside is a different one.' },
  closures: { topic: 'functions', title: 'Closures', text: 'A function remembers the names around the place where it was written, even later. That is how it can keep a private count.' },
  generators: { topic: 'functions', title: 'Generators', text: 'A generator makes its values one at a time and does not store them. It saves memory, but it can be read only once.' },
  decorators: { topic: 'functions', title: 'Decorators', text: 'A decorator wraps a function to add something to it. @name above a function means: pass this function through name first.' },
  // OOP
  classes: { topic: 'oop', title: 'Classes and objects', text: 'A class is the plan of a house, and an object is a house built from it. The constructor runs when an object is made and fills in its own values.' },
  self: { topic: 'oop', title: 'self and this', text: 'self in Python and this in JavaScript mean "the object I am working on". That is how one method can serve many objects.' },
  inheritance: { topic: 'oop', title: 'Inheritance', text: 'A child class gets everything its parent has and can add or replace parts. super calls the version of the parent.' },
  polymorphism: { topic: 'oop', title: 'Polymorphism', text: 'Different objects can answer the same call in their own way. The caller says area() and does not need to know which shape it has.' },
  encapsulation: { topic: 'oop', title: 'Encapsulation', text: 'Keep the inner data of an object private and offer a few safe ways to use it. Then nobody can break it from outside.' },
  abstraction: { topic: 'oop', title: 'Abstraction', text: 'An abstract class lists what every child must be able to do, without saying how. A child that misses one cannot be created.' },
  shared: { topic: 'oop', title: 'Shared by the whole class', text: 'A value on the class is shared by every object. A value on self or this belongs to one object only.' },
  composition: { topic: 'oop', title: 'Composition', text: 'An object can be built from other objects: a car has an engine. This is often simpler than a long family of classes.' },
  // DSA
  stack: { topic: 'dsa', title: 'Stack', text: 'A stack is like a pile of plates: the last one put on is the first one taken off. Undo works like this.' },
  queue: { topic: 'dsa', title: 'Queue', text: 'A queue is like a line at a counter: who comes first is served first.' },
  sets: { topic: 'dsa', title: 'Set', text: 'A set keeps each value only once and finds it very quickly. Use it to remove copies or to remember what you have seen.' },
  search: { topic: 'dsa', title: 'Searching', text: 'A linear search looks at every item. Binary search needs a sorted list, looks in the middle and throws away half each time: 1,000 items need about 10 looks.' },
  hashing: { topic: 'dsa', title: 'Hash map', text: 'A hash map finds a value by its key almost at once. Remembering what you have seen often replaces a loop inside a loop.' },
  pointers: { topic: 'dsa', title: 'Two pointers', text: 'Put one finger at each end and move them towards each other. One pass is enough, with no extra list.' },
  sorting: { topic: 'dsa', title: 'Sorting', text: 'Bubble sort swaps neighbours until all are in order, which is simple but slow. Merge sort joins two sorted halves and stays fast for long lists.' },
  linked: { topic: 'dsa', title: 'Linked list', text: 'Each item holds a value and points to the next one, like a treasure hunt. You start at the first and follow the links until there is none.' },
  cost: { topic: 'dsa', title: 'Big O', text: 'Big O says how the work grows with the data. One loop over n items is O(n). A loop inside a loop is O(n²), so twice the data is four times the work.' },
  recursion: { topic: 'dsa', title: 'Recursion', text: 'A function that calls itself on a smaller problem. It needs a base case, the smallest problem with a known answer, or it never stops.' },
  trees: { topic: 'dsa', title: 'Trees', text: 'A tree has a root with branches, and every branch is a smaller tree. That is why recursion suits it so well.' },
  graphs: { topic: 'dsa', title: 'Graphs', text: 'A graph is a set of points with links, like a city map. Breadth-first search uses a queue and visits near points first. Depth-first search uses a stack.' },
  dynamic: { topic: 'dsa', title: 'Dynamic programming', text: 'Solve small problems once, save the answers, and build the big answer from them. Saving turns very slow code into fast code.' },
  sliding: { topic: 'dsa', title: 'Sliding window', text: 'To check every group of neighbours, add the item that comes in and take away the one that goes out. There is no need to add the whole group again.' },
  heap: { topic: 'dsa', title: 'Heap', text: 'A heap always gives you the smallest item first, without sorting the rest. It is used for priority queues.' },
  // Async and errors
  errors: { topic: 'errors', title: 'Handling errors', text: 'Put the risky lines in try, and say what to do when they fail. Catch only the error you expect, so that real bugs stay visible.' },
  async: { topic: 'errors', title: 'Async code', text: 'Slow work, such as a request, gives a promise: a ticket for a value that comes later. await waits for the value, while other work can go on.' },
  // Testing
  asserts: { topic: 'testing', title: 'Assertions', text: 'A test runs the code and compares the real result with the expected one. If they differ, the test fails and tells you.' },
  edges: { topic: 'testing', title: 'Edge cases', text: 'Most bugs hide at the edges: an empty list, zero, or the exact limit. Test the limit and the values just beside it.' },
  doubles: { topic: 'testing', title: 'Test doubles', text: 'In a test, replace things like email or payments with a fake that only records the calls. The test stays fast and sends nothing.' },
  // SQL
  rows: { topic: 'sql', title: 'Choosing rows', text: 'SELECT names the columns, FROM the table, and WHERE keeps the rows that match. In LIKE, % stands for any text.' },
  counting: { topic: 'sql', title: 'Counting and groups', text: 'COUNT, SUM and AVG turn many rows into one value. GROUP BY does it once for each group, and HAVING keeps only some groups.' },
  sortrows: { topic: 'sql', title: 'Sorting rows', text: 'ORDER BY sorts the result, smallest first. Add DESC for largest first, and LIMIT to keep only the top rows.' },
  joins: { topic: 'sql', title: 'Joins', text: 'A join puts rows of two tables side by side where a column matches. A LEFT JOIN also keeps the rows that have no match.' },
  subquery: { topic: 'sql', title: 'Query inside a query', text: 'A query in brackets runs first, and the outer query uses its answer.' },
  ranking: { topic: 'sql', title: 'Window functions', text: 'OVER lets a function look at other rows while every row stays in the result. It is used for numbering and running totals.' },
} satisfies Record<string, Lesson>
export type Idea = keyof typeof LESSONS

const ERRORS: [RegExp, string][] = [
  [/not defined|before initialization|NameError/, 'The program used a name that does not exist at that moment. Look at where it is created.'],
  [/UnboundLocalError/, 'The name is used inside the function before it gets a value there.'],
  [/super constructor/, 'A child class must call super before it uses this.'],
  [/without 'new'/, 'A class is only the plan. It has to build an object before you can use one, or hand the work to its parent with super.'],
  [/is not a function|no attribute/, 'The program asked for something that this value does not have. Check the spelling and the type.'],
  [/undefined \(|of undefined|of null|NoneType/, 'The value is empty here, so nothing can be read from it.'],
  [/timed out/, 'The loop never ended, so the program was stopped.'],
  [/call stack|recursion/, 'The function kept calling itself and never reached an end.'],
  [/IndentationError|TabError/, 'In Python the spaces at the start of a line matter. A line is in the wrong place or not inside its block.'],
  [/SyntaxError|syntax error|unrecognized token/, 'The computer could not read this line. Something is not written the way the language expects.'],
  [/AssertionError/, 'The check was false, so the test failed.'],
  [/no such column|no such table/, 'The database has no column or table with this name.'],
  [/abstract/, 'The class does not have every method that its parent asks for.'],
  [/aggregate/, 'A function such as COUNT or AVG cannot be used in this place.'],
  [/argument/, 'The function was given too many or too few values.'],
  [/no such function/, 'The database has no function with this name.'],
  [/ValueError/, 'The type is right, but the value cannot be used.'],
  [/TypeError/, 'This action does not work with this type of value.'],
  [/KeyError|IndexError/, 'There is nothing stored at that key or position.'],
]

/** Says in plain words what an error message means. */
export const explainError = (output: string) => ERRORS.find(([pattern]) => pattern.test(output))?.[1]
