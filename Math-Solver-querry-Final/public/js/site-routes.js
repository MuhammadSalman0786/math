/* Every page of the site and its URL. Shared by the browser (navigation) and the
   server (renders each URL with its own title/description and adds it to sitemap.xml). */
(function (root) {
  const SITE_NAME = 'All Math Solver';

  const ROUTES = [
    {
      path: '/', section: 'home', calc: 'expression',
      title: 'Free Math Solver with Steps | All Math Solver',
      description: 'Free math solver with steps: algebra, equations, derivatives, integrals, limits, matrices and differential equations, with every rule explained.',
      priority: '1.0', changefreq: 'weekly'
    },
    {
      path: '/derivative-calculator', section: 'home', calc: 'derivative',
      title: 'Derivative Calculator with Steps | All Math Solver',
      description: 'Free derivative calculator: differentiate any function step by step with the power, product, quotient and chain rules, and see each rule as it is used.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/integral-calculator', section: 'home', calc: 'integral',
      title: 'Integral Calculator with Steps | All Math Solver',
      description: 'Free integral calculator: solve definite and indefinite integrals step by step with the power rule, substitution, integration by parts and limits.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/limit-calculator', section: 'home', calc: 'limit',
      title: 'Limit Calculator with Steps | All Math Solver',
      description: 'Free limit calculator: find limits at a point or at infinity step by step, with factoring, L\'Hôpital\'s rule and indeterminate forms explained.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/system-of-equations-solver', section: 'home', calc: 'system',
      title: 'System of Equations Solver with Steps | All Math Solver',
      description: 'Free system of equations solver: solve two or three simultaneous equations step by step, with the elimination shown and the answer checked for you.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/inequality-calculator', section: 'home', calc: 'inequality',
      title: 'Inequality Calculator with Steps | All Math Solver',
      description: 'Free inequality calculator: solve linear, quadratic, rational and absolute value inequalities step by step, with a sign chart and interval notation.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/factoring-calculator', section: 'home', calc: 'factoring',
      title: 'Factoring Calculator with Steps | All Math Solver',
      description: 'Free factoring calculator: factor quadratics, cubics and other polynomials in x step by step, including common factors and difference of squares.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/simplify-calculator', section: 'home', calc: 'simplify',
      title: 'Simplify Calculator with Steps | All Math Solver',
      description: 'Free simplify calculator: simplify algebraic expressions, fractions and square roots step by step, collecting like terms and cancelling factors.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/fraction-calculator', section: 'home', calc: 'fraction',
      title: 'Fraction Calculator with Steps | All Math Solver',
      description: 'Free fraction calculator: add, subtract, multiply and divide fractions and mixed numbers step by step, with the answer in its simplest form.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/logarithm-calculator', section: 'home', calc: 'logarithm',
      title: 'Logarithm Calculator with Steps | All Math Solver',
      description: 'Free logarithm calculator: work out logs in any base and solve log and exponential equations step by step, with the log laws explained clearly.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/trigonometry-calculator', section: 'home', calc: 'trigonometry',
      title: 'Trigonometry Calculator with Steps | All Math Solver',
      description: 'Free trigonometry calculator: find exact sin, cos and tan values, solve trig equations and prove identities step by step, in degrees or radians.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/laplace-transform-calculator', section: 'home', calc: 'laplace',
      title: 'Laplace Transform Calculator with Steps | All Math Solver',
      description: 'Free Laplace transform calculator: find the transform or inverse transform of a function step by step, using the standard table and shift rule.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/mathematical-induction-solver', section: 'home', calc: 'induction',
      title: 'Mathematical Induction Solver with Steps | All Math Solver',
      description: 'Free mathematical induction solver: prove sum formulas and divisibility statements step by step, with the base case, hypothesis and inductive step.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/quadratic-equation-calculator', section: 'home', calc: 'quadratic',
      title: 'Quadratic Equation Calculator with Steps | All Math Solver',
      description: 'Free quadratic equation calculator: solve ax² + bx + c = 0 with the quadratic formula, discriminant, factorising, exact surd roots and the vertex.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/matrix-calculator', section: 'home', calc: 'matrix',
      title: 'Matrix Calculator with Steps | All Math Solver',
      description: 'Free matrix calculator: find the determinant, inverse, rank, RREF, eigenvalues, A + B and A × B step by step, with exact fractions at every stage.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/lcm-calculator', section: 'home', calc: 'lcm',
      title: 'LCM Calculator with Steps | All Math Solver',
      description: 'Free LCM calculator: find the least common multiple of 2 to 10 numbers using prime factorisation, checked with Euclid\'s algorithm, step by step.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/gcf-calculator', section: 'home', calc: 'gcf',
      title: 'GCF Calculator (HCF & GCD) with Steps | All Math Solver',
      description: 'Free GCF calculator, also called HCF or GCD: find the greatest common factor of numbers by prime factors and Euclid\'s algorithm, step by step.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/percentage-calculator', section: 'home', calc: 'percentage',
      title: 'Percentage Calculator: % Change & More | All Math Solver',
      description: 'Free percentage calculator: work out X% of Y, what percent X is of Y, and percentage increase or decrease, with each step shown.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/gpa-calculator', section: 'home', calc: 'gpa',
      title: 'GPA Calculator: Semester GPA & CGPA | All Math Solver',
      description: 'Free GPA calculator: enter credit hours and letter grades or grade points to get your semester GPA and cumulative CGPA, with every step shown.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/degree-classification-calculator', section: 'home', calc: 'degree',
      title: 'UK Degree Classification Calculator | All Math Solver',
      description: 'Free UK degree calculator: enter your module marks and credits for Year 2 and the final year to see your weighted average and First, 2:1, 2:2 or Third.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/kg-to-lbs-converter', section: 'home', calc: 'weight',
      title: 'Kg to Lbs Converter: Kilos to Pounds | All Math Solver',
      description: 'Free kg to lbs converter: change kilograms to pounds, pounds and ounces or stones, and lbs to kg, using the exact 1 lb = 0.45359237 kg, with steps.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/steel-weight-calculator', section: 'home', calc: 'steel',
      title: 'Steel Weight Calculator: Bar & Plate | All Math Solver',
      description: 'Free steel weight calculator: weight of round, square, flat and hex bars, pipes, tubes, plates, angles, channels and beams in kg and lb, with steps.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/pipe-weight-calculator', section: 'home', calc: 'pipe',
      title: 'Pipe Weight Calculator: kg/m & lb/ft | All Math Solver',
      description: 'Free pipe weight calculator: weight of steel, stainless, copper or aluminium pipe from OD and wall, OD and ID, or NPS Schedule 40/80, in kg and lb.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/auto-loan-calculator', section: 'home', calc: 'autoloan',
      title: 'Auto Loan Calculator: Car Payments | All Math Solver',
      description: 'Free auto loan calculator: estimate your monthly car payment, total interest and cost with tax, fees and trade-in, or the car price you can afford.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/bac-calculator', section: 'home', calc: 'bac',
      title: 'BAC Calculator: Blood Alcohol Level | All Math Solver',
      description: 'Free BAC calculator: estimate your blood alcohol level from drinks, weight, sex and time with the Widmark formula, and how long until it is zero.',
      priority: '0.8', changefreq: 'monthly'
    },
    {
      path: '/proportion-calculator', section: 'home', calc: 'proportion',
      title: 'Proportion Calculator with Steps | All Math Solver',
      description: 'Free proportion calculator and proportion solver: solve A/B = C/D for the missing value using cross multiplication, explained step by step.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/age-calculator', section: 'home', calc: 'age',
      title: 'Age Calculator: Years, Months & Days | All Math Solver',
      description: 'Free age calculator: find your exact age in years, months and days from your date of birth, plus total days, hours and your next birthday.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/ac-to-dc-calculator', section: 'home', calc: 'acdc',
      title: 'AC to DC Voltage Calculator | All Math Solver',
      description: 'Free AC to DC voltage calculator for 230 V (UK, India) or 120 V (US, Canada) mains: RMS or peak AC to DC for half-wave and bridge rectifiers.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/about', section: 'about',
      title: 'About Us: Free Math & Maths Help | All Math Solver',
      description: 'All Math Solver is a free maths solver that shows every step with the rule used, for school, GCSE, A-level, SAT, CBSE, JEE and university students.',
      priority: '0.5', changefreq: 'yearly'
    },
    {
      path: '/contact', section: 'contact',
      title: 'Contact Us | All Math Solver',
      description: 'Contact the All Math Solver team: ask a question, report a wrong answer or bug, or suggest a new math calculator. We reply by email.',
      priority: '0.4', changefreq: 'yearly'
    },
    {
      path: '/privacy-policy', section: 'privacy',
      title: 'Privacy Policy | All Math Solver',
      description: 'Our privacy policy in plain English: what All Math Solver collects (questions, account details, messages), why, who is involved and your choices.',
      priority: '0.3', changefreq: 'yearly'
    },
    {
      path: '/terms-and-conditions', section: 'terms',
      title: 'Terms & Conditions | All Math Solver',
      description: 'The simple rules for using All Math Solver: it is free, use it fairly, check important answers and follow your school rules on homework and exams.',
      priority: '0.3', changefreq: 'yearly'
    },
    {
      path: '/disclaimer', section: 'disclaimer',
      title: 'Disclaimer | All Math Solver',
      description: 'Disclaimer for All Math Solver: solutions are for learning and practice; please check important results and follow your school\'s rules.',
      priority: '0.3', changefreq: 'yearly'
    },
    {
      path: '/cookie-policy', section: 'cookies',
      title: 'Cookie Policy | All Math Solver',
      description: 'Which cookies All Math Solver uses (sign-in, history, language, Google Analytics 4 statistics) and how to control or switch them off.',
      priority: '0.3', changefreq: 'yearly'
    },
    {
      path: '/site-map', section: 'sitemap',
      title: 'Site Map: All Calculators & Guides | All Math Solver',
      description: 'A list of every page on All Math Solver: math and maths calculators, step-by-step solvers, guides and help pages.',
      priority: '0.4', changefreq: 'monthly'
    }
  ];

  // The blog (/blog and /blog/...) is a separate WordPress site on the same domain, so it is not listed here:
  // links to it load normally and the server never renders those URLs.

  // Old #hash links and other aliases -> new URLs
  const LEGACY = {
    '#home': '/', '#solver': '/', '#about': '/about', '#blog': '/blog', '#contact': '/contact',
    '#privacy': '/privacy-policy', '#terms': '/terms-and-conditions'
  };
  const CALC_PATHS = {
    expression: '/', induction: '/mathematical-induction-solver', quadratic: '/quadratic-equation-calculator',
    lcm: '/lcm-calculator', gcf: '/gcf-calculator', percentage: '/percentage-calculator',
    proportion: '/proportion-calculator', age: '/age-calculator', acdc: '/ac-to-dc-calculator',
    matrix: '/matrix-calculator', gpa: '/gpa-calculator', degree: '/degree-classification-calculator',
    weight: '/kg-to-lbs-converter', steel: '/steel-weight-calculator', pipe: '/pipe-weight-calculator',
    autoloan: '/auto-loan-calculator', bac: '/bac-calculator',
    derivative: '/derivative-calculator',
    integral: '/integral-calculator',
    limit: '/limit-calculator',
    system: '/system-of-equations-solver',
    inequality: '/inequality-calculator',
    factoring: '/factoring-calculator',
    simplify: '/simplify-calculator',
    fraction: '/fraction-calculator',
    logarithm: '/logarithm-calculator',
    trigonometry: '/trigonometry-calculator',
    laplace: '/laplace-transform-calculator'
  };
  // Topic calculators: the main solver, opened for one topic. What is typed is sent with the topic's
  // name, and the server adds the operation ("derivative of ...") when only an expression is given
  // (src/math/topicquery.js). kb: the keyboard sections shown first.
  const TOPICS = {
    derivative: { h1: 'Derivative Calculator', sub: 'Differentiate any function step by step: power, product, quotient and chain rules, each one named as it is used.', icon: 'fa-chart-line', name: 'Derivative Calculator', desc: 'Differentiate with every rule shown', placeholder: 'Type a function, e.g. x^2 sin(3x)', kb: ['basic', 'calculus', 'trig', 'algebra'] },
    integral: { h1: 'Integral Calculator', sub: 'Solve definite and indefinite integrals step by step, with the method named at each stage and + C where it belongs.', icon: 'fa-chart-area', name: 'Integral Calculator', desc: 'Definite and indefinite integrals', placeholder: 'Type a function, e.g. x^2 e^x', kb: ['basic', 'calculus', 'trig', 'algebra'] },
    limit: { h1: 'Limit Calculator', sub: 'Find limits at a point or at infinity step by step, with indeterminate forms such as 0/0 worked out in full.', icon: 'fa-arrow-trend-up', name: 'Limit Calculator', desc: 'Limits at a point or at infinity', placeholder: 'Use the lim key, e.g. lim x→0 of sin(3x)/x', kb: ['calculus', 'basic', 'trig', 'algebra'] },
    system: { h1: 'System of Equations Solver', sub: 'Solve two or three simultaneous equations step by step, with the elimination shown and the answer checked.', icon: 'fa-equals', name: 'System of Equations Solver', desc: 'Simultaneous equations, 2 or 3 unknowns', placeholder: 'Separate equations with commas: 2x+3y=12, x−y=1', kb: ['basic', 'algebra'] },
    inequality: { h1: 'Inequality Calculator', sub: 'Solve linear, quadratic, rational and absolute value inequalities step by step, with a sign chart and interval notation.', icon: 'fa-greater-than-equal', name: 'Inequality Calculator', desc: 'Linear, quadratic and absolute value', placeholder: 'Type an inequality, e.g. x^2−5x+6<0', kb: ['basic', 'algebra'] },
    factoring: { h1: 'Factoring Calculator', sub: 'Factor quadratics, cubics and other polynomials step by step, and check the answer by multiplying out.', icon: 'fa-puzzle-piece', name: 'Factoring Calculator', desc: 'Factor polynomials step by step', placeholder: 'Type a polynomial, e.g. 6x^2+11x−10', kb: ['basic', 'algebra'] },
    simplify: { h1: 'Simplify Calculator', sub: 'Simplify algebraic expressions, algebraic fractions, powers and square roots, with each step written out.', icon: 'fa-compress', name: 'Simplify Calculator', desc: 'Like terms, fractions and roots', placeholder: 'Type an expression, e.g. 3(2x−5)−4(x−2)', kb: ['basic', 'algebra'] },
    fraction: { h1: 'Fraction Calculator', sub: 'Add, subtract, multiply, divide and reduce fractions and mixed numbers, with the answer in its simplest form.', icon: 'fa-chart-pie', name: 'Fraction Calculator', desc: 'Add, subtract, multiply and divide', placeholder: 'Type fractions with /, e.g. 3/4 + 5/6', kb: ['basic', 'algebra'] },
    logarithm: { h1: 'Logarithm Calculator', sub: 'Work out logs in any base and solve logarithmic and exponential equations, step by step.', icon: 'fa-signal', name: 'Logarithm Calculator', desc: 'Logs, ln and log equations', placeholder: 'Use the logₐ key, e.g. log₂(32)', kb: ['algebra', 'basic'] },
    trigonometry: { h1: 'Trigonometry Calculator', sub: 'Find exact trig values, solve trig equations and prove identities step by step, in degrees or radians.', icon: 'fa-compass-drafting', name: 'Trigonometry Calculator', desc: 'sin, cos, tan, equations, identities', placeholder: 'e.g. 2 sin(x) − 1 = 0 or tan(45°)', kb: ['trig', 'basic', 'algebra'] },
    laplace: { h1: 'Laplace Transform Calculator', sub: 'Find Laplace transforms and inverse Laplace transforms step by step, with the table entry or shift rule used.', icon: 'fa-shuffle', name: 'Laplace Transform Calculator', desc: 'Transforms and inverse transforms', placeholder: 'Type f(t), e.g. e^(2t) sin(3t)', kb: ['calculus', 'basic', 'trig'] }
  };
  const REDIRECTS = {
    '/index.html': '/', '/home': '/', '/math-solver': '/', '/solver': '/',
    '/privacy': '/privacy-policy', '/terms': '/terms-and-conditions', '/about-us': '/about', '/contact-us': '/contact',
    '/induction-solver': '/mathematical-induction-solver', '/quadratic-calculator': '/quadratic-equation-calculator', '/quadratic-formula-calculator': '/quadratic-equation-calculator',
    '/hcf-calculator': '/gcf-calculator', '/gcd-calculator': '/gcf-calculator', '/lcm-and-gcf-calculator': '/lcm-calculator',
    '/percent-calculator': '/percentage-calculator', '/proportion-solver': '/proportion-calculator',
    '/matrix-calculator-with-steps': '/matrix-calculator', '/matrix-solver': '/matrix-calculator', '/determinant-calculator': '/matrix-calculator', '/inverse-matrix-calculator': '/matrix-calculator',
    '/cgpa-calculator': '/gpa-calculator', '/gpa-calculator-with-steps': '/gpa-calculator', '/weighted-gpa-calculator': '/gpa-calculator',
    '/degree-calculator': '/degree-classification-calculator', '/uk-degree-calculator': '/degree-classification-calculator', '/degree-classification': '/degree-classification-calculator',
    '/kg-to-lbs': '/kg-to-lbs-converter', '/kg-to-pounds': '/kg-to-lbs-converter', '/kg-to-lbs-calculator': '/kg-to-lbs-converter', '/lbs-to-kg': '/kg-to-lbs-converter', '/lbs-to-kg-converter': '/kg-to-lbs-converter', '/pounds-to-kg': '/kg-to-lbs-converter', '/lb-to-kg': '/kg-to-lbs-converter', '/kg-to-lb': '/kg-to-lbs-converter',
    '/steel-weight': '/steel-weight-calculator', '/metal-weight-calculator': '/steel-weight-calculator', '/steel-calculator': '/steel-weight-calculator', '/pipe-weight': '/pipe-weight-calculator', '/steel-pipe-weight-calculator': '/pipe-weight-calculator', '/pipe-weight-chart': '/pipe-weight-calculator', '/tube-weight-calculator': '/pipe-weight-calculator',
    '/car-loan-calculator': '/auto-loan-calculator', '/car-payment-calculator': '/auto-loan-calculator', '/auto-loan': '/auto-loan-calculator', '/car-loan': '/auto-loan-calculator', '/auto-payment-calculator': '/auto-loan-calculator',
    '/blood-alcohol-calculator': '/bac-calculator', '/bac': '/bac-calculator', '/blood-alcohol-content-calculator': '/bac-calculator', '/alcohol-calculator': '/bac-calculator',
    '/differentiation-calculator': '/derivative-calculator', '/integration-calculator': '/integral-calculator', '/limits-calculator': '/limit-calculator',
    '/simultaneous-equations-solver': '/system-of-equations-solver', '/system-of-equations-calculator': '/system-of-equations-solver', '/inequalities-calculator': '/inequality-calculator',
    '/factor-calculator': '/factoring-calculator', '/factorising-calculator': '/factoring-calculator', '/simplifying-calculator': '/simplify-calculator', '/fractions-calculator': '/fraction-calculator',
    '/log-calculator': '/logarithm-calculator', '/trig-calculator': '/trigonometry-calculator', '/laplace-calculator': '/laplace-transform-calculator',
    '/sitemap': '/site-map', '/sitemap.html': '/site-map', '/cookies': '/cookie-policy', '/disclaimer-policy': '/disclaimer'
  };

  const findRoute = (path) => ROUTES.find(r => r.path === path) || null;

  const api = { SITE_NAME, ROUTES, LEGACY, CALC_PATHS, TOPICS, REDIRECTS, findRoute };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SITE_ROUTES = api;
})(typeof window !== 'undefined' ? window : globalThis);
