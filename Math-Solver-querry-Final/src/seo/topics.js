// Text of the topic calculator pages (/derivative-calculator, /integral-calculator, ...).
// Every worked example is solved by our own solver: "tex" is the exact answer it gives for "try"
// (checked by scripts/check-seo.js). \( \) is drawn as a formula on the page. FAQ text is
// also published as FAQPage data, so it stays plain.
const REVIEWED = '2026-12-10';

const TOPIC_CONTENT = {
  derivative: {
    answer: { q: 'How do you find the derivative of a function?', a: 'Work from the outside in and apply one rule at a time. Bring powers down with the power rule (the derivative of xⁿ is n·xⁿ⁻¹), use the product or quotient rule when functions are multiplied or divided, and use the chain rule when one function sits inside another. Then simplify.' },
    intro: { title: 'What is a derivative?', paras: [
      'The derivative of a function tells you how fast it is changing at each point. On a graph, \\(f\'(x)\\) is the slope of the tangent line at x. If \\(f(x)\\) is the distance travelled after x seconds, then \\(f\'(x)\\) is the speed at that moment.',
      'Formally, the derivative is a limit: \\(f\'(x) = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}\\). You would rarely use that definition for a long function. Instead, a small set of rules, all proved from the limit, lets you differentiate almost anything you meet in school or first-year university.',
      'This derivative calculator applies those rules in the same order you would on paper, and names the rule used on each line, so you can compare it with your own working.'
    ] },
    howTitle: 'How to use the derivative calculator',
    how: [
      'Type the function in the box, for example <code>x^2 sin(3x)</code>. You do not need to write d/dx: this page adds it for you. Use <code>^</code> for powers and <code>/</code> for fractions.',
      'Press <strong>Calculate</strong>. The variable is recognised from your question, so <code>t^3 - 4t</code> is differentiated with respect to t.',
      'Read the steps: the function, the rule that applies, each part differentiated, and the simplified answer.',
      'For a higher derivative, open the keyboard and use the <strong>d²/dx²</strong> key, then type the function.'
    ],
    rules: { title: 'Differentiation rules you need', items: [
      'Power rule: \\(\\frac{d}{dx}x^n = nx^{n-1}\\)',
      'Constant multiple and sum: \\((af + bg)\' = af\' + bg\'\\)',
      'Product rule: \\((uv)\' = u\'v + uv\'\\)',
      'Quotient rule: \\(\\left(\\frac{u}{v}\\right)\' = \\frac{u\'v - uv\'}{v^2}\\)',
      'Chain rule: \\(\\frac{d}{dx}f(g(x)) = f\'(g(x)) \\cdot g\'(x)\\)',
      'Common functions: \\((\\sin x)\' = \\cos x\\), \\((\\cos x)\' = -\\sin x\\), \\((e^x)\' = e^x\\), \\((\\ln x)\' = \\frac{1}{x}\\)'
    ] },
    examples: [
      { title: 'A polynomial with the power rule', q: 'Differentiate \\(3x^4 - 5x^2 + 7\\)', steps: ['Differentiate each term on its own.', '\\(3x^4\\) becomes \\(3 \\cdot 4x^3 = 12x^3\\).', '\\(-5x^2\\) becomes \\(-5 \\cdot 2x = -10x\\).', 'The constant 7 does not change, so its derivative is 0.'], tex: "f'(x) = 12x^{3} - 10x", try: '3x^4-5x^2+7' },
      { title: 'Product rule and chain rule together', q: 'Differentiate \\(x^2 \\sin(3x)\\)', steps: ['Let \\(u = x^2\\) and \\(v = \\sin(3x)\\).', '\\(u\' = 2x\\). By the chain rule, \\(v\' = 3\\cos(3x)\\).', 'Put them into \\(u\'v + uv\'\\): \\(2x \\cdot \\sin(3x) + x^2 \\cdot 3\\cos(3x)\\).'], tex: "f'(x) = 2x \\sin\\left(3x\\right) + 3x^{2} \\cos\\left(3x\\right)", try: 'x^2\\sin\\left(3x\\right)' },
      { title: 'A fraction with the quotient rule', q: 'Differentiate \\(\\frac{x^2 + 1}{x - 1}\\)', steps: ['Let \\(u = x^2 + 1\\) and \\(v = x - 1\\), so \\(u\' = 2x\\) and \\(v\' = 1\\).', 'Quotient rule: \\(\\frac{2x(x - 1) - (x^2 + 1)}{(x - 1)^2}\\).', 'Expand the top: \\(2x^2 - 2x - x^2 - 1 = x^2 - 2x - 1\\).'], tex: "f'(x) = \\frac{x^{2} - 2x - 1}{(x - 1)^{2}}", try: '\\frac{x^2+1}{x-1}' }
    ],
    mistakes: [
      '<strong>Multiplying the derivatives of a product.</strong> The derivative of \\(uv\\) is not \\(u\'v\'\\). Both terms of the product rule are needed.',
      '<strong>Forgetting the inside function.</strong> The derivative of \\(\\sin(3x)\\) is \\(3\\cos(3x)\\), not \\(\\cos(3x)\\).',
      '<strong>Swapping the quotient rule.</strong> The order on top matters: \\(u\'v\\) comes first, then subtract \\(uv\'\\).',
      '<strong>Using the power rule on \\(e^x\\).</strong> The power rule is for a variable raised to a number. The derivative of \\(e^x\\) is \\(e^x\\), not \\(xe^{x-1}\\).'
    ],
    faqs: [
      { q: 'Does this derivative calculator show the steps?', a: 'Yes. It shows the rule used on each line (power, product, quotient or chain rule), the derivative of each part, and the simplified final answer.' },
      { q: 'Can it find a second derivative?', a: 'Yes. Use the d²/dx² key on the keyboard and then type the function. For x⁴ the second derivative is 12x².' },
      { q: 'Which functions can I differentiate?', a: 'Polynomials, fractions, roots, powers, exponentials, logarithms, trigonometric and inverse trigonometric functions, and products, quotients and compositions of them.' },
      { q: 'What is the difference between a derivative and a differential?', a: 'The derivative dy/dx is a rate of change. The differential dy = f′(x) dx is the small change in y that goes with a small change dx in x. You need the derivative first to write the differential.' },
      { q: 'How can I check a derivative?', a: 'Integrate it. If you get the original function back, apart from a constant, the derivative is right. You can do this with our integral calculator.' }
    ]
  },

  integral: {
    answer: { q: 'How do you solve an integral step by step?', a: 'First look for a standard form, such as the power rule ∫xⁿ dx = xⁿ⁺¹/(n + 1) + C. If the integrand contains a function and its derivative, use substitution. If it is a product such as x·eˣ, use integration by parts. For a definite integral, put the two limits into the antiderivative and subtract.' },
    intro: { title: 'What is an integral?', paras: [
      'Integration is the reverse of differentiation. An <em>indefinite</em> integral \\(\\int f(x)\\,dx\\) asks for every function whose derivative is \\(f(x)\\). Those functions differ only by a constant, which is why the answer ends in + C.',
      'A <em>definite</em> integral \\(\\int_a^b f(x)\\,dx\\) is a number. It measures the signed area between the curve and the x-axis from a to b: area above the axis counts as positive and area below it as negative. The two ideas are linked by the fundamental theorem of calculus, \\(\\int_a^b f(x)\\,dx = F(b) - F(a)\\), where F is any antiderivative of f.',
      'This integral calculator handles both kinds. It names the method at each stage and finishes an indefinite integral by differentiating the answer as a check.'
    ] },
    howTitle: 'How to use the integral calculator',
    how: [
      'For an indefinite integral, type only the function, for example <code>x^2 e^x</code>. This page adds the integral sign and dx.',
      'For a definite integral, open the keyboard and press the <strong>∫ₐᵇ</strong> key, then fill in the lower limit, the upper limit, the function and dx.',
      'Press <strong>Calculate</strong> to see the method, the antiderivative, and the value between the limits if you gave them.'
    ],
    rules: { title: 'Integration rules and formulas', items: [
      'Power rule: \\(\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C\\) for \\(n \\ne -1\\)',
      'Reciprocal: \\(\\int \\frac{1}{x}\\,dx = \\ln|x| + C\\)',
      'Exponential: \\(\\int e^{kx}\\,dx = \\frac{e^{kx}}{k} + C\\)',
      'Trigonometric: \\(\\int \\cos x\\,dx = \\sin x + C\\) and \\(\\int \\sin x\\,dx = -\\cos x + C\\)',
      'Substitution: \\(\\int f(g(x))g\'(x)\\,dx = \\int f(u)\\,du\\) with \\(u = g(x)\\)',
      'Integration by parts: \\(\\int u\\,dv = uv - \\int v\\,du\\)'
    ] },
    examples: [
      { title: 'A definite integral with the power rule', q: 'Evaluate \\(\\int_0^3 x^2\\,dx\\)', steps: ['Antiderivative: \\(F(x) = \\frac{x^3}{3}\\).', 'Upper limit: \\(F(3) = \\frac{27}{3} = 9\\).', 'Lower limit: \\(F(0) = 0\\).', 'Subtract: \\(9 - 0 = 9\\).'], tex: '9', try: '\\int_0^3 x^2\\,dx' },
      { title: 'Substitution', q: 'Find \\(\\int 2x\\cos(x^2)\\,dx\\)', steps: ['The derivative of \\(x^2\\) is \\(2x\\), and \\(2x\\) is already there, so let \\(u = x^2\\).', 'Then \\(du = 2x\\,dx\\) and the integral becomes \\(\\int \\cos u\\,du = \\sin u + C\\).', 'Put \\(u = x^2\\) back.'], tex: '\\sin\\left(x^{2}\\right) + C', try: '\\int 2x\\cos\\left(x^2\\right)dx' },
      { title: 'Integration by parts, used twice', q: 'Find \\(\\int x^2 e^x\\,dx\\)', steps: ['Let \\(u = x^2\\) and \\(dv = e^x\\,dx\\). This gives \\(x^2e^x - \\int 2xe^x\\,dx\\).', 'Use parts again with \\(u = 2x\\): \\(\\int 2xe^x\\,dx = 2xe^x - 2e^x\\).', 'Subtract the second result from the first and add C.'], tex: 'x^{2} e^{x} - 2x e^{x} + 2e^{x} + C', try: 'x^2e^x' }
    ],
    mistakes: [
      '<strong>Leaving out + C.</strong> An indefinite integral is a family of functions. A definite integral is a number and has no C.',
      '<strong>Using the power rule on \\(\\frac{1}{x}\\).</strong> With \\(n = -1\\) you would divide by 0. The answer is \\(\\ln|x| + C\\).',
      '<strong>Mixing u and x after a substitution.</strong> Change the function, dx and, for a definite integral, the limits as well.',
      '<strong>Integrating a product factor by factor.</strong> \\(\\int uv\\,dx\\) is not \\(\\int u\\,dx \\cdot \\int v\\,dx\\). Try substitution or parts.'
    ],
    faqs: [
      { q: 'What is the difference between a definite and an indefinite integral?', a: 'An indefinite integral has no limits and gives a function plus a constant C. A definite integral has a lower and an upper limit and gives a number, the signed area under the curve between them.' },
      { q: 'Can this integral calculator do improper integrals?', a: 'Yes, when they converge to a value it can find exactly. For example, the integral of 1/x² from 1 to infinity is 1.' },
      { q: 'Why does the answer include + C?', a: 'Because the derivative of a constant is 0. x² + 1 and x² + 5 have the same derivative, 2x, so the integral of 2x is x² plus an unknown constant.' },
      { q: 'What if an integral has no simple answer?', a: 'Some functions, such as e^(−x²), have no antiderivative made of ordinary functions. The calculator tells you when it cannot solve an integral instead of guessing.' },
      { q: 'How do I choose between substitution and integration by parts?', a: 'Try substitution first: look for an inside function whose derivative is also in the integral. If there is none and you have a product such as x·eˣ, x·sin x or x·ln x, use integration by parts.' }
    ]
  },

  limit: {
    answer: { q: 'How do you find a limit?', a: "Substitute the value first. If you get an ordinary number, that is the limit. If you get 0/0 or ∞/∞, rewrite the expression by factoring, rationalising or dividing by the highest power, or use L'Hôpital's rule, and then substitute again." },
    intro: { title: 'What is a limit?', paras: [
      'A limit describes the value a function gets closer and closer to as x approaches some number. We write \\(\\lim_{x \\to a} f(x) = L\\). The function does not have to reach L, and it does not even have to be defined at a. Only the values near a matter.',
      'For example, \\(\\frac{x^2 - 4}{x - 2}\\) has no value at \\(x = 2\\), because the bottom is 0 there. Yet for x close to 2 the fraction is close to 4, so the limit is 4. Limits at infinity ask a similar question: what does the function settle towards as x grows without bound?',
      'Limits are the foundation of calculus. Derivatives and definite integrals are both defined as limits, and continuity means that the limit at a point equals the value of the function there.'
    ] },
    howTitle: 'How to use the limit calculator',
    how: [
      'Open the keyboard and press the <strong>lim</strong> key (or <strong>lim∞</strong> for a limit at infinity).',
      'Fill in the number that x approaches, then type the function after it.',
      'Press <strong>Calculate</strong>. You see the form you get by direct substitution, the method used to resolve it, and the value of the limit.',
      'For a one-sided limit, write a plus or minus sign as a power of the number, for example <code>0^+</code>.'
    ],
    rules: { title: 'Limit laws and useful results', items: [
      'Sum, product and quotient: the limit of a sum, product or quotient is the sum, product or quotient of the limits, as long as each limit exists and you do not divide by 0.',
      'A famous limit: \\(\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1\\)',
      'The number e: \\(\\lim_{x \\to \\infty} \\left(1 + \\frac{k}{x}\\right)^x = e^k\\)',
      'L\'Hôpital\'s rule: for the forms \\(\\frac{0}{0}\\) and \\(\\frac{\\infty}{\\infty}\\), \\(\\lim \\frac{f(x)}{g(x)} = \\lim \\frac{f\'(x)}{g\'(x)}\\) if the second limit exists',
      'Rational functions at infinity: if the top and bottom have the same degree, the limit is the ratio of the leading coefficients.'
    ] },
    examples: [
      { title: 'A 0/0 form solved by factoring', q: 'Find \\(\\lim_{x \\to 2} \\frac{x^2 - 4}{x - 2}\\)', steps: ['Substituting \\(x = 2\\) gives \\(\\frac{0}{0}\\), so rewrite the fraction.', 'Factor the top: \\((x - 2)(x + 2)\\).', 'Cancel \\(x - 2\\), which is not 0 near the limit. This leaves \\(x + 2\\).', 'Substitute \\(x = 2\\) to get 4.'], tex: '4', try: '\\lim_{x\\to2}\\frac{x^2-4}{x-2}' },
      { title: 'A limit with a square root', q: 'Find \\(\\lim_{x \\to 0} \\frac{\\sqrt{x + 4} - 2}{x}\\)', steps: ['Substitution gives \\(\\frac{0}{0}\\).', 'Use L\'Hôpital\'s rule. The derivative of the top is \\(\\frac{1}{2\\sqrt{x + 4}}\\) and the derivative of the bottom is 1.', 'Substitute \\(x = 0\\): \\(\\frac{1}{2\\sqrt{4}} = \\frac{1}{4}\\).'], tex: '\\frac{1}{4}', try: '\\lim_{x\\to0}\\frac{\\sqrt{x+4}-2}{x}' },
      { title: 'A limit at infinity', q: 'Find \\(\\lim_{x \\to \\infty} \\frac{3x^2 + 2x}{5x^2 - 1}\\)', steps: ['The top and the bottom both grow without bound, so divide every term by \\(x^2\\), the highest power.', 'This gives \\(\\frac{3 + \\frac{2}{x}}{5 - \\frac{1}{x^2}}\\).', 'As x grows, \\(\\frac{2}{x}\\) and \\(\\frac{1}{x^2}\\) go to 0, which leaves \\(\\frac{3}{5}\\).'], tex: '\\frac{3}{5}', try: '\\lim_{x\\to\\infty}\\frac{3x^2+2x}{5x^2-1}' }
    ],
    mistakes: [
      '<strong>Thinking 0/0 means 0, 1 or "no limit".</strong> It is an indeterminate form. It only tells you that more work is needed.',
      '<strong>Using L\'Hôpital\'s rule when it does not apply.</strong> Check that the form really is \\(\\frac{0}{0}\\) or \\(\\frac{\\infty}{\\infty}\\) first.',
      '<strong>Differentiating the whole fraction.</strong> L\'Hôpital\'s rule differentiates the top and the bottom separately. It is not the quotient rule.',
      '<strong>Ignoring the two sides.</strong> \\(\\frac{1}{x}\\) goes to \\(+\\infty\\) on one side of 0 and \\(-\\infty\\) on the other, so the two-sided limit does not exist.'
    ],
    faqs: [
      { q: 'When does a limit not exist?', a: 'When the function approaches different values from the left and the right, when it grows without bound in opposite directions, or when it keeps oscillating. The limit of 1/x as x approaches 0 does not exist.' },
      { q: "What is L'Hôpital's rule?", a: "If substitution gives 0/0 or ∞/∞, the limit of f(x)/g(x) equals the limit of f′(x)/g′(x), provided that second limit exists. You can repeat the rule if the new fraction is still indeterminate." },
      { q: 'What are the indeterminate forms?', a: 'The seven common ones are 0/0, ∞/∞, 0·∞, ∞ − ∞, 0⁰, 1^∞ and ∞⁰. None of them has a fixed value, so the expression has to be rewritten.' },
      { q: 'Can the calculator find limits at infinity?', a: 'Yes. Use the lim∞ key. For example, the limit of (1 + 2/x)^x as x goes to infinity is e².' }
    ]
  },

  system: {
    answer: { q: 'How do you solve a system of equations?', a: 'Use elimination or substitution. With elimination, multiply the equations so that one variable has matching coefficients, add or subtract them to remove that variable, solve the single equation that is left, and substitute back to find the other variable. Then check the values in every original equation.' },
    intro: { title: 'What is a system of equations?', paras: [
      'A system of equations is a set of equations that must all be true at the same time. In the UK and India they are often called simultaneous equations. Solving the system means finding values of the unknowns that satisfy every equation in the set.',
      'For two linear equations in x and y, each equation is a straight line and the solution is the point where the lines cross. That picture explains the three things that can happen: the lines cross once (one solution), they are parallel (no solution), or they are the same line (infinitely many solutions).',
      'Systems appear whenever two facts are known about two unknown amounts: ticket prices, mixtures, speeds, or the currents in a circuit. This solver works with linear systems in two or three unknowns, and with simple systems that pair a line with a curve.'
    ] },
    howTitle: 'How to use the system of equations solver',
    how: [
      'Type the equations in one line, separated by commas, for example <code>2x+3y=12, x-y=1</code>. They do not have to be in any special order.',
      'For three unknowns, enter three equations. Any letters can be used for the unknowns.',
      'Press <strong>Calculate</strong> to see the elimination or row reduction, the values, and a check in the original equations.'
    ],
    rules: { title: 'Three ways to solve a system', items: [
      'Substitution: rearrange one equation as \\(x = \\dots\\) or \\(y = \\dots\\) and put it into the other. Best when a variable already stands alone.',
      'Elimination: add or subtract multiples of the equations so that one variable disappears. Best when the coefficients line up.',
      'Matrix method (Gaussian elimination): write the coefficients as a matrix and row reduce. Best for three or more unknowns.',
      'Number of solutions: an impossible result such as \\(0 = 5\\) means no solution, and \\(0 = 0\\) means the equations repeat the same information, so there are infinitely many.'
    ] },
    examples: [
      { title: 'Two equations by elimination', q: 'Solve \\(2x + 3y = 12\\) and \\(x - y = 1\\)', steps: ['Multiply the second equation by 3: \\(3x - 3y = 3\\).', 'Add it to the first equation. The y terms cancel and leave \\(5x = 15\\), so \\(x = 3\\).', 'Substitute into \\(x - y = 1\\): \\(3 - y = 1\\), so \\(y = 2\\).', 'Check: \\(2(3) + 3(2) = 12\\) and \\(3 - 2 = 1\\).'], tex: 'x = 3,\\ y = 2', try: '2x+3y=12,\\ x-y=1' },
      { title: 'Three equations with three unknowns', q: 'Solve \\(x + y + z = 6\\), \\(2x - y + z = 3\\) and \\(x + 2y - z = 2\\)', steps: ['Add equations 1 and 3 to remove z: \\(2x + 3y = 8\\).', 'Add equations 2 and 3 to remove z again: \\(3x + y = 5\\), so \\(y = 5 - 3x\\).', 'Substitute: \\(2x + 3(5 - 3x) = 8\\), which gives \\(x = 1\\) and then \\(y = 2\\).', 'From equation 1, \\(z = 6 - 1 - 2 = 3\\).'], tex: 'x = 1,\\ y = 2,\\ z = 3', try: 'x+y+z=6,\\ 2x-y+z=3,\\ x+2y-z=2' },
      { title: 'A line and a circle', q: 'Solve \\(x^2 + y^2 = 25\\) and \\(y = x + 1\\)', steps: ['Substitute \\(y = x + 1\\) into the circle: \\(x^2 + (x + 1)^2 = 25\\).', 'Expand and simplify: \\(2x^2 + 2x - 24 = 0\\), or \\(x^2 + x - 12 = 0\\).', 'Factor: \\((x - 3)(x + 4) = 0\\), so \\(x = 3\\) or \\(x = -4\\).', 'Use \\(y = x + 1\\) to get \\(y = 4\\) and \\(y = -3\\).'], tex: '(x, y) = (3, 4),\\quad (x, y) = (-4, -3)', try: 'x^2+y^2=25,\\ y=x+1' }
    ],
    mistakes: [
      '<strong>Multiplying only one side.</strong> When you scale an equation, every term changes, including the number on the right.',
      '<strong>Losing a minus sign when subtracting.</strong> Subtracting \\(-3y\\) adds \\(3y\\). Adding the equations is often safer.',
      '<strong>Stopping after one variable.</strong> A solution needs a value for every unknown.',
      '<strong>Pairing the wrong values.</strong> When a system has two solutions, each x belongs to its own y.'
    ],
    faqs: [
      { q: 'What does it mean if a system has no solution?', a: 'The equations contradict each other. For example, x + y = 2 and x + y = 5 cannot both be true. For two linear equations this means the lines are parallel.' },
      { q: 'When are there infinitely many solutions?', a: 'When the equations say the same thing. 2x + 4y = 6 is just twice x + 2y = 3, so every point on that line solves both.' },
      { q: 'Are simultaneous equations the same as a system of equations?', a: 'Yes. Simultaneous equations is the usual name in the UK, India and Pakistan, and system of equations is the usual name in the US and Canada.' },
      { q: 'Can it solve equations with fractions or decimals?', a: 'Yes. Coefficients can be whole numbers, decimals or fractions, and the answer is given exactly as a fraction when it is not a whole number.' },
      { q: 'How many equations do I need?', a: 'In general you need as many independent equations as unknowns: two equations for x and y, and three for x, y and z.' }
    ]
  },

  inequality: {
    answer: { q: 'How do you solve an inequality?', a: 'Solve it like an equation, with one extra rule: when you multiply or divide both sides by a negative number, reverse the inequality sign. For quadratic and rational inequalities, move everything to one side, find the points where the expression is zero or undefined, and test one value in each interval between them.' },
    intro: { title: 'What is an inequality?', paras: [
      'An inequality compares two expressions with \\(<\\), \\(>\\), \\(\\le\\) or \\(\\ge\\) instead of an equals sign. An equation usually has one or two solutions, but an inequality normally has a whole range of them, such as every number up to 4.',
      'The range can be written in two ways. Inequality notation, \\(-2 < x < 3\\), says what x may be. Interval notation, \\((-2, 3)\\), gives the ends of the range: a round bracket leaves the end out and a square bracket includes it. Infinity always takes a round bracket.',
      'This inequality calculator gives both forms. For quadratic, rational and absolute value inequalities it also prints the sign chart, so you can see which intervals work and why.'
    ] },
    howTitle: 'How to use the inequality calculator',
    how: [
      'Type the inequality, for example <code>x^2 - 5x + 6 &lt; 0</code>. Use the <strong>≤</strong> and <strong>≥</strong> keys on the keyboard, or type <code>&lt;=</code> and <code>&gt;=</code>.',
      'A double inequality such as <code>-3 &lt; 2x + 1 ≤ 7</code> can be typed in one go. Use <code>|x|</code> for an absolute value.',
      'Press <strong>Calculate</strong> to see the critical points, the sign chart, the solution and the interval notation.'
    ],
    rules: { title: 'Rules for solving inequalities', items: [
      'You can add or subtract the same amount on both sides without changing the sign.',
      'Multiplying or dividing by a positive number keeps the sign. A negative number reverses it.',
      'For \\(a > 0\\): \\(|x| < a\\) means \\(-a < x < a\\)',
      'For \\(a > 0\\): \\(|x| > a\\) means \\(x < -a\\) or \\(x > a\\)',
      'A quadratic or rational expression can only change sign at its zeros and where it is undefined, so one test value per interval is enough.'
    ] },
    examples: [
      { title: 'A linear inequality where the sign flips', q: 'Solve \\(5 - 2x > 9\\)', steps: ['Subtract 5 from both sides: \\(-2x > 4\\).', 'Divide both sides by \\(-2\\). Because this is negative, \\(>\\) becomes \\(<\\).', 'So \\(x < -2\\). Check with \\(x = -3\\): \\(5 + 6 = 11\\), which is greater than 9.'], tex: 'x < -2 \\quad (x \\in (-\\infty, -2))', try: '5-2x>9' },
      { title: 'A quadratic inequality', q: 'Solve \\(x^2 - 5x + 6 < 0\\)', steps: ['Factor: \\((x - 2)(x - 3) < 0\\). The critical points are 2 and 3.', 'Test \\(x = 0\\): the product is \\(6\\), positive.', 'Test \\(x = 2.5\\): the product is \\(-0.25\\), negative.', 'Test \\(x = 4\\): the product is \\(2\\), positive. Only the middle interval works.'], tex: '2 < x < 3 \\quad (x \\in (2, 3))', try: 'x^2-5x+6<0' },
      { title: 'A rational inequality', q: 'Solve \\(\\frac{x - 1}{x + 2} \\ge 0\\)', steps: ['The fraction is 0 at \\(x = 1\\) and undefined at \\(x = -2\\).', 'Test \\(x = -3\\): \\(\\frac{-4}{-1} = 4\\), positive.', 'Test \\(x = 0\\): \\(-\\frac{1}{2}\\), negative. Test \\(x = 2\\): \\(\\frac{1}{4}\\), positive.', 'Include \\(x = 1\\), where the fraction is 0, but never \\(x = -2\\).'], tex: 'x < -2 \\ \\text{or}\\ x \\ge 1 \\quad (x \\in (-\\infty, -2) \\cup [1, \\infty))', try: '\\frac{x-1}{x+2}\\ge0' }
    ],
    mistakes: [
      '<strong>Not reversing the sign.</strong> Dividing by a negative number turns \\(>\\) into \\(<\\). This is the most common slip.',
      '<strong>Multiplying by an expression with x in it.</strong> You do not know whether \\(x + 2\\) is positive or negative, so move everything to one side instead.',
      '<strong>Including a point where the expression is undefined.</strong> A zero in the denominator is never part of the solution, even with \\(\\le\\) or \\(\\ge\\).',
      '<strong>Taking the square root of both sides.</strong> \\(x^2 < 9\\) means \\(-3 < x < 3\\), not just \\(x < 3\\).'
    ],
    faqs: [
      { q: 'When do you flip the inequality sign?', a: 'Only when you multiply or divide both sides by a negative number, or when you swap the two sides. Adding or subtracting a negative number does not flip it.' },
      { q: 'How do you write the answer in interval notation?', a: 'Use a round bracket for an end that is not included and a square bracket for one that is. x ≤ 4 is written (−∞, 4], and −2 < x < 3 is written (−2, 3).' },
      { q: 'Can an inequality have no solution?', a: 'Yes. x² + 1 < 0 has no real solution, because x² + 1 is always at least 1. In the same way, x² + 1 > 0 is true for every real number.' },
      { q: 'How do you solve an absolute value inequality?', a: 'For a positive number a, |A| < a becomes −a < A < a, and |A| > a becomes A < −a or A > a. For example, |2x − 1| < 5 gives −2 < x < 3.' }
    ]
  },

  factoring: {
    answer: { q: 'How do you factor a polynomial?', a: 'Take out the greatest common factor first. Then look for a pattern: a difference of squares, a perfect square, or a quadratic ax² + bx + c, where you need two numbers that multiply to ac and add to b. For a cubic, find one root with the factor theorem, divide by that factor, and factor the quadratic that is left.' },
    intro: { title: 'What does factoring mean?', paras: [
      'To factor an expression is to write it as a product. It is expanding in reverse: \\((x + 3)(x + 4)\\) expands to \\(x^2 + 7x + 12\\), so factoring \\(x^2 + 7x + 12\\) gives \\((x + 3)(x + 4)\\). In the UK and India the same process is called factorising.',
      'Factoring matters because a product is easier to work with than a sum. If \\((x + 3)(x + 4) = 0\\), one of the brackets must be 0, so the equation is solved at once. Factoring is also how you cancel common factors in algebraic fractions and find where a graph crosses the x-axis.',
      'This factoring calculator works with polynomials in one variable whose factors have rational coefficients. If a polynomial cannot be split that way, it is returned unchanged.'
    ] },
    howTitle: 'How to use the factoring calculator',
    how: [
      'Type the polynomial, for example <code>6x^2 + 11x - 10</code>. You do not need to write "factor": this page adds it.',
      'Press <strong>Calculate</strong>. You see the method, the factorised form and a reminder to check by multiplying out.',
      'If you type an equation such as <code>x^2 - 5x + 6 = 0</code>, it is solved instead, so you get the values of x.'
    ],
    rules: { title: 'Factoring patterns to know', items: [
      'Common factor: \\(ab + ac = a(b + c)\\)',
      'Difference of squares: \\(a^2 - b^2 = (a - b)(a + b)\\)',
      'Perfect squares: \\(a^2 \\pm 2ab + b^2 = (a \\pm b)^2\\)',
      'Simple quadratic: \\(x^2 + (p + q)x + pq = (x + p)(x + q)\\)',
      'Sum and difference of cubes: \\(a^3 \\pm b^3 = (a \\pm b)(a^2 \\mp ab + b^2)\\)',
      'Factor theorem: if \\(P(r) = 0\\), then \\(x - r\\) is a factor of \\(P(x)\\)'
    ] },
    examples: [
      { title: 'A simple quadratic', q: 'Factor \\(x^2 + 7x + 12\\)', steps: ['Find two numbers that multiply to 12 and add to 7.', 'The pairs for 12 are 1 and 12, 2 and 6, 3 and 4. Only 3 and 4 add to 7.', 'Write the two brackets. The order does not matter.'], tex: '(x + 3)(x + 4)', try: 'x^2+7x+12' },
      { title: 'A quadratic with a leading coefficient', q: 'Factor \\(6x^2 + 11x - 10\\)', steps: ['Here \\(ac = 6 \\times (-10) = -60\\) and \\(b = 11\\). The numbers 15 and \\(-4\\) multiply to \\(-60\\) and add to 11.', 'Split the middle term: \\(6x^2 + 15x - 4x - 10\\).', 'Group: \\(3x(2x + 5) - 2(2x + 5)\\).', 'Take out the common bracket \\(2x + 5\\).'], tex: '(2x + 5)(3x - 2)', try: '6x^2+11x-10' },
      { title: 'A cubic with the factor theorem', q: 'Factor \\(2x^3 + 3x^2 - 8x - 12\\)', steps: ['Try \\(x = 2\\): \\(16 + 12 - 16 - 12 = 0\\), so \\(x - 2\\) is a factor.', 'Divide by \\(x - 2\\): the quotient is \\(2x^2 + 7x + 6\\).', 'Factor the quadratic: \\((x + 2)(2x + 3)\\).'], tex: '(x - 2)(x + 2)(2x + 3)', try: '2x^3+3x^2-8x-12' }
    ],
    mistakes: [
      '<strong>Skipping the common factor.</strong> \\(12x^2 + 18x\\) is \\(6x(2x + 3)\\). Taking out 6x first makes everything after it smaller.',
      '<strong>Getting the signs wrong.</strong> If the last term is negative, one bracket has a plus and the other a minus.',
      '<strong>Factoring a sum of squares.</strong> \\(x^2 + 9\\) has no real factors. Only a <em>difference</em> of squares splits.',
      '<strong>Stopping too early.</strong> \\(x^4 - 16 = (x^2 - 4)(x^2 + 4)\\), and the first bracket still factors into \\((x - 2)(x + 2)\\).'
    ],
    faqs: [
      { q: 'What is the difference between factoring and solving?', a: 'Factoring rewrites an expression as a product. Solving finds the values of x that make an equation true. Factoring is often the first step: once you have (x − 2)(x − 3) = 0, the solutions are x = 2 and x = 3.' },
      { q: 'How do I know if a quadratic can be factored?', a: 'Work out the discriminant b² − 4ac. If it is a perfect square such as 0, 1, 4 or 9, the quadratic with whole number coefficients factors over the rational numbers. If not, use the quadratic formula.' },
      { q: 'Can this factoring calculator factor cubics?', a: 'Yes. It factors cubics and higher polynomials in one variable when they have rational roots. For example, x³ − 8 factors as (x − 2)(x² + 2x + 4).' },
      { q: 'Does it factor expressions with two variables?', a: 'Not at the moment. Enter a polynomial in one variable, such as x. For x² − y², use the difference of squares pattern: (x − y)(x + y).' },
      { q: 'Is factoring the same as factorising?', a: 'Yes. Factoring is the US and Canadian word, and factorising or factorisation is used in the UK, India and Pakistan.' }
    ]
  },

  simplify: {
    answer: { q: 'How do you simplify an algebraic expression?', a: 'Remove the brackets by multiplying out, then collect like terms, which are terms with the same letters and powers. For a fraction, factor the top and the bottom and cancel the factors they share. For a square root, take out the largest square number. For example, 3(2x − 5) − 4(x − 2) simplifies to 2x − 7.' },
    intro: { title: 'What does it mean to simplify an expression?', paras: [
      'Simplifying means rewriting an expression in a shorter or clearer form that always has the same value. Nothing is being solved: there is no equals sign and x can still be any number. \\(3(2x - 5) - 4(x - 2)\\) and \\(2x - 7\\) give the same result whatever x is, but the second is much easier to use.',
      'What counts as simplest depends on the expression. For a polynomial it means no brackets and no like terms left over. For an algebraic fraction it means no common factor on the top and the bottom. For a square root it means no square number left inside.',
      'This simplify calculator recognises which kind of expression you typed and shows the steps that fit it.'
    ] },
    howTitle: 'How to use the simplify calculator',
    how: [
      'Type the expression without an equals sign, for example <code>3(2x-5)-4(x-2)</code>. This page adds the instruction to simplify.',
      'Use <code>/</code> for a fraction and the <strong>√</strong> key for a root. Put brackets around a long top or bottom: <code>(x^2-9)/(x^2+5x+6)</code>.',
      'Press <strong>Calculate</strong> to see the working and the simplest form, with any value of x that has to be left out.'
    ],
    rules: { title: 'Rules for simplifying', items: [
      'Expand brackets: \\(a(b + c) = ab + ac\\)',
      'Collect like terms: \\(5x + 3x = 8x\\), but \\(5x + 3x^2\\) stays as it is',
      'Laws of indices: \\(x^a \\cdot x^b = x^{a+b}\\), \\(\\frac{x^a}{x^b} = x^{a-b}\\) and \\((x^a)^b = x^{ab}\\)',
      'Cancel common factors: \\(\\frac{ac}{bc} = \\frac{a}{b}\\) for \\(c \\ne 0\\)',
      'Square roots: \\(\\sqrt{ab} = \\sqrt{a}\\sqrt{b}\\) for \\(a, b \\ge 0\\)'
    ] },
    examples: [
      { title: 'Brackets and like terms', q: 'Simplify \\(3(2x - 5) - 4(x - 2)\\)', steps: ['Multiply out the first bracket: \\(6x - 15\\).', 'Multiply out the second bracket. The \\(-4\\) changes both signs: \\(-4x + 8\\).', 'Collect the x terms: \\(6x - 4x = 2x\\).', 'Collect the numbers: \\(-15 + 8 = -7\\).'], tex: '2x - 7', try: '3\\left(2x-5\\right)-4\\left(x-2\\right)' },
      { title: 'An algebraic fraction', q: 'Simplify \\(\\frac{x^2 - 9}{x^2 + 5x + 6}\\)', steps: ['Factor the top, a difference of squares: \\((x - 3)(x + 3)\\).', 'Factor the bottom: \\((x + 2)(x + 3)\\).', 'Cancel the common factor \\(x + 3\\). This is allowed as long as \\(x \\ne -3\\).'], tex: '\\frac{x - 3}{x + 2}', try: '\\frac{x^2-9}{x^2+5x+6}' },
      { title: 'A square root', q: 'Simplify \\(\\sqrt{72}\\)', steps: ['Look for the largest square number that divides 72. It is 36, since \\(72 = 36 \\times 2\\).', 'Split the root: \\(\\sqrt{72} = \\sqrt{36} \\times \\sqrt{2}\\).', '\\(\\sqrt{36} = 6\\), so the root becomes \\(6\\sqrt{2}\\).'], tex: '6\\sqrt{2}', try: '\\sqrt{72}' }
    ],
    mistakes: [
      '<strong>Cancelling terms instead of factors.</strong> In \\(\\frac{x + 3}{x + 2}\\) you cannot cancel the x, because it is added, not multiplied.',
      '<strong>Changing only the first sign.</strong> \\(-4(x - 2)\\) is \\(-4x + 8\\). The minus applies to every term in the bracket.',
      '<strong>Combining unlike terms.</strong> \\(2x + 3\\) is not \\(5x\\).',
      '<strong>Splitting the root of a sum.</strong> \\(\\sqrt{9 + 16} = 5\\), not \\(3 + 4\\).'
    ],
    faqs: [
      { q: 'What are like terms?', a: 'Terms with exactly the same letters raised to the same powers. 4x² and −x² are like terms and combine to 3x². 4x² and 4x are not, so they stay separate.' },
      { q: 'What is the difference between simplifying and solving?', a: 'Simplifying rewrites an expression and keeps its value the same for every x. Solving needs an equation and finds the particular values of x that make it true.' },
      { q: 'Why does the answer sometimes say a value of x is not allowed?', a: 'Cancelling a factor such as x + 3 hides the fact that the original fraction was undefined at x = −3. The note keeps the simplified form equal to the original expression.' },
      { q: 'Can I add two algebraic fractions?', a: 'Yes. Type them with a plus sign. For example, 2/x + 3/(x + 1) becomes (5x + 2)/(x(x + 1)) over a common denominator.' },
      { q: 'Should I expand or factor to simplify?', a: 'Expand when brackets stop you collecting like terms. Factor when you want to cancel something in a fraction. Many questions need both, one after the other.' }
    ]
  },

  fraction: {
    answer: { q: 'How do you add, subtract, multiply and divide fractions?', a: 'To add or subtract, rewrite both fractions over a common denominator and combine the numerators. To multiply, multiply the tops and multiply the bottoms. To divide, turn the second fraction upside down and multiply. Finish by dividing the top and bottom by their greatest common factor.' },
    intro: { title: 'What is a fraction?', paras: [
      'A fraction \\(\\frac{a}{b}\\) means a parts out of b equal parts, or simply a divided by b. The top number is the numerator and the bottom number is the denominator, which can never be 0.',
      'The same amount can be written in many ways: \\(\\frac{1}{2}\\), \\(\\frac{2}{4}\\) and \\(\\frac{50}{100}\\) are equal. A fraction is in its simplest form when the top and bottom share no factor except 1. When the top is larger than the bottom, the fraction is improper and can also be written as a mixed number, so \\(\\frac{19}{12}\\) is the same as \\(1\\frac{7}{12}\\).',
      'This fraction calculator keeps every answer exact. It does not round to decimals on the way, so nothing is lost in a long calculation.'
    ] },
    howTitle: 'How to use the fraction calculator',
    how: [
      'Type each fraction with <code>/</code>, for example <code>3/4 + 5/6</code>. Press the right arrow key to leave the bottom of a fraction before you type the next sign.',
      'For a mixed number, type the whole number first and then the fraction, using the fraction key on the keyboard. On this page, 2 followed by 1/3 is read as two and one third.',
      'Press <strong>Calculate</strong> to see the common denominator or the order of operations, and the answer in its simplest form.'
    ],
    rules: { title: 'Fraction rules', items: [
      'Add or subtract: \\(\\frac{a}{b} \\pm \\frac{c}{d} = \\frac{ad \\pm bc}{bd}\\)',
      'Multiply: \\(\\frac{a}{b} \\times \\frac{c}{d} = \\frac{ac}{bd}\\)',
      'Divide: \\(\\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\times \\frac{d}{c}\\)',
      'Mixed number to improper fraction: \\(n\\frac{a}{b} = \\frac{nb + a}{b}\\)',
      'Simplify: divide the top and the bottom by their greatest common factor'
    ] },
    examples: [
      { title: 'Adding fractions with different denominators', q: 'Work out \\(\\frac{3}{4} + \\frac{5}{6}\\)', steps: ['The least common multiple of 4 and 6 is 12.', 'Rewrite both: \\(\\frac{3}{4} = \\frac{9}{12}\\) and \\(\\frac{5}{6} = \\frac{10}{12}\\).', 'Add the numerators: \\(9 + 10 = 19\\). The result equals the mixed number \\(1\\frac{7}{12}\\).'], tex: '\\frac{19}{12}', try: '\\frac{3}{4}+\\frac{5}{6}' },
      { title: 'Dividing fractions', q: 'Work out \\(\\frac{5}{6} \\div \\frac{10}{9}\\)', steps: ['Turn the second fraction upside down and multiply: \\(\\frac{5}{6} \\times \\frac{9}{10}\\).', 'Multiply across: \\(\\frac{45}{60}\\).', 'Divide the top and bottom by 15.'], tex: '\\frac{3}{4}', try: '\\frac{5}{6}\\div\\frac{10}{9}' },
      { title: 'Adding mixed numbers', q: 'Work out \\(2\\frac{1}{3} + 1\\frac{3}{4}\\)', steps: ['Change to improper fractions: \\(2\\frac{1}{3} = \\frac{7}{3}\\) and \\(1\\frac{3}{4} = \\frac{7}{4}\\).', 'Use 12 as the common denominator: \\(\\frac{28}{12} + \\frac{21}{12}\\).', 'Add: \\(28 + 21 = 49\\). The result equals \\(4\\frac{1}{12}\\).'], tex: '\\frac{49}{12} = 4\\tfrac{1}{12}', try: '2\\frac{1}{3}+1\\frac{3}{4}' }
    ],
    mistakes: [
      '<strong>Adding the denominators.</strong> \\(\\frac{1}{2} + \\frac{1}{3}\\) is \\(\\frac{5}{6}\\), not \\(\\frac{2}{5}\\).',
      '<strong>Flipping the wrong fraction.</strong> When you divide, turn over the second fraction and leave the first alone.',
      '<strong>Multiplying mixed numbers piece by piece.</strong> Change them to improper fractions first.',
      '<strong>Ignoring the order of operations.</strong> In \\(\\frac{1}{2} + \\frac{1}{3} \\times \\frac{3}{4}\\) the multiplication comes first, so the answer is \\(\\frac{3}{4}\\).'
    ],
    faqs: [
      { q: 'How do I simplify a fraction?', a: 'Divide the numerator and the denominator by their greatest common factor. For 84/126 the greatest common factor is 42, so the fraction simplifies to 2/3.' },
      { q: 'How do I turn a decimal into a fraction?', a: 'Write the decimal over 10, 100 or 1000, then simplify. 0.375 = 375/1000 = 3/8. On this page you can type just the decimal, 0.375, and press Calculate.' },
      { q: 'How do I turn an improper fraction into a mixed number?', a: 'Divide the top by the bottom. The quotient is the whole number and the remainder goes over the same denominator: 19 ÷ 12 is 1 remainder 7, so 19/12 = 1 7/12.' },
      { q: 'Why do fractions need a common denominator?', a: 'Because you can only add pieces of the same size. Quarters and sixths are different sizes, but both can be cut into twelfths.' },
      { q: 'Can it solve an equation with fractions?', a: 'Yes. Type the whole equation. For example, (2/3)x + 1/4 = 5/6 gives x = 7/8.' }
    ]
  },

  logarithm: {
    answer: { q: 'How do you calculate a logarithm?', a: 'A logarithm asks which power you need: log_b(x) = y means b^y = x. So log₂(32) = 5, because 2⁵ = 32. When the answer is not a whole number, use the change of base formula: divide ln(x) by ln(b).' },
    intro: { title: 'What is a logarithm?', paras: [
      'A logarithm is the inverse of an exponential. \\(\\log_b(x)\\) is the power to which the base b must be raised to give x. Since \\(2^5 = 32\\), we have \\(\\log_2(32) = 5\\). The base must be positive and not equal to 1, and you can only take the logarithm of a positive number.',
      'Two bases have their own names. The common logarithm, written \\(\\log\\), uses base 10. The natural logarithm, written \\(\\ln\\), uses base \\(e \\approx 2.718\\), and it is the one that appears throughout calculus.',
      'Logarithms turn multiplication into addition, which is why they are used for quantities that cover a huge range. The pH scale, decibels and earthquake magnitudes are all logarithmic, and so is the calculation of how long an investment takes to double.'
    ] },
    howTitle: 'How to use the logarithm calculator',
    how: [
      'Open the keyboard. Use <strong>log</strong> for base 10, <strong>ln</strong> for base e, or <strong>logₐ</strong> to choose your own base.',
      'Type a value to evaluate, such as log₂(32), or a whole equation such as log₂(x) + log₂(x − 2) = 3. Exponential equations such as <code>3^x = 20</code> work too.',
      'Press <strong>Calculate</strong> to see the steps and the answer. Values of x that would give the logarithm of a negative number are left out.'
    ],
    rules: { title: 'The laws of logarithms', items: [
      'Definition: \\(\\log_b x = y\\) means \\(b^y = x\\)',
      'Product law: \\(\\log_b(xy) = \\log_b x + \\log_b y\\)',
      'Quotient law: \\(\\log_b\\left(\\frac{x}{y}\\right) = \\log_b x - \\log_b y\\)',
      'Power law: \\(\\log_b(x^n) = n\\log_b x\\)',
      'Change of base: \\(\\log_b x = \\frac{\\ln x}{\\ln b}\\)',
      'Special values: \\(\\log_b 1 = 0\\) and \\(\\log_b b = 1\\)'
    ] },
    examples: [
      { title: 'Evaluating logs with the product law', q: 'Work out \\(\\log_2(8) + \\log_2(4)\\)', steps: ['\\(2^3 = 8\\), so \\(\\log_2(8) = 3\\).', '\\(2^2 = 4\\), so \\(\\log_2(4) = 2\\).', 'Add: \\(3 + 2 = 5\\). The product law agrees: \\(\\log_2(8 \\times 4) = \\log_2(32) = 5\\).'], tex: '5', try: '\\log_2\\left(8\\right)+\\log_2\\left(4\\right)' },
      { title: 'A logarithmic equation', q: 'Solve \\(\\log_2(x) + \\log_2(x - 2) = 3\\)', steps: ['Combine the logs: \\(\\log_2(x(x - 2)) = 3\\).', 'Write it as a power: \\(x(x - 2) = 2^3 = 8\\).', 'So \\(x^2 - 2x - 8 = 0\\), which factors as \\((x - 4)(x + 2) = 0\\).', 'Reject \\(x = -2\\), because \\(\\log_2(-2)\\) is not defined.'], tex: 'x = 4', try: '\\log_2\\left(x\\right)+\\log_2\\left(x-2\\right)=3' },
      { title: 'An exponential equation', q: 'Solve \\(3^x = 20\\)', steps: ['20 is not a whole power of 3, so take logarithms.', 'By the definition, \\(x = \\log_3(20)\\).', 'Change of base gives the decimal: \\(\\frac{\\ln 20}{\\ln 3} \\approx 2.7268\\).'], tex: 'x = \\log_{3}\\left(20\\right)', try: '3^x=20' }
    ],
    mistakes: [
      '<strong>Splitting the log of a sum.</strong> \\(\\log(x + y)\\) is not \\(\\log x + \\log y\\). The product law is for \\(\\log(xy)\\).',
      '<strong>Dividing logs instead of subtracting.</strong> \\(\\frac{\\log x}{\\log y}\\) is not \\(\\log\\left(\\frac{x}{y}\\right)\\).',
      '<strong>Keeping false solutions.</strong> Always put your answers back into the original equation, because the inside of a log must be positive.',
      '<strong>Mixing up log and ln.</strong> On most school calculators \\(\\log\\) means base 10, but in some university texts it means base e.'
    ],
    faqs: [
      { q: 'What is the difference between log and ln?', a: 'log usually means base 10 and ln means base e, where e is about 2.718. log(1000) = 3 because 10³ = 1000, and ln(e⁵) = 5.' },
      { q: 'Can you take the log of a negative number or zero?', a: 'Not with real numbers. A positive base raised to any real power is always positive, so there is no real power that gives 0 or a negative number.' },
      { q: 'Can a logarithm be negative?', a: 'Yes. The logarithm is negative when the number is between 0 and 1 and the base is greater than 1. For example, log₅(1/25) = −2 because 5⁻² = 1/25.' },
      { q: 'How do I work out a log with an unusual base?', a: 'Use the change of base formula. log₃(20) = ln(20) ÷ ln(3) ≈ 2.7268. The logₐ key on this page lets you type the base directly.' },
      { q: 'How do I solve an equation with x in the power?', a: 'Take the logarithm of both sides, or write both sides as powers of the same base. For 2^(x+1) = 32, write 32 as 2⁵, so x + 1 = 5 and x = 4.' }
    ]
  },

  trigonometry: {
    answer: { q: 'How do you solve a trigonometric equation?', a: 'Isolate the sine, cosine or tangent, find the basic angle from the special values or the inverse function, and then use symmetry and the period to list every angle in the interval. For 2 sin x = 1, sin x = 1/2, so x = π/6 or 5π/6 between 0 and 2π, and the pattern repeats every 2π.' },
    intro: { title: 'What is trigonometry about?', paras: [
      'Trigonometry links angles to lengths. In a right-angled triangle, the sine of an angle is the opposite side divided by the hypotenuse, the cosine is the adjacent side divided by the hypotenuse, and the tangent is the opposite side divided by the adjacent side.',
      'The unit circle extends these ideas to every angle. A point on a circle of radius 1 at angle \\(\\theta\\) has coordinates \\((\\cos\\theta, \\sin\\theta)\\). Going round the circle again gives the same point, so sine and cosine repeat every \\(2\\pi\\) radians, or 360°, and tangent repeats every \\(\\pi\\).',
      'This trigonometry calculator does three jobs: it finds exact values such as \\(\\sin 30^\\circ = \\frac{1}{2}\\), it solves trigonometric equations, and it proves identities line by line.'
    ] },
    howTitle: 'How to use the trigonometry calculator',
    how: [
      'For a value, type it with the trig keys, for example tan(45°). Add the <strong>°</strong> key for degrees; without it, the angle is in radians.',
      'For an equation, type it in full, for example <code>2sin(x) - 1 = 0</code>. Add <code>for 0 ≤ x &lt; 2π</code> if you only want the angles in that interval.',
      'For an identity, start with the word <strong>prove</strong>, for example "prove tan²x + 1 = sec²x".',
      'Press <strong>Calculate</strong> to see the steps, with exact values instead of rounded decimals where they exist.'
    ],
    rules: { title: 'Key identities and exact values', items: [
      'Pythagorean identity: \\(\\sin^2 x + \\cos^2 x = 1\\)',
      'Quotient identity: \\(\\tan x = \\frac{\\sin x}{\\cos x}\\)',
      'Double angles: \\(\\sin 2x = 2\\sin x\\cos x\\) and \\(\\cos 2x = \\cos^2 x - \\sin^2 x\\)',
      'Exact values: \\(\\sin 30^\\circ = \\frac{1}{2}\\), \\(\\sin 45^\\circ = \\frac{\\sqrt{2}}{2}\\), \\(\\sin 60^\\circ = \\frac{\\sqrt{3}}{2}\\)',
      'Degrees to radians: multiply by \\(\\frac{\\pi}{180}\\), so \\(180^\\circ = \\pi\\)'
    ] },
    examples: [
      { title: 'Exact values in degrees', q: 'Work out \\(\\tan 45^\\circ + \\cos 60^\\circ\\)', steps: ['\\(45^\\circ = \\frac{\\pi}{4}\\) and \\(\\tan\\frac{\\pi}{4} = 1\\).', '\\(60^\\circ = \\frac{\\pi}{3}\\) and \\(\\cos\\frac{\\pi}{3} = \\frac{1}{2}\\).', 'Add: \\(1 + \\frac{1}{2}\\).'], tex: '\\frac{3}{2}', try: '\\tan\\left(45^{\\circ}\\right)+\\cos\\left(60^{\\circ}\\right)' },
      { title: 'An equation on an interval', q: 'Solve \\(2\\sin x - 1 = 0\\) for \\(0 \\le x < 2\\pi\\)', steps: ['Isolate the sine: \\(\\sin x = \\frac{1}{2}\\).', 'The basic angle is \\(\\frac{\\pi}{6}\\), because \\(\\sin\\frac{\\pi}{6} = \\frac{1}{2}\\).', 'Sine is positive in the first and second quadrants, so the other angle is \\(\\pi - \\frac{\\pi}{6} = \\frac{5\\pi}{6}\\).'], tex: 'x = \\frac{\\pi}{6},\\ \\frac{5\\pi}{6}', try: '2\\sin\\left(x\\right)-1=0\\text{ for }0\\le x<2\\pi' },
      { title: 'Proving an identity', q: 'Prove \\(\\frac{\\sin x}{1 + \\cos x} = \\frac{1 - \\cos x}{\\sin x}\\)', steps: ['Subtract the right side from the left over the common denominator \\((1 + \\cos x)\\sin x\\).', 'The numerator is \\(\\sin^2 x - (1 - \\cos x)(1 + \\cos x) = \\sin^2 x - 1 + \\cos^2 x\\).', 'Since \\(\\sin^2 x + \\cos^2 x = 1\\), the numerator is 0, so the two sides are equal wherever both are defined.'], tex: '\\text{Proved: } \\frac{\\sin\\left(x\\right)}{1 + \\cos\\left(x\\right)} = \\frac{1 - \\cos\\left(x\\right)}{\\sin\\left(x\\right)}', try: '\\text{prove }\\frac{\\sin x}{1+\\cos x}=\\frac{1-\\cos x}{\\sin x}' }
    ],
    mistakes: [
      '<strong>Using the wrong angle unit.</strong> \\(\\sin 30\\) without the degree sign means 30 radians, which is about \\(-0.988\\), not \\(\\frac{1}{2}\\).',
      '<strong>Giving only one solution.</strong> Most trig equations have two angles per turn. Check the other quadrant.',
      '<strong>Dividing by \\(\\sin x\\) or \\(\\cos x\\).</strong> You lose the solutions where that function is 0. Factor instead.',
      '<strong>Reading \\(\\sin^{-1}x\\) as \\(\\frac{1}{\\sin x}\\).</strong> It means the inverse sine, the angle whose sine is x.'
    ],
    faqs: [
      { q: 'Does the calculator use degrees or radians?', a: 'Both. Put the degree sign after the number for degrees, as in sin(30°). Without it, the angle is read in radians, as in sin(π/6).' },
      { q: 'What is SOHCAHTOA?', a: 'A way to remember the three ratios: Sine is Opposite over Hypotenuse, Cosine is Adjacent over Hypotenuse, and Tangent is Opposite over Adjacent.' },
      { q: 'What is a general solution?', a: 'A formula that lists every solution by adding whole turns. For 2 sin x = 1 the general solution is x = π/6 + 2nπ or x = 5π/6 + 2nπ, where n is any integer.' },
      { q: 'Can it prove trigonometric identities?', a: 'Yes. Type the word prove and then the identity. It writes both sides in terms of sin x and cos x and shows that their difference is 0.' },
      { q: 'Why is tan 90° undefined?', a: 'Because tan x = sin x ÷ cos x, and cos 90° = 0. You cannot divide by zero, so the graph of tangent has a vertical asymptote there.' }
    ]
  },

  laplace: {
    answer: { q: 'How do you find a Laplace transform?', a: 'Split the function into terms, look each one up in the standard table, and add the results. For example, t² becomes 2/s³. If a term is multiplied by e^(at), transform the rest and replace s with s − a. For an inverse transform, use partial fractions first and then read the table backwards.' },
    intro: { title: 'What is the Laplace transform?', paras: [
      'The Laplace transform changes a function of time, \\(f(t)\\), into a function of a new variable s. It is defined by the integral \\(F(s) = \\int_0^\\infty e^{-st} f(t)\\,dt\\), for values of s large enough to make the integral converge.',
      'The point of the change is that calculus becomes algebra. Differentiating in t turns into multiplying by s, so a linear differential equation becomes an ordinary equation for \\(F(s)\\). You solve that equation, transform back, and the initial conditions are already built in. Engineers use this every day for circuits, control systems and vibrations.',
      'In practice you rarely work out the integral. A short table and the shift rule cover most exam questions, and that is how this Laplace transform calculator shows its steps.'
    ] },
    howTitle: 'How to use the Laplace transform calculator',
    how: [
      'For a transform, type the function of t, for example <code>e^(2t) sin(3t)</code>. This page adds the ℒ for you.',
      'For an inverse transform, type the function of s, for example <code>(2s+3)/(s^2+4)</code>, or use the <strong>ℒ⁻¹</strong> key.',
      'Press <strong>Calculate</strong> to see the table entries, the shift rule or the partial fractions, and the final answer.',
      'To solve a first-order equation this way, type it with its initial condition and the words "using laplace", for example <code>y\'+2y=e^(-t), y(0)=1 using laplace</code>.'
    ],
    rules: { title: 'Table of common Laplace transforms', items: [
      '\\(\\mathcal{L}\\{1\\} = \\frac{1}{s}\\) and \\(\\mathcal{L}\\{t^n\\} = \\frac{n!}{s^{n+1}}\\)',
      '\\(\\mathcal{L}\\{e^{at}\\} = \\frac{1}{s - a}\\)',
      '\\(\\mathcal{L}\\{\\sin bt\\} = \\frac{b}{s^2 + b^2}\\)',
      '\\(\\mathcal{L}\\{\\cos bt\\} = \\frac{s}{s^2 + b^2}\\)',
      'Shift rule: if \\(\\mathcal{L}\\{g(t)\\} = G(s)\\), then \\(\\mathcal{L}\\{e^{at}g(t)\\} = G(s - a)\\)',
      'Derivative rule: \\(\\mathcal{L}\\{f\'(t)\\} = sF(s) - f(0)\\)'
    ] },
    examples: [
      { title: 'Linearity and the table', q: 'Find \\(\\mathcal{L}\\{3t^2 + 4e^{-t}\\}\\)', steps: ['Transform each term on its own.', '\\(\\mathcal{L}\\{t^2\\} = \\frac{2!}{s^3} = \\frac{2}{s^3}\\), so the first term gives \\(\\frac{6}{s^3}\\).', '\\(\\mathcal{L}\\{e^{-t}\\} = \\frac{1}{s + 1}\\), so the second term gives \\(\\frac{4}{s + 1}\\).'], tex: 'F(s) = \\frac{6}{s^{3}} + \\frac{4}{(s + 1)}', try: '3t^2+4e^{-t}' },
      { title: 'The shift rule', q: 'Find \\(\\mathcal{L}\\{e^{2t}\\sin(3t)\\}\\)', steps: ['Ignore the exponential for a moment: \\(\\mathcal{L}\\{\\sin 3t\\} = \\frac{3}{s^2 + 9}\\).', 'The factor \\(e^{2t}\\) shifts s by 2, so replace s with \\(s - 2\\).', 'The result is valid for \\(s > 2\\).'], tex: 'F(s) = \\frac{3}{(s - 2)^2 + 9}', try: 'e^{2t}\\sin\\left(3t\\right)' },
      { title: 'An inverse Laplace transform', q: 'Find \\(\\mathcal{L}^{-1}\\left\\{\\frac{2s + 3}{s^2 + 4}\\right\\}\\)', steps: ['Split the fraction: \\(\\frac{2s}{s^2 + 4} + \\frac{3}{s^2 + 4}\\).', 'Here \\(b = 2\\). The first part is \\(2\\cos(2t)\\).', 'The sine entry needs a 2 on top, so write the second part as \\(\\frac{3}{2} \\cdot \\frac{2}{s^2 + 4}\\), which is \\(\\frac{3}{2}\\sin(2t)\\).'], tex: 'f(t) = 2\\cos(2t) + \\frac{3}{2}\\sin(2t)', try: '\\frac{2s+3}{s^2+4}' }
    ],
    mistakes: [
      '<strong>Multiplying transforms.</strong> \\(\\mathcal{L}\\{f \\cdot g\\}\\) is not \\(F(s)G(s)\\). Linearity only covers sums and constant multiples.',
      '<strong>Shifting the wrong way.</strong> \\(e^{2t}\\) gives \\(s - 2\\) and \\(e^{-2t}\\) gives \\(s + 2\\).',
      '<strong>Forgetting the factorial.</strong> \\(\\mathcal{L}\\{t^3\\} = \\frac{6}{s^4}\\), not \\(\\frac{1}{s^4}\\).',
      '<strong>Missing the constant in an inverse sine.</strong> \\(\\frac{1}{s^2 + 4}\\) is \\(\\frac{1}{2}\\sin(2t)\\), because the table needs a 2 on top.'
    ],
    faqs: [
      { q: 'What is the Laplace transform used for?', a: 'Mainly for solving linear differential equations with initial conditions. It is standard in electrical engineering, control theory, signal processing and mechanical vibrations.' },
      { q: 'What is an inverse Laplace transform?', a: 'It goes back from F(s) to f(t). You split F(s) into simple fractions and match each one with the table. For example, 5/(s² + 25) goes back to sin(5t).' },
      { q: 'What does s stand for?', a: 's is the variable of the transformed function. In general it is a complex number, but for table work you can treat it as a real number large enough for the integral to converge.' },
      { q: 'Does every function have a Laplace transform?', a: 'No. The integral has to converge, so the function must not grow too fast. Polynomials, exponentials, sines and cosines are fine, but e^(t²) has no Laplace transform.' },
      { q: 'Can it transform t multiplied by an exponential or a sine?', a: 'Yes. For example, the transform of t²·e^(3t) is 2/(s − 3)³.' }
    ]
  }
};
Object.values(TOPIC_CONTENT).forEach(c => { c.reviewed = REVIEWED; });

module.exports = { TOPIC_CONTENT, REVIEWED };
