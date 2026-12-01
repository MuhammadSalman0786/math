/* Every page of the site and its URL. Shared by the browser (navigation) and the
   server (renders each URL with its own title/description and adds it to sitemap.xml). */
(function (root) {
  const SITE_NAME = 'All Math Solver';

  const ROUTES = [
    {
      path: '/', section: 'home', calc: 'expression',
      title: 'Free Math & Maths Solver with Steps | All Math Solver',
      description: 'Free step-by-step math and maths solver: algebra, equations, derivatives, integrals, limits, series and differential equations, every step explained.',
      priority: '1.0', changefreq: 'weekly'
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
      title: 'Matrix Calculator with Steps: Inverse & Det | All Math Solver',
      description: 'Free matrix calculator: determinant, inverse, transpose, rank, RREF, eigenvalues, A+B, A−B, A×B and powers, with exact fractions and every step.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/lcm-calculator', section: 'home', calc: 'lcm',
      title: 'LCM Calculator: Least Common Multiple | All Math Solver',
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
      title: 'Percentage Calculator: % of & % Change | All Math Solver',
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
      title: 'UK Degree Classification Calculator: 1st, 2:1 | All Math Solver',
      description: 'Free UK degree calculator: enter your module marks and credits for Year 2 and the final year to see your weighted average and First, 2:1, 2:2 or Third.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/kg-to-lbs-converter', section: 'home', calc: 'weight',
      title: 'Kg to Lbs Converter: Kilograms to Pounds | All Math Solver',
      description: 'Free kg to lbs converter: change kilograms to pounds, pounds and ounces or stones, and lbs to kg, using the exact 1 lb = 0.45359237 kg, with steps.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/steel-weight-calculator', section: 'home', calc: 'steel',
      title: 'Steel Weight Calculator: Bar, Pipe, Plate | All Math Solver',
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
      title: 'Auto Loan Calculator: Car Payment & Interest | All Math Solver',
      description: 'Free auto loan calculator: estimate your monthly car payment, total interest and total cost with tax, fees, down payment and trade-in, or the car price you can afford.',
      priority: '0.9', changefreq: 'monthly'
    },
    {
      path: '/bac-calculator', section: 'home', calc: 'bac',
      title: 'BAC Calculator: Blood Alcohol Concentration | All Math Solver',
      description: 'Free BAC calculator: estimate your blood alcohol level from your drinks, weight, sex and time with the Widmark formula, and how long until it reaches zero.',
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
      title: 'About Us | All Math Solver: Free Math & Maths Help',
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
    autoloan: '/auto-loan-calculator', bac: '/bac-calculator'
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
    '/sitemap': '/site-map', '/sitemap.html': '/site-map', '/cookies': '/cookie-policy', '/disclaimer-policy': '/disclaimer'
  };

  const findRoute = (path) => ROUTES.find(r => r.path === path) || null;

  const api = { SITE_NAME, ROUTES, LEGACY, CALC_PATHS, REDIRECTS, findRoute };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SITE_ROUTES = api;
})(typeof window !== 'undefined' ? window : globalThis);
