// Page-specific text for each calculator page (rendered on the server).
// Each calculator page gets its own description, "how to use" steps, a worked example
// and FAQs (also published as FAQPage structured data). Keep answers accurate to what
// the tools actually do.

// when the page text was last checked against the solver (shown on the page and as dateModified)
const REVIEWED = '2026-11-27';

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
      { q: 'Which courses and exams is it useful for?', a: 'High school, A-level and college math and maths in any country: for example GCSE and A-level maths in the UK, Common Core, SAT and AP Calculus in the US and Canada, CBSE and JEE maths in India, and first-year university calculus and linear algebra.' }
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
      { q: 'Where is the GCF used?', a: 'To simplify fractions (divide the top and bottom by their GCF), to factorise algebraic expressions, and to split things into the largest equal groups.' }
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
      { title: 'Increase and decrease by a percentage', q: 'Increase 200 by 15%, and decrease 80 by 25%', steps: ['Increase: 200 × (1 + 0.15) = 200 × 1.15 = 230.', 'Decrease: 80 × (1 − 0.25) = 80 × 0.75 = 60.'], a: '230 and 60' }
    ],
    related: [['/proportion-calculator', 'Proportion Calculator'], ['/lcm-calculator', 'LCM Calculator'], ['/age-calculator', 'Age Calculator']],
    faqs: [
      { q: 'How do I calculate a percentage of a number?', a: 'Divide the percentage by 100 and multiply by the number. For example, 20% of 150 = 0.2 × 150 = 30.' },
      { q: 'How do I work out percentage increase or decrease?', a: 'Subtract the original value from the new value, divide by the original value and multiply by 100. A positive answer is an increase and a negative answer is a decrease.' },
      { q: 'How do I add VAT or sales tax?', a: 'Use "Increase Y by X%". For example, adding 20% UK VAT to £50 gives 50 × 1.2 = £60, and adding 13% Canadian HST to $80 gives 80 × 1.13 = $90.40.' },
      { q: 'How do I find a discount price?', a: 'Use "Decrease Y by X%". For example, 25% off $40 is 40 × 0.75 = $30.' }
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
    faqs: [
      { q: 'How is the exact age calculated?', a: 'The calculator counts whole years first, then whole months, then the remaining days, using the real length of each month instead of dividing by 365.' },
      { q: 'Does it handle leap years and people born on 29 February?', a: 'Yes. Leap years are counted correctly, including birthdays on 29 February.' },
      { q: 'What else does it show?', a: 'Besides years, months and days, it shows the total number of days lived and the total number of hours lived.' },
      { q: 'Can I enter a future date?', a: 'No. A date of birth in the future is rejected with a clear message.' }
    ]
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
      { q: 'Are the answers exact?', a: 'Yes. The calculator works with exact fractions, so an inverse such as [[−2, 1], [3/2, −1/2]] is shown with fractions instead of rounded decimals.' }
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
      { q: 'What grade points does each letter get?', a: 'On the 4.0 scale: A+ and A = 4.0, A− = 3.7, B+ = 3.3, B = 3.0, B− = 2.7, C+ = 2.3, C = 2.0, C− = 1.7, D+ = 1.3, D = 1.0, D− = 0.7 and F = 0. On the 4.33 scale A+ is 4.33 and the minus and plus grades use thirds (3.67, 3.33 and so on).' }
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
