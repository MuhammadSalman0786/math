// Page-specific text for each calculator page (rendered on the server).
// Each calculator page gets its own description, "how to use" steps, a worked example
// and FAQs (also published as FAQPage structured data). Keep answers accurate to what
// the tools actually do.

// when the page text was last checked against the solver (shown on the page and as dateModified)
const REVIEWED = '2026-11-27';

// Age questions people search for by birth year. Ages are in whole years for today's date (UTC).
const AGE_FAQS = [
      { q: 'How is the exact age calculated?', a: 'The calculator counts whole years first, then whole months, then the remaining days, using the real length of each month instead of dividing by 365.' },
      { q: 'Does it handle leap years and people born on 29 February?', a: 'Yes. Leap years are counted correctly, including birthdays on 29 February.' },
      { q: 'What else does it show?', a: 'Besides years, months and days, it shows the total number of days lived and the total number of hours lived.' },
      { q: 'Can I enter a future date?', a: 'No. A date of birth in the future is rejected with a clear message.' }
];
function ageOn(y, m, d, now) {
  let a = now.getUTCFullYear() - y;
  if (now.getUTCMonth() + 1 < m || (now.getUTCMonth() + 1 === m && now.getUTCDate() < d)) a--;
  return a;
}
function ageKeywordFaqs() {
  const now = new Date(), Y = now.getUTCFullYear();
  const us = ageOn(1988, 2, 10, now), uk = ageOn(1988, 10, 2, now);
  return [
    { q: '1997 age now: how old is someone born in 1997?', a: `In ${Y}, someone born in 1997 turns ${Y - 1997}. They are ${Y - 1997} if their birthday has already passed this year, and ${Y - 1998} if it has not. Enter the full date of birth above to get the exact age in years, months and days.` },
    { q: 'How old is someone born 2/10/1988?', a: `It depends on how the date is written. In the US 2/10/1988 means 10 February 1988, and that person is ${us} years old today. In the UK, India and most other countries it means 2 October 1988, and that person is ${uk} years old today. Pick the date in the box above to see the exact age.` },
    { q: 'How do I find the age difference (age diff) between two people?', a: 'Find the gap between the two dates of birth: count the full years from the older person\'s birthday to the younger person\'s, then the months and days left over. For example, someone born on 10 February 1988 is 9 years, 3 months and 18 days older than someone born on 28 May 1997. You can also enter each date of birth here and compare the two ages.' }
  ];
}
function ageExamples() {
  const now = new Date(), Y = now.getUTCFullYear();
  return [
    { title: 'How old is someone born in 1997?', q: `Someone was born in 1997. How old are they in ${Y}?`, steps: [`Subtract the birth year from this year: ${Y} − 1997 = ${Y - 1997}.`, `If their birthday has not come yet this year, take 1 off: ${Y - 1998}.`], a: `${Y - 1997} after their birthday in ${Y}, ${Y - 1998} before it` },
    { title: 'Age difference between two people', q: 'How much older is someone born on 10 February 1988 than someone born on 28 May 1997?', steps: ['Full years: 10 February 1988 to 10 February 1997 is 9 years.', 'Full months: 10 February to 10 May 1997 is 3 months.', 'Days left: 10 May to 28 May is 18 days.'], a: '9 years, 3 months and 18 days' }
  ];
}

const CALC_CONTENT = {
  expression: {
    answer: { q: 'How does All Math Solver solve maths problems?', a: 'Type your question in words or symbols and press Calculate. All Math Solver works it out with exact arithmetic and shows every step with the rule it uses, such as BODMAS, the quadratic formula or the chain rule. It covers arithmetic, algebra, equations, calculus, matrices, series and differential equations, free and with no sign-up.' },
    descCard: 'descExpression',
    howTitle: 'What can All Math Solver solve?',
    how: [
      '<strong>Arithmetic &amp; fractions</strong>: correct order of operations (BODMAS/PEMDAS) and exact fractions, e.g. <code>5 - 2^2</code>, <code>1/2 + 1/3</code>.',
      '<strong>Equations</strong>: linear, quadratic (including complex roots) and higher-degree equations that factor, e.g. <code>x^2 + 2x + 5 = 0</code>; exponential equations such as <code>2^{2x} - 5·2^x + 4 = 0</code>.',
      '<strong>Algebra</strong>: expanding, factoring and simplifying rational expressions with domain restrictions; square roots and radicals.',
      '<strong>Calculus</strong>: derivatives with product and chain rule steps, integrals (including integration by parts), definite and improper integrals, and limits with L\'Hôpital\'s rule.',
      '<strong>Linear algebra</strong>: eigenvalues and eigenvectors of 2×2 and 3×3 matrices.',
      '<strong>Sequences &amp; series</strong>: arithmetic and geometric progressions, and convergence tests (p-series, integral, ratio, comparison, alternating).',
      '<strong>Differential equations</strong>: first- and second-order linear ODEs with constant coefficients, including initial conditions.',
      '<strong>Advanced topics</strong>: double integrals, Green\'s theorem, Laurent series, real integrals by residues, the heat equation, and written proofs of standard theorems.'
    ],
    example: { q: 'Find dy/dx if y = x² sin(3x)', a: 'Product rule: dy/dx = 2x sin(3x) + 3x² cos(3x)' },
    faqs: [
      { q: 'Is All Math Solver free to use?', a: 'Yes. Every math and maths solver and calculator on the site is free, and you can use it without an account. Signing in only adds history that syncs across your devices.' },
      { q: 'Does it show the steps or only the answer?', a: 'It shows the full working: each step is written out with the rule used (for example BODMAS, the quadratic formula, the product rule or L\'Hôpital\'s rule), followed by the final answer.' },
      { q: 'How do I type powers, fractions and square roots?', a: 'Type ^ for powers (x^2), / for fractions (1/2), and use the fx button for symbols like √, π, ∫ and ∑. You can also paste a question copied from a worksheet or PDF.' },
      { q: 'Which topics are supported?', a: 'Arithmetic, algebra, linear and quadratic equations, exponential equations, derivatives, integrals, limits, eigenvalues, sequences and series, linear differential equations, and several advanced calculus topics, as listed above.' },
      { q: 'Which courses and exams is it useful for?', a: 'High school, A-level and college math and maths in any country: for example GCSE and A-level maths in the UK, Common Core, SAT and AP Calculus in the US and Canada, CBSE and JEE maths in India, and first-year university calculus and linear algebra.' },
      { q: 'Is it an integral step by step calculator too?', a: 'Yes. Type an integral such as "integrate x*e^x dx" or "integrate x^2 from 0 to 3" and press Calculate. It works as an integral step by step calculator: it names the method used at each step (power rule, substitution or integration by parts) and adds + C for indefinite integrals, or works out the value of a definite integral between its limits.' }
    ],
    examples: [
      { title: 'An integral, step by step', q: 'integrate x*e^x dx', steps: ['Use integration by parts, ∫u dv = uv − ∫v du, with u = x and dv = e^x dx.', 'Then du = dx and v = e^x.', 'So ∫x e^x dx = x e^x − ∫e^x dx = x e^x − e^x + C.'], a: 'x e^x − e^x + C' }
    ]
  },
  induction: {
    answer: { q: 'How do you prove a statement by mathematical induction?', a: 'Show the statement is true for n = 1 (the base case). Assume it is true for n = k (the induction hypothesis), and use that to prove it for n = k + 1 (the inductive step). Then the statement is true for every whole number n ≥ 1.' },
    descCard: 'descInduction',
    howTitle: 'How to use the induction solver',
    how: [
      'Type the statement to prove, for example <code>1 + 3 + 5 + ... + (2n-1) = n^2</code>, <code>\\sum_{i=1}^{n} i^2 = n(n+1)(2n+1)/6</code> or <code>4^n - 1 is divisible by 3</code>. You can start with "Prove by induction that".',
      'Press <strong>Calculate</strong>.',
      'You get the full proof: the <strong>base case</strong> (n = 1), the <strong>induction hypothesis</strong> P(k), the algebra of the <strong>inductive step</strong> P(k+1), and the conclusion. If the formula is false, you are shown the value of n where it fails.'
    ],
    example: { q: 'Prove 1 + 3 + 5 + ... + (2n−1) = n²', a: 'Base case 1 = 1²; assume k²; then k² + (2k+1) = (k+1)², so true for all n ≥ 1' },
    related: [['/', 'Math Solver'], ['/blog', 'Maths guides on our blog'], ['/quadratic-equation-calculator', 'Quadratic Equation Calculator']],
    faqs: [
      { q: 'What is proof by mathematical induction?', a: 'It is a way to prove a statement P(n) for every whole number n. You prove the base case P(1), assume P(k) is true for some k, and use that to prove P(k+1). Like dominoes, each true case knocks over the next one.' },
      { q: 'Which statements can this induction solver prove?', a: 'Sum (series) formulas with polynomial, fraction or power terms, such as 1 + 2 + ... + n = n(n+1)/2, the sum of squares and cubes, geometric sums like 1 + 2 + 4 + ... + 2^(n−1) = 2^n − 1, telescoping sums like 1/(1·2) + ... + 1/(n(n+1)) = n/(n+1), and divisibility statements such as n³ − n is divisible by 6 or 7^n − 3^n is divisible by 4.' },
      { q: 'What happens if my formula is wrong?', a: 'The solver checks the statement for the first values of n before writing a proof. If it fails, you are told the first value of n where the two sides differ, so you can find the typing mistake.' },
      { q: 'Is induction on the GCSE, A-level, AP or JEE syllabus?', a: 'Proof by induction is part of A-level Further Maths in the UK, first-year university and discrete maths courses in the US and Canada, and Class 11 maths (Principle of Mathematical Induction) in India, so it is useful for JEE preparation too.' }
    ]
  },
  quadratic: {
    answer: { q: 'How do you solve a quadratic equation?', a: 'Write it as ax² + bx + c = 0 and use the quadratic formula x = (−b ± √(b² − 4ac)) / (2a). The discriminant b² − 4ac tells you the kind of roots: positive gives two real roots, zero gives one repeated root, and negative gives two complex roots.' },
    descCard: 'descQuadratic',
    howTitle: 'How to use the quadratic equation calculator',
    how: [
      'Write your equation in the form <strong>ax² + bx + c = 0</strong> (move every term to one side first).',
      'Enter the numbers <strong>a</strong>, <strong>b</strong> and <strong>c</strong>. Use a minus sign for negative coefficients and 0 for a missing term; decimals and fractions such as 3/4 are fine.',
      'Press <strong>Calculate</strong> to see the discriminant, the factorised form (when it exists), the quadratic formula, exact and decimal roots, and the vertex.'
    ],
    example: { q: 'x² − 5x + 6 = 0 (a = 1, b = −5, c = 6)', a: 'Δ = 25 − 24 = 1, (x − 2)(x − 3) = 0, so x = 2 or x = 3' },
    examples: [
      { title: 'Two different real roots (Δ > 0)', q: 'Solve x² − 5x + 6 = 0', steps: ['a = 1, b = −5, c = 6.', 'Discriminant: Δ = b² − 4ac = 25 − 24 = 1. It is positive, so there are two different real roots.', 'Quadratic formula: x = (5 ± √1) / 2 = (5 ± 1) / 2.', 'Factorised form: (x − 2)(x − 3) = 0.'], a: 'x = 3 or x = 2' },
      { title: 'One repeated root (Δ = 0)', q: 'Solve x² − 6x + 9 = 0', steps: ['a = 1, b = −6, c = 9.', 'Discriminant: Δ = 36 − 36 = 0, so the two roots are equal.', 'x = −b / (2a) = 6 / 2 = 3.', 'The left side is a perfect square: (x − 3)² = 0.'], a: 'x = 3 (a repeated, or double, root)' },
      { title: 'Two complex roots (Δ < 0)', q: 'Solve x² + 2x + 5 = 0', steps: ['a = 1, b = 2, c = 5.', 'Discriminant: Δ = 4 − 20 = −16. It is negative, so there are no real roots.', '√(−16) = 4i, so x = (−2 ± 4i) / 2.'], a: 'x = −1 + 2i or x = −1 − 2i' },
      { title: 'Irrational roots (surds)', q: 'Solve 2x² + 3x − 1 = 0', steps: ['a = 2, b = 3, c = −1.', 'Discriminant: Δ = 9 + 8 = 17, which is not a perfect square, so the roots are irrational.', 'x = (−3 ± √17) / 4.'], a: 'x = (−3 + √17)/4 ≈ 0.281 or x = (−3 − √17)/4 ≈ −1.781' }
    ],
    related: [['/blog', 'Maths guides on our blog'], ['/', 'Math Solver (any equation)'], ['/gcf-calculator', 'GCF Calculator']],
    faqs: [
      { q: 'What is the quadratic formula?', a: 'For ax² + bx + c = 0 with a ≠ 0, the solutions are x = (−b ± √(b² − 4ac)) / (2a). The expression b² − 4ac under the square root is called the discriminant.' },
      { q: 'What does the discriminant tell you?', a: 'If b² − 4ac is positive there are two different real roots, if it is zero there is one repeated real root, and if it is negative there are two complex roots (no real solutions).' },
      { q: 'Can it solve quadratics with complex or irrational roots?', a: 'Yes. Irrational roots are given exactly with surds, for example (3 ± √5)/2, plus decimals, and complex roots are written as a ± bi.' },
      { q: 'What if a = 0?', a: 'Then the equation is linear (bx + c = 0), not quadratic. The calculator tells you this and solves the linear equation instead.' }
    ]
  },
  lcm: {
    answer: { q: 'How do you find the LCM of two numbers?', a: 'Write each number as a product of primes and multiply every prime that appears, using its highest power. For 12 = 2² × 3 and 18 = 2 × 3², the LCM is 2² × 3² = 36. You can also use LCM(a, b) = a × b ÷ GCF(a, b).' },
    descCard: 'descLcm',
    howTitle: 'How to use the LCM calculator',
    how: [
      'Type two or more whole numbers separated by commas or spaces, for example <strong>12, 18, 30</strong> (up to 10 numbers).',
      'Press <strong>Calculate</strong>.',
      'You see the prime factorisation of each number, the highest power of each prime, the LCM, and a check using LCM(a, b) = a × b ÷ GCF(a, b).'
    ],
    example: { q: 'LCM of 12, 18 and 30', a: '12 = 2²·3, 18 = 2·3², 30 = 2·3·5, so LCM = 2²·3²·5 = 180' },
    examples: [
      { title: 'LCM of three numbers by prime factors', q: 'Find the LCM of 12, 18 and 30', steps: ['12 = 2² × 3, 18 = 2 × 3², 30 = 2 × 3 × 5.', 'Take each prime with its highest power: 2², 3² and 5.', 'Multiply: 2² × 3² × 5 = 4 × 9 × 5.'], a: 'LCM = 180' },
      { title: 'Adding fractions with the LCM', q: 'Work out 5/12 + 7/18', steps: ['The LCM of 12 and 18 is 36 (12 = 2² × 3, 18 = 2 × 3², so 2² × 3² = 36).', 'Rewrite: 5/12 = 15/36 and 7/18 = 14/36.', 'Add the numerators: 15/36 + 14/36 = 29/36.'], a: '29/36' }
    ],
    related: [['/gcf-calculator', 'GCF / HCF Calculator'], ['/percentage-calculator', 'Percentage Calculator'], ['/', 'Fraction & Math Solver']],
    faqs: [
      { q: 'What is the LCM of two numbers?', a: 'The least common multiple (LCM), also called the lowest common multiple, is the smallest positive number that both numbers divide into exactly. For example, the LCM of 4 and 6 is 12.' },
      { q: 'How do you find the LCM using prime factorisation?', a: 'Write each number as a product of primes, then multiply every prime that appears, each raised to the highest power it has in any of the numbers.' },
      { q: 'What is the relationship between LCM and GCF?', a: 'For two positive whole numbers, LCM(a, b) × GCF(a, b) = a × b. So LCM(a, b) = a × b ÷ GCF(a, b).' },
      { q: 'Where is the LCM used?', a: 'To add or subtract fractions with different denominators (the LCM is the lowest common denominator), and in problems about events that repeat, such as when two buses next leave at the same time.' }
    ]
  },
  gcf: {
    answer: { q: 'How do you find the GCF (HCF) of numbers?', a: "Multiply the prime factors that all the numbers share, each with its lowest power, or use Euclid's algorithm: divide, keep the remainder, and repeat until the remainder is 0. For 84 and 126 the GCF is 42." },
    descCard: 'descGcf',
    howTitle: 'How to use the GCF calculator',
    how: [
      'Type two or more whole numbers separated by commas or spaces, for example <strong>48, 180</strong> (up to 10 numbers).',
      'Press <strong>Calculate</strong>.',
      'You see the prime factors of each number, the common primes with their lowest powers, the GCF, and Euclid\'s algorithm as a check.'
    ],
    example: { q: 'GCF (HCF) of 48 and 180', a: '48 = 2⁴·3, 180 = 2²·3²·5, so GCF = 2²·3 = 12' },
    examples: [
      { title: 'GCF by prime factors', q: 'Find the GCF (HCF) of 84 and 126', steps: ['84 = 2² × 3 × 7 and 126 = 2 × 3² × 7.', 'Take the primes they share with the lowest power: 2, 3 and 7.', 'Multiply: 2 × 3 × 7.'], a: 'GCF = 42' },
      { title: 'The same answer with Euclid\'s algorithm', q: 'GCF of 84 and 126', steps: ['126 = 1 × 84 + 42.', '84 = 2 × 42 + 0.', 'The remainder is now 0, so the last divisor is the GCF.'], a: 'GCF = 42' }
    ],
    related: [['/lcm-calculator', 'LCM Calculator'], ['/', 'Fraction & Math Solver'], ['/proportion-calculator', 'Proportion Calculator']],
    faqs: [
      { q: 'Are GCF, HCF and GCD the same thing?', a: 'Yes. Greatest common factor (GCF, common in the US and Canada), highest common factor (HCF, common in the UK and India) and greatest common divisor (GCD) all mean the largest number that divides every given number exactly.' },
      { q: 'How does Euclid\'s algorithm work?', a: 'Divide the larger number by the smaller and keep the remainder. Then divide the previous divisor by that remainder, and repeat until the remainder is 0. The last non-zero remainder is the GCF.' },
      { q: 'What does a GCF of 1 mean?', a: 'If the GCF is 1 the numbers have no common factor other than 1. They are called co-prime or relatively prime, for example 8 and 15.' },
      { q: 'Where is the GCF used?', a: 'To simplify fractions (divide the top and bottom by their GCF), to factorise algebraic expressions, and to split things into the largest equal groups.' },
      { q: 'Is this a greatest common calculator for more than two numbers?', a: 'Yes. People often search for a "greatest common calculator" when they mean a greatest common factor (GCF) calculator. Enter 2 to 10 whole numbers, for example 24, 36, 60, and it finds the largest number that divides all of them (here 12), with the prime factors and Euclid\'s algorithm shown.' }
    ]
  },
  percentage: {
    answer: { q: 'How do you calculate a percentage?', a: 'To find X% of Y, multiply Y by X/100: 15% of 80 = 0.15 × 80 = 12. To find what percent A is of B, divide A by B and multiply by 100. Percentage change = (new − old) ÷ old × 100.' },
    descCard: 'descPercentage',
    howTitle: 'How to use the percentage calculator',
    how: [
      'Choose the question: <strong>X% of Y</strong>, <strong>X is what percent of Y</strong>, <strong>percentage change</strong> from X to Y, or <strong>increase / decrease</strong> Y by X%.',
      'Enter the two numbers (decimals are fine).',
      'Press <strong>Calculate</strong> to see the formula and every step of the working.'
    ],
    example: { q: 'What is 15% of 80?', a: '15% = 0.15, and 0.15 × 80 = 12' },
    examples: [
      { title: 'A percentage of a number', q: 'What is 15% of 80?', steps: ['15% = 15 / 100 = 0.15.', '0.15 × 80 = 12.'], a: '12' },
      { title: 'What percent one number is of another', q: '30 is what percent of 120?', steps: ['Divide the part by the whole: 30 / 120 = 0.25.', 'Multiply by 100: 0.25 × 100 = 25.'], a: '25%' },
      { title: 'Percentage change', q: 'A price goes from 50 to 65. What is the percentage change?', steps: ['Change = 65 − 50 = 15.', 'Divide by the original value: 15 / 50 = 0.3.', 'Multiply by 100: 30.'], a: '30% increase' },
      { title: 'Increase and decrease by a percentage', q: 'Increase 200 by 15%, and decrease 80 by 25%', steps: ['Increase: 200 × (1 + 0.15) = 200 × 1.15 = 230.', 'Decrease: 80 × (1 − 0.25) = 80 × 0.75 = 60.'], a: '230 and 60' },
      { title: 'A discount in dollars', q: 'What is 30% off 15 dollars?', steps: ['30% of $15 = 0.30 × 15 = $4.50 (the saving).', 'Take it off the price: 15 − 4.50 = $10.50.', 'Or in one step: 15 × (1 − 0.30) = 15 × 0.70 = $10.50.'], a: '30% off $15 is $10.50 (you save $4.50)' }
    ],
    related: [['/proportion-calculator', 'Proportion Calculator'], ['/lcm-calculator', 'LCM Calculator'], ['/age-calculator', 'Age Calculator']],
    faqs: [
      { q: 'How do I calculate a percentage of a number?', a: 'Divide the percentage by 100 and multiply by the number. For example, 20% of 150 = 0.2 × 150 = 30.' },
      { q: 'How do I work out percentage increase or decrease?', a: 'Subtract the original value from the new value, divide by the original value and multiply by 100. A positive answer is an increase and a negative answer is a decrease.' },
      { q: 'How do I add VAT or sales tax?', a: 'Use "Increase Y by X%". For example, adding 20% UK VAT to £50 gives 50 × 1.2 = £60, and adding 13% Canadian HST to $80 gives 80 × 1.13 = $90.40.' },
      { q: 'How do I find a discount price?', a: 'Use "Decrease Y by X%". For example, 25% off $40 is 40 × 0.75 = $30.' },
      { q: 'What is 30% off 15 dollars?', a: '30% off $15 is $10.50. The discount is 0.30 × 15 = $4.50, and 15 − 4.50 = $10.50. In the calculator choose "Decrease Y by X%" and enter 30 and 15.' }
    ]
  },
  proportion: {
    answer: { q: 'How do you solve a proportion?', a: 'In A/B = C/D the cross products are equal, so A × D = B × C. Multiply the two known numbers on one diagonal and divide by the remaining number: in 4/8 = 6/x, x = 8 × 6 ÷ 4 = 12.' },
    descCard: 'descProportion',
    howTitle: 'How to use the proportion calculator and solver',
    how: [
      'Enter the four parts of the proportion <strong>A/B = C/D</strong>.',
      'Put a letter such as <strong>x</strong> in the box you want to find; fill the other three boxes with numbers.',
      'Press <strong>Calculate</strong> to see the cross-multiplication and the value of the unknown, step by step.'
    ],
    example: { q: '4/8 = 6/x', a: 'Cross-multiply: 4·x = 8·6 = 48, so x = 48 ÷ 4 = 12' },
    related: [['/percentage-calculator', 'Percentage Calculator'], ['/blog', 'Maths guides on our blog'], ['/', 'Math Solver']],
    faqs: [
      { q: 'What does this proportion solver do?', a: 'It is a proportion calculator and proportion solver in one: it finds the missing value in A/B = C/D, shows the cross multiplication, and divides to isolate the unknown, step by step.' },
      { q: 'What is a proportion?', a: 'A proportion is an equation saying two ratios are equal, written A/B = C/D. For example 1/2 = 4/8.' },
      { q: 'How does cross multiplication work?', a: 'In A/B = C/D the cross products are equal: A × D = B × C. If one value is unknown, multiply the two known diagonal numbers and divide by the remaining number.' },
      { q: 'Can the unknown be in any position?', a: 'Yes. The letter can be in A, B, C or D. Exactly one box must contain the unknown and the other three must be numbers.' },
      { q: 'Can I use decimals?', a: 'Yes, decimals such as 2.5 are accepted. Division by zero is not allowed, so B and D cannot be 0.' }
    ]
  },
  age: {
    answer: { q: 'How is exact age calculated?', a: 'Count the full years since the date of birth, then the full months since the last birthday, then the remaining days, using the real length of each month and counting leap years.' },
    descCard: 'descAge',
    howTitle: 'How to use the age calculator',
    how: [
      'Choose your <strong>date of birth</strong> in the date box.',
      'Press <strong>Calculate</strong>.',
      'You get your exact age in <strong>years, months and days</strong>, plus the total number of days and hours you have lived.'
    ],
    example: { q: 'Born on 29 February 2000, checked on 12 November 2026', a: '26 years, 8 months, 14 days' },
    // the year-based questions are worked out on each request, so the ages stay right every year
    get faqs() { return AGE_FAQS.concat(ageKeywordFaqs()); },
    get examples() { return ageExamples(); }
  },

  matrix: {
    answer: { q: 'How do you find the determinant and inverse of a matrix?', a: 'For a 2 × 2 matrix [[a, b], [c, d]] the determinant is ad − bc. If it is not 0, the inverse is 1/(ad − bc) × [[d, −b], [−c, a]]. Larger matrices use cofactor expansion for the determinant and Gauss–Jordan row reduction for the inverse.' },
    descCard: 'descMatrix',
    howTitle: 'How to use the matrix calculator',
    how: [
      'Choose the <strong>operation</strong>: determinant, inverse, transpose, rank, RREF, trace, eigenvalues, a power Aⁿ, k × A, or A + B, A − B and A × B.',
      'Pick the <strong>size</strong> of each matrix (up to 5 × 5) and type the entries. Whole numbers, decimals and fractions such as <code>3/4</code> are fine; an empty box counts as 0.',
      'Press <strong>Calculate</strong>. You see every step: the 2 × 2 formulas, cofactor expansion, or each row operation of Gauss–Jordan elimination, with exact fractions.'
    ],
    example: { q: 'Inverse of A = [[1, 2], [3, 4]]', a: 'det A = 1·4 − 2·3 = −2, so A⁻¹ = (1/−2)[[4, −2], [−3, 1]] = [[−2, 1], [3/2, −1/2]]' },
    related: [['/', 'Math Solver (systems of equations, vectors)'], ['/quadratic-equation-calculator', 'Quadratic Equation Calculator'], ['/blog', 'Maths guides on our blog']],
    faqs: [
      { q: 'How do you find the determinant of a matrix?', a: 'For a 2 × 2 matrix [[a, b], [c, d]] the determinant is ad − bc. For a 3 × 3 matrix, expand along the first row: multiply each entry by the determinant of the 2 × 2 matrix left after crossing out its row and column, with signs +, −, +. Larger matrices are row reduced to triangular form and the diagonal entries are multiplied.' },
      { q: 'When does a matrix have an inverse?', a: 'Only a square matrix can have an inverse, and only when its determinant is not 0. If the determinant is 0 the matrix is called singular and the calculator tells you that no inverse exists.' },
      { q: 'When can two matrices be multiplied?', a: 'A × B is defined when the number of columns of A equals the number of rows of B. A 2 × 3 matrix times a 3 × 2 matrix gives a 2 × 2 matrix. In general A × B is not equal to B × A.' },
      { q: 'What is RREF and rank?', a: 'Reduced row echelon form (RREF) is what remains after row operations make every pivot 1 and clear the rest of its column. The rank is the number of non-zero rows in that form, which is the number of independent rows or columns.' },
      { q: 'Are the answers exact?', a: 'Yes. The calculator works with exact fractions, so an inverse such as [[−2, 1], [3/2, −1/2]] is shown with fractions instead of rounded decimals.' },
      { q: 'How do I use this matrices calculator for multiplication?', a: 'Choose A × B, set the size of each matrix and type the entries; the number of columns of A must equal the number of rows of B. Each entry of the answer is a row of A times a column of B, added up. For [[1, 2], [3, 4]] × [[5, 6], [7, 8]] the top-left entry is 1·5 + 2·7 = 19, and the result is [[19, 22], [43, 50]]. Every product is shown step by step.' }
    ]
  },
  gpa: {
    answer: { q: 'How do you calculate GPA?', a: "Multiply each course's grade points by its credit hours to get quality points, add them up, and divide by the total credit hours. An A (4.0) in a 3-credit course and a B (3.0) in a 3-credit course give (12 + 9) ÷ 6 = 3.5." },
    descCard: 'descGpa',
    howTitle: 'How to use the GPA calculator',
    how: [
      'Choose your <strong>grading scale</strong> (4.0, where A+ and A are both 4.0, or 4.33, where A+ is 4.33) or switch to <strong>Grade points</strong> to type the points from your transcript.',
      'For each course, enter the <strong>credit hours</strong> and the <strong>grade</strong>. Use <strong>Add course</strong> for more rows; the course name is optional.',
      'US high school? Tick <strong>Weighted GPA</strong> and set each class to Regular, Honors (+0.5) or AP/IB (+1.0) to get both your unweighted and weighted GPA.',
      'To get your <strong>CGPA</strong>, open "Add previous semesters" and enter your previous CGPA and the credits you have completed.',
      'Press <strong>Calculate</strong> to see the quality points of every course, the totals and the final GPA.'
    ],
    example: { q: 'Calculus 3 credits A, Physics 4 credits B+, English 2 credits A−', a: '(3×4 + 4×3.3 + 2×3.7) ÷ 9 = 32.6 ÷ 9 ≈ 3.62' },
    related: [['/degree-classification-calculator', 'UK Degree Classification Calculator'], ['/percentage-calculator', 'Percentage Calculator'], ['/', 'Math Solver']],
    faqs: [
      { q: 'How is GPA calculated?', a: 'Multiply the grade points of each course by its credit hours to get quality points, add up the quality points, and divide by the total credit hours. For example, an A (4.0) in a 3-credit course and a B (3.0) in a 3-credit course give (12 + 9) ÷ 6 = 3.5.' },
      { q: 'What is the difference between GPA and CGPA?', a: 'GPA usually means the average for one semester or term. CGPA (cumulative GPA) is the average over all semesters so far, weighted by the credits of every course.' },
      { q: 'How do I calculate my CGPA after a new semester?', a: 'Multiply your previous CGPA by the credits you had completed, add the quality points of the new semester, and divide by all the credits together. The calculator does this when you fill in the previous CGPA and credits.' },
      { q: 'My university uses a different scale. Can I still use it?', a: 'Yes. Switch to "Grade points" and type the grade points printed on your transcript for each course (from 0 up to 4 or 4.33); the calculation is the same weighted average.' },
      { q: 'What is a weighted GPA?', a: 'Many US high schools add extra points for harder classes: usually +0.5 for Honors and +1.0 for AP or IB, so an A in an AP class counts as 5.0 instead of 4.0. Tick "Weighted GPA" to see both GPAs. Schools set their own rules, so check yours; an F gets no extra points.' },
      { q: 'Is there a GPA in the UK?', a: 'UK universities usually classify degrees (First, 2:1, 2:2, Third) from percentage marks instead of a GPA. Use our UK Degree Classification Calculator for that.' },
      { q: 'What grade points does each letter get?', a: 'On the 4.0 scale: A+ and A = 4.0, A− = 3.7, B+ = 3.3, B = 3.0, B− = 2.7, C+ = 2.3, C = 2.0, C− = 1.7, D+ = 1.3, D = 1.0, D− = 0.7 and F = 0. On the 4.33 scale A+ is 4.33 and the minus and plus grades use thirds (3.67, 3.33 and so on).' },
      { q: 'Can I use this as an average GPA calculator for several semesters?', a: 'Yes. To average GPAs from different semesters, weight each GPA by its credits instead of taking a plain average. A 3.2 GPA over 15 credits and a 3.8 GPA over 12 credits give (3.2 × 15 + 3.8 × 12) ÷ 27 = 93.6 ÷ 27 ≈ 3.47, not 3.5. Enter your previous CGPA and credits under "Add previous semesters" and the calculator works out this average GPA for you.' }
    ]
  },
  degree: {
    answer: { q: 'How is a UK degree classification calculated?', a: "Work out the credit-weighted average mark of each year that counts, combine the years with your university's weights (often one third Year 2 and two thirds final year), and compare with the usual boundaries: 70% First, 60% 2:1, 50% 2:2 and 40% Third." },
    descCard: 'descDegree',
    howTitle: 'How to use the UK degree classification calculator',
    how: [
      'Choose how your university <strong>weights the years</strong>, for example Year 2 one third and the final year two thirds (1 : 2), 40/60, or final year only. Pick "Custom weights" for any other split.',
      'Enter each module\'s <strong>credits</strong> (often 20 or 40) and your <strong>mark in %</strong> for Year 2 and the final year. Module names are optional; modules without a mark are not counted.',
      'Press <strong>Calculate</strong> to see each year\'s credit-weighted average, the combined mark and your classification, with a note if you are close to a boundary.'
    ],
    example: { q: 'Year 2 average 62.5%, final year 68.33%, weighted 1 : 2', a: '(1 × 62.5 + 2 × 68.33) ÷ 3 = 66.39% → 2:1 (Upper Second)' },
    related: [['/gpa-calculator', 'GPA Calculator (US)'], ['/percentage-calculator', 'Percentage Calculator'], ['/blog', 'Maths guides on our blog']],
    faqs: [
      { q: 'What marks do I need for a First, 2:1 or 2:2?', a: 'At most UK universities a weighted average of 70% or more is a First, 60–69% is an Upper Second (2:1), 50–59% is a Lower Second (2:2) and 40–49% is a Third. Below 40% is usually a fail.' },
      { q: 'How is my degree classification worked out?', a: 'Each year\'s mark is the average of your module marks weighted by credits, so a 40-credit module counts twice as much as a 20-credit one. The years are then combined with your university\'s weights, often Year 2 one third and the final year two thirds. First-year marks usually do not count.' },
      { q: 'Does first year count towards my degree?', a: 'At most UK universities the first year only needs to be passed and does not count towards the classification. Some courses are different, so check your handbook.' },
      { q: 'What happens if I am on a borderline?', a: 'Many universities round up marks just below a boundary (for example 69.5%) or look at extra rules, such as having most of your final-year credits in the higher class. The calculator flags results within 2 marks of the next class.' },
      { q: 'Does this work for integrated masters or Scottish degrees?', a: 'You can use custom weights for any two stages, for example the third and fourth years of an integrated master\'s or a Scottish honours degree. Enter the modules of the earlier stage under Year 2 and the later stage under the final year.' }
    ]
  },
  weight: {
    answer: { q: 'How do you convert kg to lbs?', a: 'Divide the kilograms by 0.45359237, or multiply by about 2.20462, because one pound is exactly 0.45359237 kg. For example 70 kg ÷ 0.45359237 ≈ 154.32 lb, which is 154 lb 5.2 oz or 11 st 0.3 lb. To go back from pounds to kilograms, multiply by 0.45359237.' },
    descCard: 'descWeight',
    howTitle: 'How to use the kg to lbs converter',
    how: [
      'Choose <strong>kg → lb</strong> to change kilograms to pounds, or <strong>lb → kg</strong> to change pounds to kilograms. The ⇄ button swaps them.',
      'Type the weight. Decimals (<code>2.5</code>), fractions (<code>3/4</code>) and mixed numbers (<code>2 1/2</code>) all work. In lb → kg you can also add <strong>ounces</strong>, for example 7 lb 8 oz.',
      'The answer appears as you type. Press <strong>Calculate</strong> to see every step, plus pounds and ounces, stones and pounds, or grams.'
    ],
    example: { q: 'Convert 70 kg to pounds', a: '70 ÷ 0.45359237 ≈ 154.3236 lb = 154 lb 5.18 oz = 11 st 0.32 lb' },
    examples: [
      { title: 'Kilograms to pounds and ounces', q: 'Convert 50 kg to pounds', steps: ['1 lb = 0.45359237 kg, so divide: 50 ÷ 0.45359237 = 110.231131 lb.', 'Whole pounds: 110. Decimal part × 16: 0.231131 × 16 = 3.70 oz.', 'In stones: 110.231 ÷ 14 = 7 st, with 12.23 lb left over.'], a: '50 kg ≈ 110.2311 lb = 110 lb 3.7 oz = 7 st 12.23 lb' },
      { title: 'Pounds and ounces to kilograms', q: 'Convert 7 lb 8 oz (a baby\'s weight) to kg', steps: ['Change the ounces to pounds: 8 ÷ 16 = 0.5 lb, so the weight is 7.5 lb.', 'Multiply by 0.45359237: 7.5 × 0.45359237 = 3.401942775 kg.', 'In grams: 3.401942775 × 1000 ≈ 3401.94 g.'], a: '7 lb 8 oz ≈ 3.4019 kg (about 3402 g)' },
      { title: '1500 kg to lbs', q: 'Convert 1500 kg to lbs', steps: ['Divide by 0.45359237: 1500 ÷ 0.45359237 = 3306.933933 lb.', 'Whole pounds: 3306. Decimal part × 16: 0.933933 × 16 ≈ 14.94 oz.', 'In stones: 3306.934 ÷ 14 = 236 st, with 2.93 lb left over.'], a: '1500 kg ≈ 3306.9339 lb = 3306 lb 14.94 oz = 236 st 2.93 lb' },
      { title: '40 kg to lb', q: 'Convert 40kg to lb', steps: ['Divide by 0.45359237: 40 ÷ 0.45359237 = 88.184905 lb.', 'Whole pounds: 88. Decimal part × 16: 0.184905 × 16 ≈ 2.96 oz.', 'In stones: 88.185 ÷ 14 = 6 st, with 4.18 lb left over.'], a: '40 kg ≈ 88.1849 lb = 88 lb 2.96 oz = 6 st 4.18 lb' }
    ],
    related: [['/steel-weight-calculator', 'Steel Weight Calculator'], ['/percentage-calculator', 'Percentage Calculator'], ['/proportion-calculator', 'Proportion Calculator']],
    faqs: [
      { q: 'How many pounds are in a kilogram?', a: 'One kilogram is about 2.20462 pounds (exactly 1 ÷ 0.45359237 lb). A quick mental rule is to double the kilograms and add 10%: 70 kg → 140 + 14 = 154 lb.' },
      { q: 'How do I convert pounds to kilograms?', a: 'Multiply the pounds by 0.45359237. For example 150 lb × 0.45359237 = 68.0389 kg. If you also have ounces, divide them by 16 and add them to the pounds first.' },
      { q: 'How many ounces are in a pound, and pounds in a stone?', a: 'There are 16 ounces in one pound and 14 pounds in one stone. So 1 kg is 2 lb 3.27 oz, and 70 kg is 11 st 0.32 lb.' },
      { q: 'Is the US pound the same as the UK pound?', a: 'Yes. Since 1959 the US, the UK and other countries use the same international avoirdupois pound of exactly 0.45359237 kg. The troy pound used for gold is different (about 0.373 kg).' },
      { q: 'How accurate is this converter?', a: 'It uses the exact definition 1 lb = 0.45359237 kg and exact fractions, and only rounds the final answer (4 decimal places for kg and lb, 2 for ounces).' },
      { q: 'How much is 1 kg to a pound?', a: '1 kg is 2.2046 pounds (2.20462262 lb), or 2 lb 3.27 oz. The other way, 1 pound is 0.45359237 kg, about 454 grams.' },
      { q: 'How do I translate kg to lbs quickly?', a: 'To translate kg to lbs, multiply the kilograms by 2.20462 (or divide by 0.45359237). Common values: 1 kg = 2.2046 lb, 10 kg = 22.0462 lb, 40 kg = 88.1849 lb, 100 kg = 220.4623 lb and 1500 kg = 3306.9339 lb.' },
      { q: 'What is the conversion from kg a pounds (kg to pounds) formula?', a: 'The conversion from kg to pounds is pounds = kilograms ÷ 0.45359237, which is the same as kilograms × 2.20462262. For pounds back to kilograms, multiply by 0.45359237.' }
    ]
  },
  steel: {
    answer: { q: 'How do you calculate the weight of steel?', a: 'Weight = volume × density. Find the volume from the shape (cross-section area × length for bars and pipes, length × width × thickness for plates) and multiply by the density of steel, 7850 kg/m³ (7.85 g/cm³). For example a 25 mm round bar, 1 m long: π/4 × 25² × 1000 mm³ = 490.87 cm³, × 7.85 g/cm³ ≈ 3.85 kg.' },
    descCard: 'descSteel',
    howTitle: 'How to use the steel weight calculator',
    how: [
      'Choose the <strong>material</strong>: mild steel, stainless steel 304 or 316, cast iron, aluminium, copper, brass and more, or enter your own density.',
      'Choose the <strong>shape</strong>, then enter each size and pick its unit (mm, cm, m, in, ft or yd). For tubes and sections the thickness is the wall or plate thickness.',
      'Add the <strong>quantity</strong> and, if you like, a <strong>price per kg</strong>, then press <strong>Calculate</strong> to see the weight of one piece and all pieces in kg and lb, the weight per metre and the cost.'
    ],
    example: { q: 'Mild steel round bar, diameter 25 mm, length 1 m', a: 'A = π/4 × 25² = 490.874 mm², V = 490.874 cm³, weight = 490.874 × 7.85 ≈ 3.853 kg (8.495 lb)' },
    examples: [
      { title: 'Steel plate', q: 'Weight of a mild steel plate 2 m × 1 m × 10 mm', steps: ['Sizes in mm: 2000 × 1000 × 10.', 'Volume = 2000 × 1000 × 10 = 20,000,000 mm³ = 20,000 cm³.', 'Weight = 20,000 cm³ × 7.85 g/cm³ = 157,000 g.'], a: '157 kg (346.13 lb), or 78.5 kg per square metre' },
      { title: 'Steel pipe', q: 'Weight of 1 m of mild steel pipe, 60.3 mm outside diameter, 3.9 mm wall', steps: ['Ring area = π/4 × (60.3² − 52.5²) = π × 3.9 × (60.3 − 3.9) ≈ 691.025 mm².', 'Volume = 691.025 mm² × 1000 mm = 691.025 cm³.', 'Weight = 691.025 × 7.85 ≈ 5424.54 g.'], a: '≈ 5.425 kg per metre (11.959 lb)' },
      { title: 'Aluminium flat bar', q: 'Weight of an aluminium flat bar 50 mm × 6 mm, 3 m long', steps: ['Area = 50 × 6 = 300 mm².', 'Volume = 300 × 3000 = 900,000 mm³ = 900 cm³.', 'Aluminium is 2.7 g/cm³: 900 × 2.7 = 2430 g.'], a: '2.43 kg (5.357 lb)' },
      { title: 'Weight of a steel bar (rebar)', q: 'Weight of a 16 mm mild steel bar, 12 m long', steps: ['Area = π/4 × 16² = 201.062 mm².', 'Volume = 201.062 × 12,000 mm = 2,412,743 mm³ = 2412.743 cm³.', 'Weight = 2412.743 × 7.85 g/cm³ ≈ 18,940 g. (Check: 16² ÷ 162 ≈ 1.58 kg/m × 12 m.)'], a: '≈ 18.94 kg (41.756 lb), or 1.578 kg per metre' }
    ],
    related: [['/pipe-weight-calculator', 'Pipe Weight Calculator'], ['/kg-to-lbs-converter', 'Kg to Lbs Converter'], ['/', 'Math Solver']],
    faqs: [
      { q: 'What is the density of steel?', a: 'Mild (carbon) steel is about 7850 kg/m³, which is 7.85 g/cm³ or 0.2836 lb/in³. Stainless steel is slightly heavier: about 7930 kg/m³ for grade 304 and 7980 kg/m³ for 316.' },
      { q: 'What is the formula for the weight of a steel round bar?', a: 'Weight = π/4 × D² × L × density. With D in mm and the answer in kg per metre for mild steel, this is D² × 0.006165, often written D²/162. A 12 mm bar weighs about 0.888 kg/m.' },
      { q: 'How do I calculate the weight of a steel plate or sheet?', a: 'Multiply length × width × thickness to get the volume and then by the density. A plate 1 m × 1 m × 1 mm of mild steel weighs 7.85 kg, so each millimetre of thickness adds 7.85 kg per square metre.' },
      { q: 'How do I calculate the weight of a steel pipe?', a: 'Use the ring area: A = π/4 × (D² − (D − 2t)²) = π × t × (D − t), where D is the outside diameter and t the wall thickness. Multiply by the length and the density. For mild steel, kg/m = 0.02466 × t × (D − t) with sizes in mm.' },
      { q: 'Why is my answer slightly different from a steel table?', a: 'Steel tables for angles, channels and beams include the rounded corners (root radii) of rolled sections and use nominal sizes, so they can differ from the sharp-corner value by a few per cent. For bars, plates and pipes the answer matches the tables.' },
      { q: 'How much does steel weigh?', a: 'The weight of steel is about 7850 kg per cubic metre (7.85 tonnes per m³), 7.85 g per cm³ or 490 lb per cubic foot, because that is the density of steel. So the steel weight of any piece is its volume × 7850 kg/m³: one metre of 10 mm round bar weighs 0.617 kg and a 1 m² sheet 1 mm thick weighs 7.85 kg.' },
      { q: 'How do I use this as a weight of steel bar calculator?', a: 'Choose the bar shape (round, square, flat, hex or octagon), enter the diameter or sides and the length, each in any unit, and the number of bars. You get the weight of one bar and all bars in kg and lb, plus kg per metre. For round mild steel bars in mm, kg/m = D² ÷ 162, so a 16 mm bar is about 1.58 kg/m.' }
    ]
  },
  pipe: {
    answer: { q: 'How do you calculate the weight of a pipe?', a: 'Find the ring area A = π × t × (D − t), where D is the outside diameter and t the wall thickness, then multiply by the length and the density. For mild steel with sizes in mm, kg per metre = 0.02466 × t × (D − t). Example: 60.3 mm OD, 3.9 mm wall → 0.02466 × 3.9 × 56.4 ≈ 5.42 kg/m.' },
    descCard: 'descPipe',
    howTitle: 'How to use the pipe weight calculator',
    how: [
      'Choose the <strong>material</strong>: mild steel, stainless steel 304 or 316, copper, aluminium and more, or enter your own density.',
      'Give the size as <strong>outside diameter + wall thickness</strong>, <strong>outside + inside diameter</strong>, or pick a <strong>standard size</strong> (NPS ⅛" to 12", Schedule 40 or 80). Each size can be in mm, cm, m, in, ft or yd.',
      'Enter the <strong>length</strong>, the number of pipes and, if you like, the price per kg, then press <strong>Calculate</strong>.'
    ],
    example: { q: 'Mild steel pipe, 60.3 mm OD × 3.9 mm wall, 6 m long', a: 'A = π × 3.9 × 56.4 = 691.025 mm², 5.425 kg/m, weight ≈ 32.547 kg (71.754 lb)' },
    examples: [
      { title: 'Standard pipe size', q: 'Weight of 2" Schedule 40 steel pipe per foot', steps: ['From the pipe table: OD = 2.375 in, wall = 0.154 in.', 'Area = π × 0.154 × (2.375 − 0.154) = 1.0745 in².', 'One foot is 12 in, and steel is 0.2836 lb/in³: 1.0745 × 12 × 0.2836 ≈ 3.657 lb.'], a: '≈ 3.66 lb/ft (5.44 kg/m)' },
      { title: 'Outside and inside diameter', q: 'Stainless steel 304 tube, OD 50 mm, ID 44 mm, 3 m', steps: ['Wall t = (50 − 44) ÷ 2 = 3 mm.', 'Area = π × 3 × (50 − 3) = 442.965 mm².', 'Per metre: 442.965 × 7.93 ÷ 1000 = 3.513 kg/m; × 3 m = 10.538 kg.'], a: '≈ 10.538 kg (23.233 lb)' }
    ],
    related: [['/steel-weight-calculator', 'Steel Weight Calculator'], ['/kg-to-lbs-converter', 'Kg to Lbs Converter'], ['/percentage-calculator', 'Percentage Calculator']],
    faqs: [
      { q: 'What is the formula for pipe weight per metre?', a: 'Weight per metre = π × t × (D − t) × density. With D and t in mm and mild steel (7850 kg/m³), this is kg/m = 0.02466 × t × (D − t). For stainless steel 304 use about 0.02491 instead of 0.02466.' },
      { q: 'What is the formula for pipe weight in pounds per foot?', a: 'For carbon steel with sizes in inches: lb/ft = 10.69 × t × (D − t), where D is the outside diameter and t the wall thickness. This is the formula used in the ASME B36.10 pipe tables.' },
      { q: 'What do NPS and schedule mean?', a: 'NPS (nominal pipe size) is the trade size of a pipe, such as 2". For NPS 1/8" to 12" the real outside diameter is a little larger, for example 2.375 in for 2". The schedule sets the wall thickness: Schedule 80 has a thicker wall than Schedule 40.' },
      { q: 'Does the weight depend on what flows inside the pipe?', a: 'No. The weight is for the empty pipe. The calculator also shows the inside volume in litres, so you can add the weight of water (1 kg per litre) if the pipe will be full.' },
      { q: 'Is a tube the same as a pipe for this calculator?', a: 'Yes. Any round hollow section works: enter its outside diameter and wall thickness (or inside diameter). For square and rectangular tubes use the Steel Weight Calculator.' }
    ]
  },
  autoloan: {
    answer: { q: 'How do you calculate a car payment?', a: 'Use the loan formula M = P × r ÷ (1 − (1 + r)^−n), where P is the amount borrowed, r is the annual interest rate divided by 12 and n is the number of monthly payments. For a $27,000 loan at 6.5% for 60 months, r = 0.065 ÷ 12 and the payment is about $528.29 a month, with $4,697.16 of interest in total.' },
    descCard: 'descAutoloan',
    howTitle: 'How to use the auto loan calculator',
    how: [
      'Choose what you want to find: your <strong>monthly payment</strong> from the car price, or the <strong>car price you can afford</strong> from a monthly budget.',
      'Enter the car price (or the monthly payment), the <strong>loan term</strong> in months or years and the <strong>interest rate (APR)</strong>. Use 0 for a 0% finance deal.',
      'Add any <strong>down payment</strong>, <strong>trade-in value</strong>, amount still owed on the trade-in, cash rebate, <strong>sales tax %</strong> and fees. Leave a box empty if it does not apply.',
      'Tick whether the tax and fees are added to the loan, then press <strong>Calculate</strong> to see the payment, the total interest, the total cost and a year-by-year amortization schedule.'
    ],
    example: { q: '$30,000 car, $3,000 down, 6.5% APR for 60 months', a: 'Loan $27,000, payment ≈ $528.29 a month, total interest ≈ $4,697.16' },
    examples: [
      { title: 'Calculate my car payment', q: 'A $30,000 car with $3,000 down, financed at 6.5% APR for 60 months', steps: ['Amount borrowed: P = 30,000 − 3,000 = $27,000.', 'Monthly rate r = 6.5% ÷ 12 = 0.5417%, and n = 60 payments.', 'M = 27,000 × r ÷ (1 − (1 + r)^−60) ≈ $528.29.', 'Total paid = 528.29 × 60 ≈ $31,697.16, so the interest is about $4,697.16.'], a: '≈ $528.29 a month, $4,697.16 interest' },
      { title: 'Trade-in, sales tax and fees in the loan', q: '$35,000 car, $5,000 down, $8,000 trade-in with $2,000 still owed, 7% sales tax on the price after trade-in, $500 fees, all financed at 6% for 60 months', steps: ['Sales tax = 7% × (35,000 − 8,000) = $1,890.', 'Loan = 35,000 − 5,000 − 8,000 + 2,000 owed + 1,890 tax + 500 fees = $26,390.', 'M = 26,390 × 0.005 ÷ (1 − 1.005^−60) ≈ $510.19.'], a: '≈ $510.19 a month, $4,221.56 interest' },
      { title: 'What car price fits my budget?', q: 'I can pay $500 a month for 60 months at 6.5% and have $3,000 down', steps: ['Loan you can afford: P = 500 × (1 − (1 + r)^−60) ÷ r with r = 6.5% ÷ 12, about $25,554.34.', 'Add the down payment: 25,554.34 + 3,000.'], a: 'A car price of about $28,554 (before tax and fees)' }
    ],
    related: [['/percentage-calculator', 'Percentage Calculator'], ['/kg-to-lbs-converter', 'Kg to Lbs Converter'], ['/', 'Math Solver']],
    faqs: [
      { q: 'How do I estimate car payments before I buy?', a: 'Use this auto payment calculator with the price you expect to pay, your down payment and trade-in, and the interest rate you have been offered or pre-approved for. It works as a car buying estimator: it shows the monthly payment, the total interest and the total cost, so you can compare cars, terms and lenders before you visit a dealer.' },
      { q: 'How is interest on a car loan worked out?', a: 'Each month the lender charges interest on the balance still owed: balance × APR ÷ 12. The rest of your payment reduces the balance. Early payments are mostly interest and later ones mostly principal, which the amortization schedule shows year by year. This car payment interest calculator adds up all of it as the total interest.' },
      { q: 'Is a longer loan term better?', a: 'A longer term lowers the monthly payment but raises the total interest. For a $27,000 loan at 6.5%, 48 months costs $640.30 a month and $3,734.58 interest, 60 months $528.29 and $4,697.16, and 72 months $453.87 and $5,678.50. A long loan can also leave you owing more than the car is worth for several years.' },
      { q: 'Is sales tax charged before or after the trade-in?', a: 'In most US states sales tax is charged on the price minus the trade-in value, which saves tax. A few states, including California, Hawaii, Kentucky, Maryland, Michigan, Montana and Virginia, and the District of Columbia, tax the full price. Untick the box if your state taxes the full price, or set the tax to 0 where there is no sales tax.' },
      { q: 'Should I choose a cash rebate or a low interest rate?', a: 'Work out the total cost of both. On a $30,000 car over 60 months, a 0% deal costs $30,000, while a $3,000 rebate with 5.9% finance costs $27,000 plus $4,243.87 interest, $31,243.87. Here the 0% deal is cheaper; with a bigger rebate or a lower rate the answer can change.' },
      { q: 'Can I use it as a general loan calculator?', a: 'Yes. For any fixed-rate loan repaid monthly, enter the amount as the price, leave tax, trade-in and fees empty, and set the term and rate. It gives the same payment as any standard loan calculator, which makes it a handy payment calculator for car loans, personal loans and other instalment loans.' },
      { q: 'What is the monthly payment on a $20,000, $25,000 or $30,000 car loan?', a: 'At 6.5% APR with nothing down: a $20,000 loan costs $391.32 a month over 60 months ($3,479.38 interest) or $336.20 over 72 months; a $25,000 loan costs $489.15 over 60 months ($4,349.22 interest) or $420.25 over 72 months; a $30,000 loan costs $586.98 over 60 months ($5,219.07 interest) or $504.30 over 72 months. Over 48 months the payments are $474.30, $592.87 and $711.45.' },
      { q: 'What is the monthly payment on a $35,000, $40,000 or $50,000 car loan?', a: 'At 6.5% APR: a $35,000 loan costs $684.82 a month over 60 months or $588.35 over 72 months; a $40,000 loan costs $782.65 over 60 months ($6,958.76 interest) or $672.40 over 72 months; a $50,000 loan costs $978.31 over 60 months ($8,698.44 interest) or $840.50 over 72 months. Enter your own rate, term and down payment above for an exact figure.' },
      { q: 'How much does the interest rate change a car payment?', a: 'On a $30,000 loan over 60 months, 6.5% APR gives $586.98 a month and $5,219.07 interest, 7% gives $594.04 and $5,642.16, and 9% gives $622.75 and $7,365.04. A rate 2.5 points higher costs about $2,146 more over the loan, which is why it pays to compare offers from banks, credit unions and the dealer, and to improve your credit score before you borrow.' },
      { q: 'How much car can I afford?', a: 'A common rule of thumb is 20/4/10: put at least 20% down, borrow for no more than 4 years (48 months), and keep the payment plus insurance and running costs under about 10% of your gross monthly income. On a $60,000 salary that is about $500 a month in total. Use the "car price I can afford" option above: enter the monthly amount you are comfortable with, the term, the rate and your down payment, and it works backwards to the car price.' },
      { q: 'Is a car loan calculator the same as a car finance calculator?', a: 'Yes for a standard car loan, also called hire purchase (HP) in the UK: you borrow a fixed amount and repay it in equal monthly instalments, which is exactly what this calculator works out, in $, £, €, ₹ or Rs. It does not model a PCP or lease deal, where a large final (balloon) payment is left at the end, so for those use the figures your lender gives you.' },
      { q: 'Does paying off a car loan early save money?', a: 'Usually yes. Interest is charged on the balance still owed, so extra payments reduce the balance and every later interest charge. Most of the interest is paid in the first years, as the amortization schedule shows, so early overpayments save the most. Check your agreement first: a few lenders charge a prepayment fee, and some precomputed-interest loans save less.' }
    ]
  },
  bac: {
    answer: { q: 'How is blood alcohol concentration (BAC) calculated?', a: 'With the Widmark formula: BAC (%) = grams of alcohol ÷ (body weight in grams × r) × 100 − 0.015 × hours since drinking started, where r is about 0.68 for men and 0.55 for women. Three 12 oz (355 mL) beers at 5% contain about 42 g of alcohol, which gives an 80 kg man a peak of about 0.077%, or about 0.062% one hour later. It is only an estimate.' },
    descCard: 'descBac',
    howTitle: 'How to use the BAC calculator',
    how: [
      'Choose <strong>male or female</strong> and enter your <strong>body weight</strong> in kg or lb.',
      'Enter the <strong>time since your first drink</strong> in hours and minutes.',
      'Add each drink: pick beer, wine or spirits (the size and alcohol % fill in, and you can change them), and enter <strong>how many</strong>. Use “Add another drink” for different drinks.',
      'Press <strong>Calculate</strong> to see the estimated BAC, what that level usually means, and roughly how long until it is back to zero.'
    ],
    example: { q: 'Man, 80 kg, three 355 mL beers at 5%, first drink 1 hour ago', a: '42 g alcohol → 0.0772% − 0.015 = about 0.062% BAC, back to zero in about 4 hours' },
    examples: [
      { title: 'How many beers does it take to get to .08?', q: 'Roughly how many 12 oz (355 mL) 5% beers bring an 80 kg man and a 65 kg woman to 0.08% BAC?', steps: ['One beer contains 355 × 0.05 × 0.789 ≈ 14 g of alcohol (one US standard drink).', 'Man: 0.08% needs 0.0008 × 80,000 g × 0.68 ≈ 43.5 g, about 3.1 beers drunk quickly.', 'Woman: 0.0008 × 65,000 g × 0.55 ≈ 28.6 g, about 2 beers.', 'The body removes about 0.015% an hour, so drinking more slowly lowers the peak.'], a: 'About 3 beers for the man and 2 for the woman (estimates only; impairment starts well before 0.08%)' },
      { title: 'Mixed drinks over an evening', q: 'A 140 lb woman has two 5 oz glasses of 12% wine and one 44 mL shot of 40% spirit; her first drink was 2 h 30 min ago', steps: ['Wine: 2 × 5 fl oz (147.9 mL) × 12% × 0.789 ≈ 28.0 g. Spirit: 44 × 40% × 0.789 ≈ 13.9 g. Total ≈ 41.9 g.', 'Body weight 63.5 kg, r = 0.55: peak = 41.9 ÷ (63,503 × 0.55) × 100 ≈ 0.120%.', 'Minus 0.015 × 2.5 h = 0.0375.'], a: '≈ 0.082% BAC, about 5 h 30 min until zero' }
    ],
    related: [['/kg-to-lbs-converter', 'Kg to Lbs Converter'], ['/percentage-calculator', 'Percentage Calculator'], ['/age-calculator', 'Age Calculator']],
    faqs: [
      { q: 'What alcohol level is considered drunk?', a: 'Legally, a BAC of 0.08% or more counts as impaired driving in every US state except Utah, where the limit is 0.05%, and in Canada, England, Wales and Northern Ireland. Scotland and most of Europe use 0.05%, and many countries set lower limits for new and professional drivers. Judgement and reaction time are affected well below these limits.' },
      { q: '.08 BAC is how many drinks?', a: 'By the Widmark estimate, about 3 US standard drinks in a short time bring an 80 kg (176 lb) man to around 0.08%, and about 2 do the same for a 65 kg (143 lb) woman. A standard drink is 14 g of alcohol: 12 oz of 5% beer, 5 oz of 12% wine or 1.5 oz of 40% spirits. Real values vary a lot, so never count drinks to decide whether to drive.' },
      { q: 'How long does it take to get drunk?', a: 'Alcohol reaches the blood within minutes, and BAC usually peaks about 30 to 90 minutes after drinking. It rises faster on an empty stomach, with stronger drinks, when drinking quickly, and in people with less body weight. The calculator assumes all the alcohol has been absorbed, which gives the highest likely value for the time entered.' },
      { q: 'How long does alcohol stay in the blood?', a: 'The liver removes alcohol at a fairly steady rate, on average about 0.015% BAC per hour (typically 0.010 to 0.020%). So a BAC of 0.08% takes over 5 hours to reach zero. Coffee, cold showers and sleep do not speed this up; only time does.' },
      { q: 'How does BAC testing work?', a: 'Police usually measure breath alcohol with a breathalyser and convert it to blood alcohol (US devices assume 2,100 mL of breath holds as much alcohol as 1 mL of blood). An evidential breath test or a blood test is used for court. A calculator like this cannot replace a test, because food, health, medicines and drinking speed all change the real value.' },
      { q: 'How are alcohol levels in blood written?', a: 'In the US BAC is a percentage: 0.08% means 0.08 g of alcohol per 100 mL of blood. The UK writes the same limit as 80 mg per 100 mL, and much of Europe uses per mille (‰), so 0.08% = 0.8‰. The calculator shows all three.' },
      { q: 'Can I use it as a beverage calculator for standard drinks?', a: 'Yes. Grams of alcohol = volume in mL × ABV × 0.789, and the working shows the grams in each drink and the total in US standard drinks (14 g). For UK units divide the grams by 7.89 (one unit is 10 mL of pure alcohol): a 750 mL bottle of 13% wine holds about 77 g of alcohol, roughly 5.5 US standard drinks or 9.75 UK units.' },
      { q: 'Is BAC alcohol driving advice?', a: 'No. Use the result to learn how alcohol, body weight and time affect BAC, not to decide whether you can drive. Any alcohol slows reaction time, and the only safe BAC for driving is zero. If you have been drinking, use a taxi, public transport or a sober driver.' },
      { q: 'What is the BAC of one beer? (BAC chart by weight)', a: 'One US standard drink (a 12 oz beer at 5%, a 5 oz glass of 12% wine or a 1.5 oz shot of 40% spirits, each about 14 g of alcohol as defined by the US National Institute on Alcohol Abuse and Alcoholism) gives an estimated peak BAC of about 0.030% for a 150 lb man, 0.025% for a 180 lb man and 0.023% for a 200 lb man, and about 0.047% for a 120 lb woman, 0.040% for a 140 lb woman and 0.035% for a 160 lb woman. Each extra drink adds roughly the same again, and about 0.015% is removed every hour.' },
      { q: 'How many shots does it take to reach .08?', a: 'A 1.5 oz (44 mL) shot of 40% spirits holds about the same alcohol as a 12 oz beer, so the counts are the same: about 2 shots drunk quickly bring a 140 lb woman to around 0.08%, and 3 shots bring a 150 lb man to about 0.09%. Four shots in an hour give a 130 lb woman an estimated 0.158%, about twice the US driving limit, and it would take her more than 10 hours to get back to zero.' },
      { q: 'How many drinks to reach 0.05 BAC?', a: 'For a 180 lb (82 kg) man, about 2 standard drinks in a short time reach an estimated 0.050%; for a 140 lb (64 kg) woman, a little over 1 drink does (one gives about 0.040%, two about 0.080%). This matters in Utah, Scotland, Ireland and most of Europe, where 0.05% is the driving limit. Many people are noticeably affected at this level.' },
      { q: 'How long does it take to get from .08 to zero?', a: 'At the average rate of 0.015% per hour, 0.08% takes about 5 hours 20 minutes to reach zero, 0.10% about 6 hours 40 minutes and 0.15% about 10 hours. Someone who goes to bed with a BAC of 0.15% can still be over 0.08% after 4 hours of sleep. Nothing speeds this up: coffee, water, food and showers do not lower BAC once the alcohol is in the blood.' },
      { q: 'Does eating food lower your BAC?', a: 'Food in the stomach slows the absorption of alcohol, so the peak BAC is lower and comes later than on an empty stomach, and studies show peaks can be noticeably lower after a meal. It does not remove alcohol that is already in the blood, and the total still has to be cleared by the liver at about 0.015% per hour. The calculator ignores food and gives the higher, empty-stomach estimate, which is the cautious one.' }
    ]
  },
  acdc: {
    answer: { q: 'How do you convert AC voltage to DC?', a: 'Find the peak voltage first: V_peak = V_RMS × √2. An ideal full-wave rectifier gives V_DC = 2 × V_peak / π ≈ 0.637 × V_peak, and a half-wave rectifier gives V_peak / π ≈ 0.318 × V_peak. So 230 V RMS gives about 207 V DC with a full-wave bridge.' },
    descCard: 'descAcdc',
    howTitle: 'How to use the AC to DC calculator',
    how: [
      'Enter the AC voltage, for example <strong>230</strong> for UK or Indian mains, or <strong>120</strong> for US or Canadian mains.',
      'Choose whether that value is the <strong>RMS</strong> voltage (what a multimeter shows for mains) or the <strong>peak</strong> voltage.',
      'Choose a <strong>full-wave (bridge)</strong> or <strong>half-wave</strong> rectifier and press <strong>Calculate</strong>.'
    ],
    example: { q: '230 V RMS, full-wave bridge rectifier', a: 'V_peak = 230 × √2 ≈ 325.27 V, V_DC = 2·V_peak/π ≈ 207.07 V' },
    faqs: [
      { q: 'What is the formula for AC to DC conversion?', a: 'For an ideal full-wave rectifier V_DC = 2·V_peak/π ≈ 0.637·V_peak. For a half-wave rectifier V_DC = V_peak/π ≈ 0.318·V_peak. From RMS voltage, first use V_peak = V_RMS × √2.' },
      { q: 'What is the difference between RMS and peak voltage?', a: 'Peak voltage is the highest point of the AC wave. RMS is the equivalent heating value that meters display; for a sine wave V_peak = √2 × V_RMS, so 230 V RMS is about 325 V peak and 120 V RMS is about 170 V peak.' },
      { q: 'What DC voltage do 230 V and 120 V mains give?', a: 'With an ideal full-wave bridge rectifier, 230 V RMS (UK, India) gives about 207 V average DC and 120 V RMS (US, Canada) gives about 108 V. A half-wave rectifier gives about 104 V and 54 V respectively.' },
      { q: 'Are diode voltage drops included?', a: 'No. The results are for ideal diodes without a smoothing capacitor. Real circuits lose roughly 0.7 V per conducting silicon diode (about 1.4 V for a bridge).' }
    ]
  }
};

module.exports = { CALC_CONTENT, REVIEWED };
