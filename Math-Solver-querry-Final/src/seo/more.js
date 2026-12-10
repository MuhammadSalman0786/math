// Extra sections for the calculators that already had a page: more worked examples, common mistakes
// and FAQs, plus what the "Try this example" buttons put into the calculator. The original text stays
// in content.js and guides.js. "try" is checked against the solver by scripts/check-seo.js
// ("tex" is its exact answer).
const solveAge = require('../controllers/ageSolver');
const REVIEWED = '2026-12-10';

const longDate = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
// an age worked out by the calculator itself, so the page always agrees with it
function ageExample(title, dob, words) {
  const r = solveAge(dob);
  const [y, m, d] = r.answer.match(/\d+/g).map(Number);
  const days = (r.steps[3].katex.match(/[\d,]{3,}/) || [''])[0];
  const now = new Date();
  return {
    title, q: `How old is someone born on ${words} today, ${longDate(now)}?`,
    steps: [`Count the full years up to the last birthday: ${y}.`, `Count the full months since that birthday: ${m}.`, `Count the days left over: ${d}.`, `Counting every day since birth, including the extra day in each leap year, gives ${days} days.`],
    a: `${y} years, ${m} months and ${d} days`, try: dob
  };
}

const MORE = {
  expression: {
    tries: ['\\int xe^x\\,dx'],
    examples: [
      { title: 'Order of operations (BODMAS or PEMDAS)', q: 'Work out 2 + 3 × (8 − 2)² ÷ 9', steps: ['Brackets first: 8 − 2 = 6.', 'Powers next: 6² = 36.', 'Multiply and divide from left to right: 3 × 36 = 108, then 108 ÷ 9 = 12.', 'Add last: 2 + 12 = 14.'], a: '14', tex: '14', try: '2+3\\times\\left(8-2\\right)^2\\div9' },
      { title: 'A linear equation', q: 'Solve 3x + 7 = 22', steps: ['Take 7 from both sides: 3x = 15.', 'Divide both sides by 3: x = 5.', 'Check: 3 × 5 + 7 = 22.'], a: 'x = 5', tex: 'x = 5', try: '3x+7=22' },
      { title: 'A derivative with two rules', q: 'Differentiate x² sin(3x)', steps: ['It is a product, so use (uv)′ = u′v + uv′ with u = x² and v = sin(3x).', 'u′ = 2x, and the chain rule gives v′ = 3 cos(3x).', 'Put the parts together.'], a: '2x sin(3x) + 3x² cos(3x)', tex: "f'(x) = 2x \\sin\\left(3x\\right) + 3x^{2} \\cos\\left(3x\\right)", try: '\\frac{d}{dx}\\left(x^2\\sin\\left(3x\\right)\\right)' }
    ],
    mistakes: [
      '<strong>Leaving out brackets.</strong> <code>1/x+2</code> means (1/x) + 2. For 1 over (x + 2), type <code>1/(x+2)</code>.',
      '<strong>Squaring a negative number without brackets.</strong> −3² is −9, but (−3)² is 9.',
      '<strong>Leaving out the instruction.</strong> "x² − 9" on its own is just an expression. Write "factor x² − 9" or "x² − 9 = 0" to say what you want.'
    ],
    faqs: [
      { q: 'Is there a calculator for one topic only?', a: 'Yes. There are separate pages for derivatives, integrals, limits, systems of equations, inequalities, factoring, simplifying, fractions, logarithms, trigonometry and Laplace transforms. Each one uses the same solver and adds the rules, examples and common mistakes of that topic.' }
    ]
  },
  induction: {
    examples: [
      { title: 'A sum formula', q: 'Prove that 1 + 2 + 3 + … + n = n(n + 1)/2', steps: ['Base case, n = 1: the left side is 1 and the right side is 1 × 2 / 2 = 1.', 'Hypothesis: assume 1 + 2 + … + k = k(k + 1)/2.', 'Inductive step: add k + 1 to both sides. The right side is k(k + 1)/2 + (k + 1) = (k + 1)(k + 2)/2.', 'This is the formula with n = k + 1, so the proof is complete.'], a: 'True for all n ≥ 1', tex: '\\text{Proved by induction for all } n \\ge 1', try: '1+2+3+\\cdots+n=\\frac{n(n+1)}{2}' },
      { title: 'A divisibility statement', q: 'Prove that 7ⁿ − 1 is divisible by 6', steps: ['Base case, n = 1: 7 − 1 = 6, which is divisible by 6.', 'Hypothesis: assume 7ᵏ − 1 = 6q for some whole number q.', 'Inductive step: 7ᵏ⁺¹ − 1 = 7(7ᵏ − 1) + 6 = 7 × 6q + 6.', 'Both parts are multiples of 6, so 7ᵏ⁺¹ − 1 is too.'], a: 'True for all n ≥ 1', tex: '\\text{Proved by induction for all } n \\ge 1', try: '7^n-1\\text{ is divisible by }6' },
      { title: 'A geometric sum', q: 'Prove that 1 + 2 + 4 + … + 2ⁿ⁻¹ = 2ⁿ − 1', steps: ['Base case, n = 1: the left side is 1 and the right side is 2 − 1 = 1.', 'Hypothesis: assume the sum of the first k terms is 2ᵏ − 1.', 'Inductive step: the next term is 2ᵏ, so the new sum is 2ᵏ − 1 + 2ᵏ = 2 × 2ᵏ − 1 = 2ᵏ⁺¹ − 1.'], a: 'True for all n ≥ 1', tex: '\\text{Proved by induction for all } n \\ge 1', try: '1+2+4+\\cdots+2^{n-1}=2^n-1' }
    ],
    mistakes: [
      '<strong>Skipping the base case.</strong> Without it the proof has no starting point, and a false statement can look proved.',
      '<strong>Not using the hypothesis.</strong> If P(k) never appears in the inductive step, the argument is not induction.',
      '<strong>Adding the wrong term.</strong> The next term is the general term with n replaced by k + 1. For 1 + 3 + 5 + … + (2n − 1) it is 2(k + 1) − 1 = 2k + 1.',
      '<strong>Assuming what you want to prove.</strong> You may assume P(k), never P(k + 1).'
    ],
    faqs: [
      { q: 'Does the base case have to be n = 1?', a: 'No. Use the first value for which the statement is claimed. Some statements start at n = 0 or at a larger number such as n = 4. Induction then proves the statement from that value upwards.' }
    ]
  },
  quadratic: {
    tries: ['1,-5,6', '1,-6,9', '1,2,5', '2,3,-1'],
    examples: [
      { title: 'No constant term', q: 'Solve 3x² − 12x = 0', steps: ['a = 3, b = −12, c = 0.', 'Take out the common factor: 3x(x − 4) = 0.', 'One of the factors must be 0, so x = 0 or x − 4 = 0.', 'Do not divide both sides by x, because that loses the root x = 0.'], a: 'x = 4 or x = 0', tex: 'x_1 = 4, \\quad x_2 = 0', try: '3,-12,0' },
      { title: 'No x term', q: 'Solve 4x² − 25 = 0', steps: ['a = 4, b = 0, c = −25.', 'This is a difference of squares: (2x − 5)(2x + 5) = 0.', 'So 2x = 5 or 2x = −5.'], a: 'x = 5/2 or x = −5/2', tex: 'x_1 = \\frac{5}{2}, \\quad x_2 = -\\frac{5}{2}', try: '4,0,-25' }
    ],
    mistakes: [
      '<strong>Not setting the equation to 0.</strong> For x² − 5x = −6, move the −6 over first, so that c = 6.',
      '<strong>Losing the sign of b.</strong> If b = −5, then −b = 5, and b² = 25, not −25.',
      '<strong>Dividing only part of the top.</strong> The whole of −b ± √(b² − 4ac) is divided by 2a, not just the root.',
      '<strong>Forgetting the ±.</strong> It gives two roots unless the discriminant is 0.'
    ],
    faqs: [
      { q: 'What are the sum and the product of the roots?', a: 'For ax² + bx + c = 0 the roots add up to −b/a and multiply to c/a. For x² − 5x + 6 = 0 the sum is 5 and the product is 6, which matches the roots 2 and 3. It is a quick way to check an answer.' },
      { q: 'Should I factor or use the quadratic formula?', a: 'Factor when the numbers are small and you can see the factors quickly. The formula works for every quadratic, so use it when the discriminant is not a perfect square.' }
    ]
  },
  lcm: {
    tries: ['12, 18, 30', null],
    examples: [
      { title: 'LCM of 24 and 36 from the GCF', q: 'Find the LCM of 24 and 36', steps: ['The GCF of 24 and 36 is 12.', 'Multiply the numbers: 24 × 36 = 864.', 'Divide by the GCF: 864 ÷ 12 = 72.', 'Check: 72 = 3 × 24 and 72 = 2 × 36.'], a: 'LCM = 72', tex: '\\text{LCM} = 72', try: '24, 36' },
      { title: 'A word problem: when do the bells ring together?', q: 'Three bells ring every 8, 12 and 15 minutes. They ring together now. When do they next ring together?', steps: ['They ring together after a common multiple of 8, 12 and 15 minutes, and the first time is the LCM.', '8 = 2³, 12 = 2² × 3, 15 = 3 × 5.', 'LCM = 2³ × 3 × 5 = 120.'], a: '120 minutes, or 2 hours', tex: '\\text{LCM} = 120', try: '8, 12, 15' }
    ],
    mistakes: [
      '<strong>Multiplying the numbers and stopping.</strong> 24 × 36 = 864 is a common multiple, but it is not the least one. The product is the LCM only when the numbers are co-prime, such as 7 and 9.',
      '<strong>Using the lowest powers.</strong> The lowest powers of shared primes give the GCF. For the LCM take the highest power of every prime.',
      '<strong>Leaving out a prime.</strong> A prime that appears in only one of the numbers still belongs in the LCM.'
    ],
    faqs: [
      { q: 'What is the LCM of two prime numbers?', a: 'Their product, because two different primes share no factor except 1. The LCM of 5 and 7 is 35.' },
      { q: 'Can the LCM be smaller than one of the numbers?', a: 'No. It has to be a multiple of each number, so it is at least as large as the largest one. If the largest number is already a multiple of the others, it is the LCM: the LCM of 4, 6 and 12 is 12.' }
    ]
  },
  gcf: {
    tries: ['84, 126', '84, 126'],
    examples: [
      { title: 'Equal groups: a word problem', q: 'You have 24 pens, 36 pencils and 60 stickers. What is the largest number of identical gift bags you can make with nothing left over?', steps: ['The number of bags must divide 24, 36 and 60, so you need the GCF.', '24 = 2³ × 3, 36 = 2² × 3², 60 = 2² × 3 × 5.', 'Shared primes with the lowest powers: 2² × 3 = 12.', 'Each bag gets 24 ÷ 12 = 2 pens, 36 ÷ 12 = 3 pencils and 60 ÷ 12 = 5 stickers.'], a: '12 bags', tex: '\\text{GCF} = 12', try: '24, 36, 60' },
      { title: 'Simplifying a fraction with the GCF', q: 'Write 105/252 in its simplest form', steps: ['252 = 2 × 105 + 42, then 105 = 2 × 42 + 21, then 42 = 2 × 21 + 0.', 'The last non-zero remainder is 21, so the GCF is 21.', 'Divide the top and bottom by 21: 105 ÷ 21 = 5 and 252 ÷ 21 = 12.'], a: 'The GCF is 21, so the fraction is 5/12', tex: '\\text{GCF} = 21', try: '252, 105' }
    ],
    mistakes: [
      '<strong>Stopping at a common factor that is not the greatest.</strong> 6 divides both 84 and 126, but 42 does too.',
      '<strong>Using the highest powers.</strong> The highest powers give the LCM. For the GCF take the lowest power of each shared prime.',
      '<strong>Including a prime that is not in every number.</strong> With three numbers, a prime has to divide all three.'
    ],
    faqs: [
      { q: 'What is the GCF of two numbers when one divides the other?', a: 'It is the smaller number. For example, 12 divides 36 exactly, so the GCF of 12 and 36 is 12.' }
    ]
  },
  percentage: {
    tries: ['of|15|80', 'whatpercent|30|120', 'change|50|65', null, 'decrease|30|15'],
    examples: [
      { title: 'A percentage with a decimal', q: 'What is 12.5% of 240?', steps: ['12.5% = 12.5 / 100 = 0.125.', '0.125 × 240 = 30.', 'Check: 12.5% is one eighth, and 240 ÷ 8 = 30.'], a: '30', tex: '30', try: 'of|12.5|240' },
      { title: 'A percentage decrease', q: 'A phone battery drops from 80% to 68% of its capacity. What is the percentage change?', steps: ['Difference: 68 − 80 = −12.', 'Divide by the starting value: −12 / 80 = −0.15.', 'Multiply by 100: −15%. The minus sign means a decrease.', 'The drop is 12 percentage points, but 15 percent of the starting value.'], a: '15% decrease', tex: '15\\% \\text{ decrease}', try: 'change|80|68' }
    ],
    mistakes: [
      '<strong>Dividing by the new value.</strong> Percentage change always compares with the original value.',
      '<strong>Adding percentages that follow each other.</strong> A 10% rise and then another 10% rise is 1.1 × 1.1 = 1.21, a rise of 21%, not 20%.',
      '<strong>Expecting a rise and an equal fall to cancel.</strong> 100 increased by 20% is 120, and 120 decreased by 20% is 96.',
      '<strong>Mixing up percent and percentage points.</strong> Going from 4% to 6% is 2 percentage points, but a 50% increase.'
    ],
    faqs: [
      { q: 'How do I find the original price before a discount?', a: 'Divide the sale price by the multiplier. If an item costs $60 after 25% off, the original price was 60 ÷ 0.75 = $80. Taking 25% of the sale price and adding it back gives the wrong answer.' }
    ]
  },
  proportion: {
    examples: [
      { title: 'The unknown in the last position', q: 'Solve 4/8 = 6/x', steps: ['The cross products are equal: 4 × x = 8 × 6.', 'So 4x = 48.', 'Divide by 4: x = 12.', 'Check: 4/8 and 6/12 are both 1/2.'], a: 'x = 12', tex: 'x = 12', try: '4|8|6|x' },
      { title: 'A recipe', q: 'A recipe uses 5 eggs for 2.5 cups of milk. How much milk goes with 8 eggs?', steps: ['Keep the same order on both sides, eggs over milk: 5/2.5 = 8/x.', 'Cross-multiply: 5 × x = 2.5 × 8 = 20.', 'Divide by 5: x = 4.'], a: '4 cups of milk', tex: 'x = 4', try: '5|2.5|8|x' },
      { title: 'A map scale', q: 'A map has a scale of 1 : 50,000. What real distance is 3 cm on the map?', steps: ['Write map over real: 1/50000 = 3/x.', 'Cross-multiply: 1 × x = 50000 × 3 = 150000.', '150,000 cm = 1,500 m = 1.5 km.'], a: 'x = 150000 cm, which is 1.5 km', tex: 'x = 150000', try: '1|50000|3|x' }
    ],
    mistakes: [
      '<strong>Mixing the order of the ratios.</strong> If the left side is eggs over milk, the right side must be eggs over milk too.',
      '<strong>Mixing units.</strong> Change minutes to hours, or centimetres to metres, before you write the ratio.',
      '<strong>Multiplying straight across.</strong> In A/B = C/D the equal products are A × D and B × C, not A × C and B × D.',
      '<strong>Using a proportion for an inverse relationship.</strong> If more workers take less time, the product stays constant, not the ratio.'
    ],
    faqs: [
      { q: 'What is the difference between a ratio and a proportion?', a: 'A ratio compares two amounts, such as 2 : 3. A proportion is an equation that says two ratios are equal, such as 2/3 = 8/12.' },
      { q: 'What is a direct proportion?', a: 'Two quantities are in direct proportion when their ratio stays the same: if one doubles, the other doubles. The cost of apples and their weight is a common example.' }
    ]
  },
  age: {
    get examples() {
      return [
        ageExample('A birthday in the middle of a month', '1995-08-15', '15 August 1995'),
        ageExample('A leap day birthday', '2000-02-29', '29 February 2000')
      ];
    },
    mistakes: [
      '<strong>Subtracting only the years.</strong> If this year\'s birthday has not come yet, the answer is one year too high.',
      '<strong>Treating every month as 30 days.</strong> Months have 28 to 31 days, so an exact age uses the real calendar.',
      '<strong>Reading the date in the wrong order.</strong> 2/10/1988 is 10 February in the US and 2 October in the UK, India and Pakistan.',
      '<strong>Dividing the total days by 365.</strong> This ignores leap years. After 40 years the error is about 10 days.'
    ],
    faqs: [
      { q: 'When do people born on 29 February have their birthday in other years?', a: 'The calendar has no 29 February in a common year, so most people celebrate on 28 February or 1 March. Laws differ between countries on which day counts, so check locally if it matters for a legal age.' }
    ]
  },
  acdc: {
    examples: [
      { title: 'UK or Indian mains with a bridge rectifier', q: 'What average DC voltage does 230 V RMS give with a full-wave bridge rectifier?', steps: ['Peak voltage: 230 × √2 ≈ 325.27 V.', 'Full-wave average: 2 × 325.27 / π ≈ 207.07 V.'], a: 'About 207.07 V', tex: 'V_{DC} = 207.0728 V', try: '230|rms_to_dc|full_wave' },
      { title: 'US mains with a half-wave rectifier', q: 'What average DC voltage does 120 V RMS give with a single diode?', steps: ['Peak voltage: 120 × √2 ≈ 169.71 V.', 'Half-wave average: 169.71 / π ≈ 54.02 V.', 'This is half of the full-wave value, because one diode passes only every other half cycle.'], a: 'About 54.02 V', tex: 'V_{DC} = 54.0190 V', try: '120|rms_to_dc|half_wave' },
      { title: 'A 12 V transformer', q: 'What average DC voltage does a 12 V RMS transformer give with a full-wave bridge?', steps: ['Peak voltage: 12 × √2 ≈ 16.97 V.', 'Full-wave average: 2 × 16.97 / π ≈ 10.80 V for ideal diodes.', 'In a real bridge, two silicon diodes conduct at a time and take about 1.4 V from the peak. The average falls to roughly 2 × 15.57 / π ≈ 9.9 V.'], a: 'About 10.80 V with ideal diodes', tex: 'V_{DC} = 10.8038 V', try: '12|rms_to_dc|full_wave' }
    ],
    mistakes: [
      '<strong>Using the RMS value as the peak.</strong> Mains voltages such as 230 V and 120 V are RMS. Multiply by √2 to get the peak.',
      '<strong>Confusing the average with the peak.</strong> A multimeter on DC shows the average of the unsmoothed output. With a large smoothing capacitor and a light load, the output rises towards the peak.',
      '<strong>Ignoring diode drops at low voltage.</strong> Losing 1.4 V hardly matters at 230 V, but it is more than 10% of a 12 V supply.',
      '<strong>Working on live mains.</strong> Rectified mains voltage can kill. Use an isolated, properly rated supply for any practical work.'
    ],
    faqs: [
      { q: 'What does a smoothing capacitor change?', a: 'It charges to nearly the peak voltage and fills the gaps between the pulses. For 12 V RMS the output is then close to 17 V with no load, minus the diode drops, instead of the 10.8 V average of the unsmoothed wave.' }
    ]
  },
  matrix: {
    intro: { title: 'What is a matrix?', paras: [
      'A matrix is a rectangular table of numbers arranged in rows and columns. A matrix with 2 rows and 3 columns is called a 2 × 3 matrix. Matrices store systems of equations, describe rotations and other transformations in computer graphics, and hold the data behind much of statistics and machine learning.',
      'Addition works entry by entry, but multiplication does not. Each entry of A × B combines a whole row of A with a whole column of B. That is why the sizes must match, and why changing the order normally changes the answer.'
    ] },
    examples: [
      { title: 'Determinant of a 3 × 3 matrix', q: 'Find the determinant of [[2, 1, 3], [0, 4, 1], [5, 2, 1]]', steps: ['Expand along the first row with the signs +, −, +.', 'The three smaller determinants are 4·1 − 1·2 = 2, 0·1 − 1·5 = −5 and 0·2 − 4·5 = −20.', 'Combine them: 2 × 2 − 1 × (−5) + 3 × (−20) = 4 + 5 − 60 = −51.', 'It is not 0, so this matrix has an inverse.'], a: 'det A = −51', tex: '\\det A = -51', try: 'det|2,1,3;0,4,1;5,2,1' },
      { title: 'Inverse of a 2 × 2 matrix', q: 'Find the inverse of [[4, 7], [2, 6]]', steps: ['Determinant: 4 × 6 − 7 × 2 = 10.', 'Swap the 4 and the 6, and change the signs of the 7 and the 2: [[6, −7], [−2, 4]].', 'Divide every entry by 10 and simplify the fractions.'], a: '[[3/5, −7/10], [−1/5, 2/5]]', tex: 'A^{-1} = \\begin{pmatrix} \\frac{3}{5} & -\\frac{7}{10} \\\\ -\\frac{1}{5} & \\frac{2}{5} \\end{pmatrix}', try: 'inverse|4,7;2,6' },
      { title: 'Multiplying two matrices', q: 'Work out [[1, 2], [3, 4]] × [[5, 6], [7, 8]]', steps: ['Row 1 with column 1: 1·5 + 2·7 = 19. Row 1 with column 2: 1·6 + 2·8 = 22.', 'Row 2 with column 1: 3·5 + 4·7 = 43. Row 2 with column 2: 3·6 + 4·8 = 50.'], a: '[[19, 22], [43, 50]]', tex: 'A \\times B = \\begin{pmatrix} 19 & 22 \\\\ 43 & 50 \\end{pmatrix}', try: 'mul|1,2;3,4|5,6;7,8' }
    ],
    mistakes: [
      '<strong>Multiplying entry by entry.</strong> Matrix multiplication uses rows and columns. Only addition and subtraction work entry by entry.',
      '<strong>Assuming A × B = B × A.</strong> The order matters, and sometimes only one of the two products exists.',
      '<strong>Forgetting the sign pattern.</strong> In a 3 × 3 expansion the middle term is subtracted.',
      '<strong>Looking for an inverse when the determinant is 0.</strong> A singular matrix has none.'
    ],
    faqs: []
  }
};
Object.values(MORE).forEach(m => { m.reviewed = REVIEWED; });

// "Related calculators" at the bottom of each page (calculator names used as keys)
const RELATED = {
  expression: ['derivative', 'integral', 'quadratic', 'system', 'fraction', 'trigonometry'],
  derivative: ['integral', 'limit', 'trigonometry', 'simplify', 'logarithm'],
  integral: ['derivative', 'limit', 'laplace', 'trigonometry', 'logarithm'],
  limit: ['derivative', 'integral', 'simplify', 'factoring', 'trigonometry'],
  system: ['matrix', 'inequality', 'quadratic', 'proportion', 'simplify'],
  inequality: ['quadratic', 'factoring', 'system', 'simplify', 'logarithm'],
  factoring: ['quadratic', 'simplify', 'gcf', 'inequality', 'limit'],
  simplify: ['factoring', 'fraction', 'quadratic', 'gcf', 'derivative'],
  fraction: ['lcm', 'gcf', 'percentage', 'proportion', 'simplify'],
  logarithm: ['derivative', 'integral', 'inequality', 'trigonometry', 'simplify'],
  trigonometry: ['derivative', 'integral', 'limit', 'logarithm', 'simplify'],
  laplace: ['integral', 'derivative', 'matrix', 'limit', 'fraction'],
  induction: ['expression', 'factoring', 'simplify', 'inequality', 'limit'],
  quadratic: ['factoring', 'inequality', 'system', 'simplify', 'expression'],
  matrix: ['system', 'laplace', 'fraction', 'quadratic', 'expression'],
  lcm: ['gcf', 'fraction', 'proportion', 'percentage', 'factoring'],
  gcf: ['lcm', 'fraction', 'factoring', 'proportion', 'simplify'],
  percentage: ['fraction', 'proportion', 'gpa', 'autoloan', 'lcm'],
  proportion: ['fraction', 'percentage', 'gcf', 'lcm', 'system'],
  gpa: ['degree', 'percentage', 'fraction', 'proportion'],
  degree: ['gpa', 'percentage', 'fraction', 'proportion'],
  weight: ['steel', 'pipe', 'proportion', 'percentage', 'bac'],
  steel: ['pipe', 'weight', 'proportion', 'percentage'],
  pipe: ['steel', 'weight', 'proportion', 'percentage'],
  autoloan: ['percentage', 'proportion', 'fraction', 'age'],
  bac: ['age', 'weight', 'percentage', 'proportion'],
  age: ['percentage', 'proportion', 'bac', 'gpa'],
  acdc: ['trigonometry', 'proportion', 'percentage', 'fraction']
};

module.exports = { MORE, RELATED };
