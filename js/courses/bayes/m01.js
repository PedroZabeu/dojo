// ================= Module: Statistical Models and Scientific Inference (conceptual only) =================
const classify = (d, q, items, cats, h, why) => ({ d, f: () => { const [t, a] = pick(items);
  return MC({ q: `${q}<br><b>“${t}”</b>`, a, x: cats.filter(c => c !== a), h, e: `<b>${a}.</b> ${why}` }); } });

const c1White = [
  cq(1, 'A statistical model is best described as…', 'A procedure that computes what it is told, fit or not',
    ['A device that finds the true process from data', 'A summary that cannot be wrong if the math is right', 'A substitute for judgment about the research question'],
    'Think of a powerful machine with no judgment of its own.', 'Models are powerful but mindless. They compute what they are told; deciding whether that answers the question is the analyst’s job.'),
  tq(1, 'True or false: a statistical procedure cannot tell you whether it is the right procedure for your question.', true,
    'Who decides what the model is for?', '<b>True.</b> The procedure only runs; the analyst has to argue that it matches the question and the data.'),
  cq(2, 'Why are decision flowcharts of statistical tests (“two groups → t-test…”) limited?', 'They hide assumptions and fit few designs',
    ['Their tests are mathematically wrong for most data', 'They only give valid answers in small samples', 'They require specifying priors for every test'],
    'What happens when your design is not on the chart?', 'Real research rarely fits the chart, and following it hides the assumptions you are making.'),
  cq(2, 'Familiar procedures like the t-test, ANOVA and linear regression are…', 'Special cases of generalized linear models',
    ['Unrelated procedures with nothing in common', 'Methods valid only for experimental data', 'Non-parametric alternatives to regression'],
    'They share one structure.', 'They are all linear models with particular likelihoods and assumptions. Learning the family beats memorizing the chart.'),
  classify(2, 'Who is responsible for this: the statistical machinery or the analyst?', [
    ['Choosing which variables could cause the outcome', 'The analyst'], ['Computing a posterior distribution from a model and data', 'The statistical machinery'],
    ['Deciding whether the model fits the research question', 'The analyst'], ['Estimating a regression coefficient', 'The statistical machinery'],
    ['Deciding what to measure and how', 'The analyst'], ['Calculating a p-value', 'The statistical machinery']], ['The statistical machinery', 'The analyst'],
    'Computation vs judgment.', 'Software computes; it never decides what the model means or whether it is appropriate.'),
  cq(3, 'An analyst gets a significant result from the test a flowchart recommended. What is still missing?', 'An argument that its assumptions fit the data',
    ['Nothing: a significant result settles the question', 'A smaller p-value threshold, such as 0.001', 'Running the same test in a second software package'],
    'A valid output is not the same as a relevant one.', 'Significance only means the data are unusual under the test’s model. Whether that model is relevant is a separate argument.'),
  tq(3, 'True or false: a model that runs without errors and fits the data well is guaranteed to answer the scientific question.', false,
    'Fit is about the sample; the question is about the world.', '<b>False.</b> Good fit can come from a model that answers a different question, or one that has learned noise.'),
];

const c1Yellow = [
  cq(1, 'Which of these is a <b>process model</b>?', 'A mechanism that could generate the data',
    ['A broad claim that price promotions work', 'A probability distribution fitted to the data', 'A test of whether an effect is zero'],
    'Hypothesis → process model → statistical model: from vague to mechanical to mathematical.', 'A process model spells out a causal mechanism. The broad claim is a hypothesis; the fitted distribution is a statistical model.'),
  classify(1, 'What is this?', [
    ['Price promotions increase sales', 'Hypothesis'], ['The new drug works', 'Hypothesis'], ['Customers are price sensitive', 'Hypothesis'],
    ['Each customer buys when willingness to pay exceeds the price, and willingness to pay varies by store', 'Process model'], ['Gene frequencies drift at random in a finite population', 'Process model'],
    ['sales ~ Normal(a + b × discount, σ)', 'Statistical model'], ['y ~ Binomial(n, p), with p ~ Beta(2, 2)', 'Statistical model']], ['Hypothesis', 'Process model', 'Statistical model'],
    'Vague claim, causal mechanism, or probability formula?', 'Hypotheses are verbal, process models describe mechanisms, statistical models are probability distributions over data.'),
  tq(2, 'True or false: each hypothesis corresponds to exactly one statistical model.', false,
    'Think about how many mechanisms could express one idea.', '<b>False.</b> The mapping is many-to-many: one hypothesis can imply several process models, and different process models can imply the same statistical model.'),
  cq(2, 'Rejecting a null hypothesis (e.g., “no effect”) tells you…', 'That the data are unlikely under the null',
    ['Which alternative process generated the data', 'That your preferred theory is now very likely', 'How large and how important the effect is'],
    'What exactly was tested?', 'The test speaks about one statistical model. Many process models, including ones you dislike, may also be inconsistent with that null.'),
  cq(2, 'One statistical model is consistent with several different process models. What follows?', 'Fitting that model cannot tell them apart',
    ['The process models must be the same theory', 'A larger sample will tell them apart', 'The statistical model must be misspecified'],
    'Same pattern, different mechanisms.', 'If different mechanisms predict the same data pattern, that pattern is not evidence for one over the other.'),
  cq(3, 'Two mechanisms, loyal repeat customers and a recurring promotion, both predict the same weekly sales pattern. How do you tell them apart?', 'Find a prediction on which they disagree',
    ['Fit the sales pattern with more parameters', 'Run a significance test on the pattern', 'Pick the story with fewer assumptions'],
    'The shared pattern carries no information about which mechanism is at work.', 'Build a process model for each and look where their predictions differ, for example sales during weeks with no promotion.'),
  cq(3, 'What is the most productive way to compare competing explanations?', 'Compare explicit process models by prediction',
    ['Test each against a generic null hypothesis', 'Choose the explanation with the lowest p-value', 'Collect more data before building any model'],
    'Against what should each explanation be compared?', 'Comparing explanations with each other is more informative than comparing each with a null that nobody believes.'),
];

const c1Orange = [
  cq(1, 'Falsificationism (Karl Popper) says science advances by…', 'Trying to refute hypotheses',
    ['Collecting confirming examples', 'Computing posterior probabilities', 'Averaging expert opinions'],
    'One black swan versus a thousand white ones.', 'No number of confirmations proves a universal claim, but one solid counterexample can refute it.'),
  tq(1, 'True or false: null hypothesis significance testing directly tries to falsify the researcher’s own hypothesis.', false,
    'Which hypothesis is put at risk?', '<b>False.</b> It tries to falsify a null, which is usually not the hypothesis the researcher cares about.'),
  cq(2, '“All swans are white” is refuted by one black swan. Why is real-world falsification rarely that clean?', 'The black swan could be a measurement error',
    ['Black swans are too rare to ever observe', 'Universal claims cannot be stated precisely', 'Deductive logic does not apply to data'],
    'How sure are you about the observation itself?', 'A surprising observation might be a measurement or recording error. Deciding whether it is real takes judgment and replication.'),
  cq(2, 'Hypothesis: “80% of swans are white.” What does observing one black swan do?', 'It neither refutes nor proves it',
    ['It refutes the hypothesis outright', 'It confirms the hypothesis is true', 'It shows the hypothesis is untestable'],
    'Is one black swan inconsistent with 80% white?', 'Most real hypotheses are about quantities. Data shift their plausibility rather than refute them outright.'),
  classify(2, 'Which limit of falsification does this case illustrate?', [
    ['A sensor sometimes records water as land', 'Measurement error'], ['A “faster-than-light” particle result is traced to a loose cable', 'Measurement error'],
    ['The claim is that churn is about 20%, not 0% or 100%', 'Continuous hypothesis'], ['The claim is that promotions raise sales by around 5%', 'Continuous hypothesis']],
    ['Measurement error', 'Continuous hypothesis'], 'Is the problem the observation, or the shape of the claim?', 'Bad measurements make refutations doubtful; claims about magnitudes cannot be refuted by one case.'),
  tq(3, 'True or false: in practice, falsification is a social process of debate and replication, not a single logical step.', true,
    'Who decides that a result counts as a refutation?', '<b>True.</b> Communities weigh evidence, replicate, and argue about measurement before accepting a refutation.'),
  cq(3, 'Given the limits of falsification, what does a Bayesian workflow do instead?', 'Weigh rival models and test their predictions',
    ['Stop testing hypotheses against any data', 'Accept any model that fits the sample well', 'Rely only on p-values below a stricter 0.01'],
    'Plausibility instead of a yes/no verdict.', 'Probability lets you grade evidence continuously, and predictive checks show where models fail.'),
];

const c1Green = [
  cq(1, 'In Bayesian data analysis, probability describes…', 'Plausibility given the available information',
    ['Only long-run frequencies of repeatable events', 'The p-value of the observed test statistic', 'Only the measurement error in the data'],
    'It can describe uncertainty about anything.', 'Bayesian probability measures plausibility, so it applies to data, parameters and hypotheses alike.'),
  cq(1, 'In frequentist statistics, probability is defined as…', 'Long-run frequency over repeated sampling',
    ['A degree of belief given the information', 'The prior weight given to each hypothesis', 'The likelihood of the observed data'],
    'Imagine repeating the experiment forever.', 'Frequentist probability is the limit of relative frequency under hypothetical repetition.'),
  classify(2, 'Is this statement Bayesian or frequentist?', [
    ['There is a 95% probability that the parameter lies in this interval, given the model and data', 'Bayesian'],
    ['If we repeated the study many times, 95% of intervals built this way would contain the true value', 'Frequentist'],
    ['p = 0.03: data this extreme would occur 3% of the time if the null were true', 'Frequentist'],
    ['The probability that the conversion rate exceeds 5% is 0.82', 'Bayesian'],
    ['Before seeing data, the effect size has a Normal(0, 1) distribution', 'Bayesian'],
    ['The sampling distribution of the sample mean is approximately normal', 'Frequentist']], ['Bayesian', 'Frequentist'],
    'Is probability attached to the parameter, or to repeated samples?', 'Bayesian statements put probability on parameters; frequentist ones put it on procedures under repeated sampling.'),
  cq(2, 'Why can a Bayesian give a probability for a fixed quantity, like the proportion of water on Earth?', 'Probability here measures uncertainty',
    ['The quantity changes a little over time', 'A flat prior makes any quantity random', 'A large sample makes it effectively random'],
    'Is the uncertainty in the world or in your knowledge?', 'The proportion is fixed, but your knowledge of it is not. Bayesian probability describes that knowledge.'),
  cq(3, 'Frequentist inference relies on imagined repeated sampling. When is that most awkward?', 'For one-off events that cannot be repeated',
    ['For large samples drawn from big populations', 'For numeric data with continuous values', 'For models that have only one parameter'],
    'What does “repeat the study” mean for a unique event?', 'For one-of-a-kind data the repeated-sampling story is a fiction; Bayesian probability needs no such story.'),
  tq(3, 'True or false: Bayesian methods are only valid with large samples.', false,
    'Is there a minimum sample size for Bayes’ theorem?', '<b>False.</b> The posterior is valid for any sample size; with few data the prior simply matters more.'),
  tq(3, 'True or false: with a flat prior and plenty of data, Bayesian and frequentist estimates often agree closely.', true,
    'What dominates the posterior when data are plentiful?', '<b>True.</b> The likelihood dominates, so point estimates and intervals tend to converge numerically, even though their interpretation differs.'),
];

const c1Blue = [
  cq(1, 'Overfitting means…', 'It learns sample noise and predicts worse',
    ['It has too few parameters for the pattern', 'It fits the training data too poorly', 'It uses a prior that is too informative'],
    'Great on the data it saw, poor on new data.', 'An overfit model memorizes sample quirks that do not repeat.'),
  tq(1, 'True or false: adding parameters never makes the fit to the training data worse.', true,
    'More flexibility, same data.', '<b>True.</b> In-sample fit can only improve with complexity, which is exactly why it is a poor guide.'),
  cq(2, 'Which tool estimates out-of-sample predictive accuracy?', 'Cross-validation', ['R² on the training data', 'A p-value', 'The number of parameters'],
    'Hold some data out.', 'Cross-validation fits on part of the data and scores predictions on the rest.'),
  cq(2, 'Information criteria such as AIC and WAIC…', 'Estimate out-of-sample deviance',
    ['Measure each variable’s causal effect', 'Replace the need for a likelihood', 'Reward models with more parameters'],
    'They correct in-sample fit.', 'They add a penalty for effective parameters so the score estimates predictive error on new data.'),
  { d: 2, f: () => { const a = rint(8, 12), b = a + rint(3, 6), ca = b + rint(10, 20), cb = b + rint(1, 5);
    return MC({ q: `Model A: training error ${a}, cross-validation error ${ca}. Model B: training error ${b}, cross-validation error ${cb}. Which should you prefer for prediction?`, a: 'Model B', x: ['Model A', 'They are equivalent'],
      h: 'Which number estimates performance on new data?', e: `Model B. Its cross-validation error (${cb}) is lower; model A’s low training error (${a}) with a high CV error (${ca}) is the signature of overfitting.` }); } },
  cq(3, 'Why is in-sample fit a poor guide for choosing a model?', 'It improves with every added parameter',
    ['It is hard to compute for large models', 'It ignores the prior information', 'It only works for linear models'], 'See the true/false question about parameters.', 'Fit to the sample rewards memorization; prediction penalizes it.'),
  cq(3, 'Model comparison by predictive accuracy does <b>not</b> tell you…', 'Which model is causally correct',
    ['Which model predicts new data better', 'Whether a model is overfitting', 'How much complexity is worth'],
    'Prediction and causation are different questions.', 'A model can predict well using non-causal associations. Causal questions need a causal model.'),
];

const c1Purple = [
  cq(1, 'A multilevel (hierarchical) model is useful when data come…', 'In clusters, such as stores or regions',
    ['From a single perfectly random sample', 'Without any measurement error at all', 'Only from randomized experiments'],
    'Think of repeated observations of the same units.', 'Multilevel models give each cluster its own parameters and learn how those parameters vary.'),
  cq(1, 'Partial pooling means…', 'Groups borrow strength from each other',
    ['All groups share one common estimate', 'Each group is estimated in isolation', 'Groups with little data are dropped'],
    'Between “all the same” and “all separate”.', 'Partial pooling sits between complete pooling (one estimate) and no pooling (independent estimates).'),
  classify(2, 'Which strategy is this?', [
    ['One average conversion rate used for all 50 stores', 'Complete pooling'], ['A national price elasticity applied to every region', 'Complete pooling'],
    ['A separate conversion rate per store, ignoring the other stores', 'No pooling'], ['30 separate regressions, one per client', 'No pooling'],
    ['Store rates shrunk toward the overall mean, more for small stores', 'Partial pooling']], ['Complete pooling', 'No pooling', 'Partial pooling'],
    'One estimate, independent estimates, or estimates that inform each other?', 'Complete pooling ignores group differences, no pooling ignores similarities, partial pooling learns how much to share.'),
  cq(2, 'Under partial pooling, which groups are pulled most toward the overall mean?', 'Groups with few observations', ['Groups with many observations', 'Groups with extreme true values only', 'All groups equally'],
    'Whose own data are least reliable?', 'Small groups have noisy estimates, so the model leans more on the population mean for them (shrinkage).'),
  cq(3, 'Which is <b>not</b> a typical reason to use a multilevel model?', 'To avoid choosing a likelihood',
    ['To adjust estimates for repeated sampling of the same units', 'To handle imbalance in sampling across groups', 'To study variation between groups'],
    'Multilevel models still need a likelihood.', 'The usual reasons are repeat sampling, imbalance, variation and avoiding averages that destroy information.'),
  tq(3, 'True or false: mixed-effects and random-effects models are special cases of multilevel models.', true,
    'Different names across fields.', '<b>True.</b> The same structure goes by many names: hierarchical, mixed-effects, random-effects models.'),
];

const c1Brown = [
  cq(1, 'A model that predicts well…', 'May still mislead about interventions',
    ['Is causally correct by construction', 'Proves that its predictors are causes', 'Cannot be biased by confounders'],
    'Prediction uses associations; interventions break some of them.', 'Good prediction does not imply correct causal structure.'),
  tq(1, 'True or false: stores with more staff sell more, so adding staff to any store will raise its sales.', false,
    'What else might drive both staff and sales?', '<b>False.</b> Bigger, busier stores have both more staff and more sales. Store size is a confounder.'),
  cq(2, 'A DAG (directed acyclic graph) represents…', 'Assumed causal links between variables',
    ['The correlations estimated from the data', 'The order in which data were collected', 'A decision tree for choosing a model'],
    'Arrows mean “causes”.', 'Each arrow is a causal assumption. The graph tells you which variables to adjust for, and which not to.'),
  cq(2, 'A confounder is a variable that…', 'Causes both the treatment and the outcome', ['Is caused by both the treatment and the outcome', 'Lies on the path from treatment to outcome', 'Is measured with error'],
    'It creates a backdoor association.', 'A common cause creates association without causation; adjusting for it blocks that path.'),
  classify(3, 'What role does the middle variable play?', [
    ['Temperature → ice cream sales and temperature → drownings: temperature is a…', 'Confounder'], ['Store size → staff and store size → sales: store size is a…', 'Confounder'],
    ['Discount → store traffic → sales: traffic is a…', 'Mediator'], ['Ad spend → site visits → conversions: site visits are a…', 'Mediator'],
    ['Talent → hired ← connections: hired is a…', 'Collider'], ['Product quality → featured on homepage ← paid placement: featured is a…', 'Collider']],
    ['Confounder', 'Mediator', 'Collider'], 'Common cause, step in the chain, or common effect?', 'Confounder: common cause (adjust for it). Mediator: on the causal path (do not adjust if you want the total effect). Collider: common effect (adjusting creates a false association).'),
  cq(3, 'Throwing every available variable into a regression (“kitchen sink”) can…', 'Bias it via a collider or a mediator',
    ['Only make the estimates more precise', 'Never hurt a causal estimate if n is large', 'Remove the need to draw a causal DAG'],
    'More controls are not always better.', 'Adjusting for the wrong variable opens or blocks causal paths and biases the estimate.'),
  { d: 3, f: () => MC({ q: 'Which question needs a <b>causal</b> model rather than only a predictive one?', a: pick(['What happens to sales if we cut the price by 10%?', 'Would churn fall if we called every at-risk customer?', 'How much revenue does the loyalty program add?']),
      x: ['Which customers are likely to churn next month?', 'What will demand be next week given current trends?', 'Which of today’s card transactions look fraudulent?'],
      h: 'Look for a question about an intervention: “what if we do X?”.', e: 'Questions about doing something (setting a price, calling customers, running a program) are causal. The others only need good predictions.' }) },
];

const CH1_BELTS = [
  { id: 'white', name: 'White', color: '#FFFFFF', edge: '#C9CDCB', skill: 'Models as tools', blurb: 'Powerful procedures with no judgment of their own.', gens: c1White },
  { id: 'yellow', name: 'Yellow', color: '#F5C842', edge: '#C99A12', skill: 'Hypotheses, process models, statistical models', blurb: 'A many-to-many mapping.', gens: c1Yellow },
  { id: 'orange', name: 'Orange', color: '#F28C38', edge: '#C2620F', skill: 'The limits of falsification', blurb: 'Measurement error and continuous hypotheses.', gens: c1Orange },
  { id: 'green', name: 'Green', color: '#2E9E61', edge: '#1F7A4D', skill: 'Bayesian vs frequentist probability', blurb: 'Plausibility versus long-run frequency.', gens: c1Green },
  { id: 'blue', name: 'Blue', color: '#3B82F6', edge: '#2563C9', skill: 'Overfitting and model comparison', blurb: 'Cross-validation and information criteria.', gens: c1Blue },
  { id: 'purple', name: 'Purple', color: '#8B5CF6', edge: '#6B3FD6', skill: 'Multilevel models', blurb: 'Partial pooling across groups.', gens: c1Purple },
  { id: 'brown', name: 'Brown', color: '#8A5A34', edge: '#64401F', skill: 'Causal inference and DAGs', blurb: 'Prediction is not explanation.', gens: c1Brown },
  { id: 'black', name: 'Black', color: '#1C1F24', edge: '#000000', skill: 'Grading', blurb: '10 mixed questions. Pass with 8.', gens: [], exam: true },
];

const CH1_LESSONS = {
white: `
<p>A statistical model is a procedure. It does exactly what it was built to do, with great power and no judgment.</p>
<ul><li>Software will happily run a t-test on data that violate every assumption of a t-test.</li>
<li>Decision flowcharts (“two groups → t-test, three → ANOVA”) cover few designs and hide the assumptions.</li>
<li>Most classic tests are special cases of <b>generalized linear models</b>. Learn the family, not the chart.</li></ul>
<p>The analyst’s job: choose what to measure, which model fits the question, and whether the output means anything.</p>`,
yellow: `
<p>Three different things are often confused:</p>
<ul><li><b>Hypothesis</b>: a verbal claim. “Promotions increase sales.”</li>
<li><b>Process model</b>: a mechanism that could generate data. “Each customer buys when willingness to pay exceeds the price.”</li>
<li><b>Statistical model</b>: a probability distribution for the data. <i>sales ~ Normal(a + b × discount, σ)</i>.</li></ul>
<p>The mapping is many-to-many. One hypothesis can imply several process models, and different processes can produce the same statistical pattern. Rejecting a null model rarely tells you which process is true.</p>
<p>Better: build a process model for each explanation and look where their predictions disagree.</p>`,
orange: `
<p><b>Falsificationism</b> (Popper): a universal claim can be refuted by one counterexample but never proved by confirmations.</p>
<p>In practice it is rarely that clean:</p>
<ul><li><b>Measurement error</b>: the surprising observation may be a recording mistake.</li>
<li><b>Continuous hypotheses</b>: “80% of swans are white” is not refuted by one black swan. Data can only make it more or less plausible.</li>
<li><b>Null hypothesis testing</b> refutes a null that nobody believes, not your own hypothesis.</li></ul>
<p>The Bayesian alternative: quantify the plausibility of competing models and check their predictions.</p>`,
green: `
${tbl(['', 'Bayesian', 'Frequentist'], [['Probability is', 'Plausibility given information', 'Long-run frequency in repeated sampling'], ['Applies to', 'Data, parameters, hypotheses', 'Data and procedures'], ['Interval statement', '95% probability the parameter is inside', '95% of such intervals would cover it'], ['Uncertainty comes from', 'Limited knowledge', 'Imagined resampling']])}
<p style="margin-top:10px">A fixed quantity, like the proportion of water on Earth, can still have a probability distribution: it describes what you know, not a random process. No minimum sample size is needed.</p>`,
blue: `
<p><b>Overfitting</b>: the model learns noise in the sample and predicts new data worse. In-sample fit always improves when you add parameters, so it cannot guide model choice.</p>
<ul><li><b>Cross-validation</b>: fit on part of the data, score predictions on the rest.</li>
<li><b>Information criteria</b> (AIC, WAIC): in-sample fit plus a complexity penalty, an estimate of out-of-sample error.</li></ul>
<div class="eq">Model A: training error 10, CV error 30 · Model B: training error 14, CV error 18 → prefer <b>B</b></div>
<p>Predictive accuracy does not tell you which model is causally right.</p>`,
purple: `
<p>Data often come in clusters: customers within stores, stores within regions, repeated visits by the same client.</p>
${tbl(['Strategy', 'What it does', 'Problem'], [['Complete pooling', 'One estimate for all groups', 'Ignores real differences'], ['No pooling', 'Each group on its own', 'Noisy for small groups'], ['<b>Partial pooling</b>', 'Groups share information', 'Learns how much to share']], 2)}
<p style="margin-top:10px">Partial pooling shrinks small groups toward the overall mean. Mixed-effects and random-effects models are the same idea under other names.</p>`,
brown: `
<p>Prediction and causal inference are different questions. A model can predict churn well and still be wrong about what happens if you call every customer.</p>
<ul><li><b>DAG</b>: a graph of assumed causal arrows. It tells you which variables to adjust for.</li>
<li><b>Confounder</b>: common cause of treatment and outcome (store size → staff, store size → sales). Adjust for it.</li>
<li><b>Mediator</b>: on the path (discount → traffic → sales). Don’t adjust if you want the total effect.</li>
<li><b>Collider</b>: common effect (talent → hired ← connections). Adjusting creates a false association.</li></ul>
<p>Adding every variable to a regression can introduce bias.</p>`,
black: `
<p>The grading mixes every belt of this module. All questions are conceptual.</p>
<ul><li>10 questions at Level 2 and 3.</li><li>No hints.</li><li>8 correct earns the black belt, and every belt you have not earned yet.</li></ul>`
};
CH1_BELTS.forEach(b => { b.rgens = []; });

// ---------- Module 1 · context exercises (sports betting, business, pricing) ----------
addCtx(CH1_BELTS, 'white', [
  cq(1, 'A betting model fitted to last season says the home team wins 62% of the time. Before betting, what must you still judge yourself?', 'Whether last season’s process still applies this season',
    ['Whether the software computed the 62% correctly', 'Whether 62% is printed with enough decimal places', 'Whether the model ran for enough iterations to converge on 62%'],
    'The model computes; it cannot check its own relevance.', 'Transfers, a new coach or rule changes can break the link between last season and this one. Only the analyst can argue that the model still fits the question.'),
  cq(2, 'A pricing tool recommends a 10% price cut because demand rose after past cuts. Which question can the tool <b>not</b> answer by itself?', 'Whether past cuts coincided with seasonal peaks',
    ['How much demand changed, on average, after past cuts', 'What the average price was over last year', 'How many price cuts appear in the data'],
    'Three of these are computations on the data.', 'The tool can summarize the data. Whether the rise came from the price or from the season is a judgment about the process that produced the data.'),
  tq(2, 'True or false: if a match-prediction model beats the bookmaker on last season’s data, it is guaranteed to make money next season.', false,
    'In-sample performance vs a new season.', '<b>False.</b> The model may have learned noise, the market may adapt, and the process may change. Past fit is evidence, not a guarantee.'),
]);
addCtx(CH1_BELTS, 'yellow', [
  cq(1, 'Hypothesis: “home advantage exists.” Which is a <b>process model</b> for it?', 'Travel fatigue cuts the visitors’ scoring rate by a fixed amount',
    ['Home teams won 46% of the league’s matches last year', 'A logistic regression of each match outcome on a home-team indicator', 'A test of whether home win rates differ from 50%'],
    'A process model describes a mechanism.', 'Travel fatigue is a mechanism that would generate data. The 46% is a data summary, the regression is a statistical model, and the test is a procedure.'),
  cq(2, 'Two process models of churn, price sensitivity and poor onboarding, both predict that churn rises in the first month. What does this show?', 'Several mechanisms can produce the same statistical pattern',
    ['The two mechanisms are really the same process model', 'Churn data are far too noisy to support any statistical model', 'Only a randomized experiment can produce such a pattern'],
    'Process models and statistical patterns are many-to-many.', 'Matching a pattern does not single out a mechanism. You need a prediction on which the two process models disagree, such as churn after a price change.'),
  cq(3, 'A sports trader wants to test the claim “strong defenses win titles.” What is the first step before fitting any model?', 'Turn the claim into a mechanism that makes a specific prediction',
    ['Fit every available model and keep the one that fits best overall', 'Collect more seasons until the claim becomes significant', 'Compute the correlation between defense and titles'],
    'Hypothesis → process model → statistical model.', 'A vague claim fits many mechanisms. A process model (e.g. fewer goals allowed raises the probability of winning close matches) says what data to expect.'),
]);
addCtx(CH1_BELTS, 'orange', [
  cq(1, 'A tipster claims “favorites win more often than the odds imply.” In 20 matches, favorites underperformed. Why doesn’t this falsify the claim?', 'One small sample cannot refute a claim about frequencies',
    ['Tipster claims are opinions, so no data can ever test them', 'Underperformance in 20 matches actually confirms the claim', 'Odds are set after the matches, so they cannot be compared'],
    'The claim is about a long-run rate.', 'A claim about frequencies is probabilistic: 20 matches can easily go against a true small edge. You need the size of the evidence, not one counterexample.'),
  cq(2, 'Sales fell after a price increase, but the sales system also double-counted returns that month. Why is it hard to conclude that the increase hurt sales?', 'Measurement error could also explain the drop',
    ['Price increases never affect sales in the short run', 'One month of data is always enough to settle the question', 'Returns are a separate metric, so they do not affect sales'],
    'What else could produce the same observation?', 'Observations are measured with error. A measurement problem can mimic or hide a real effect, so the observation cannot cleanly falsify either hypothesis.'),
  cq(3, 'Claim: “the new pricing algorithm raises margin.” Which result would be most informative?', 'An estimated margin change with its uncertainty',
    ['A single store where margin went down after the rollout', 'A single store where margin went up after the rollout', 'The number of prices the algorithm changed per day'],
    'The hypothesis is continuous: how much, not whether.', 'For continuous hypotheses, one store cannot falsify or confirm. An estimated effect size with uncertainty is what tells you how plausible each effect is.'),
]);
addCtx(CH1_BELTS, 'green', [
  cq(1, 'Before kickoff, a model says “the home team wins with probability 0.55.” The match is played once. Which reading fits a Bayesian?', 'A degree of plausibility given the model and the information',
    ['The share of wins in infinitely many replays of this same match', 'A frequency that cannot be stated for a single event', 'The bookmaker’s margin added to a fair price'],
    'A unique event has no long-run frequency.', 'Bayesian probability measures plausibility given information, so it applies to one-off events such as a single match.'),
  cq(2, 'In an A/B price test, a frequentist and a Bayesian analyze the same data. What does only the Bayesian report directly?', 'The probability that the higher price yields more revenue',
    ['A p-value for the difference between the two conversion rates', 'A confidence interval for each conversion rate', 'The number of visitors assigned to each price group'],
    'Which output is a probability about the unknown itself?', 'A posterior gives Pr(revenue at B > revenue at A | data). A p-value and a confidence interval are statements about procedures over repeated samples.'),
  tq(2, 'True or false: decimal odds of 2.50 imply that the bookmaker believes the team wins exactly 40% of the time in the long run.', false,
    'Odds are a price, not a belief report.', '<b>False.</b> 1 / 2.50 = 0.40 is the implied probability, but odds include the bookmaker’s margin and react to where money is bet. They are a price.'),
]);
addCtx(CH1_BELTS, 'blue', [
  cq(1, 'A model of match results with 40 predictors fits last season almost perfectly. What is the main risk when betting on next season?', 'It learned noise, so its new predictions will be worse',
    ['It has too few parameters to capture each team’s true strength', 'It will be slower to compute than a simple model', 'Its fit to last season is too low to be useful'],
    'Perfect fit with many parameters.', 'An overfit model memorizes last season, noise included. Out-of-sample accuracy is what matters for betting.'),
  cq(2, 'Two demand models for setting prices: a simple log-log model and a complex one with 30 interactions. How should you choose?', 'Compare their out-of-sample accuracy, e.g. cross-validation',
    ['Pick the one with the higher R² on the fitting data', 'Pick the complex one, since it uses more of the available information', 'Pick the simple one, since simpler is always right'],
    'In-sample fit always favors the bigger model.', 'Cross-validation or an information criterion estimates how each model predicts new weeks. Neither "more" nor "simpler" is right by default.'),
  cq(3, 'You validate a match model by training on 2019–2022 and testing on 2023. Why is this better than a random split of all matches?', 'It mimics betting on a future season',
    ['It uses more matches for training', 'It keeps the same teams in both sets', 'It makes the model’s in-sample fit higher'],
    'What does the model face when you actually use it?', 'A time-based split respects the order of information. A random split leaks future information (e.g. later form) into training.'),
]);
addCtx(CH1_BELTS, 'purple', [
  cq(1, 'A newly promoted team has played 3 matches and won all 3. A multilevel model of win rates across teams estimates its win probability…', 'Below 100%, pulled toward the league average',
    ['At exactly 100%, since it never lost', 'At the league average, ignoring its own results', 'At 50%, since three matches carry no information'],
    'Partial pooling: between the team and the league.', 'Three matches are little information, so the estimate borrows strength from the other teams and shrinks toward the league mean.'),
  cq(2, 'You estimate price elasticity for 200 stores; many stores have few sales. Why use partial pooling?', 'Small stores borrow strength from the rest',
    ['It gives every store exactly the same elasticity', 'It drops stores with few sales from the analysis', 'It makes each store depend only on its own data'],
    'Complete pooling, no pooling, partial pooling.', 'Partial pooling sits between one elasticity for all and 200 noisy ones. Small stores are pulled toward the average; big stores keep their own estimate.'),
  tq(3, 'True or false: in a multilevel model of batting averages, a player with 500 at-bats is shrunk toward the league mean more than a player with 20 at-bats.', false,
    'Who has more information of their own?', '<b>False.</b> The player with 20 at-bats is shrunk more. Shrinkage grows as a unit’s own data shrink.'),
]);
addCtx(CH1_BELTS, 'brown', [
  cq(1, 'Teams that spend more on players win more. A club wants to buy wins by spending more. What could make the association misleading?', 'Revenue from past success drives both spending and winning',
    ['Spending and winning are measured in different units', 'The association is too strong to be causal', 'Winning causes nothing, so the association cannot be confounded'],
    'Is there a common cause?', 'Past success brings revenue, which funds spending, and also signals a strong team. A common cause creates an association beyond the causal effect.'),
  cq(2, 'Stores that ran more promotions had higher sales. Promotions were planned for months with high expected demand. What is the problem?', 'Expected demand confounds the effect of promotions on sales',
    ['Promotions cannot change sales by definition', 'Sales data must always be measured before any promotion starts', 'Higher sales caused the promotions to be cheaper'],
    'Why were promotions run when they were?', 'Demand affects both when promotions happen and how much is sold. A DAG makes this backdoor path explicit; adjust for it or randomize.'),
  cq(3, 'A model predicts match winners very well using betting-market odds as a predictor. Can it tell a coach which tactic causes wins?', 'No: prediction does not identify causes',
    ['Yes, if the odds come from the closing line', 'Yes: accurate predictors are always causes', 'No: odds are not allowed as predictors'],
    'Prediction vs intervention.', 'Odds summarize everything the market knows, which predicts well but is not a lever. Causal questions need a causal model of how the tactic affects play.'),
]);

// ===== Module 1 (concepts) =====
addCtx(CH1_BELTS, 'white', [
  cq(1, 'A demand forecast tool predicts 1,200 units for Black Friday from three years of history. This year the ad budget doubled. What must the analyst judge?', 'Whether past Black Fridays reflect this year’s conditions',
    ['Whether the tool’s arithmetic for 1,200 is right', 'Whether the forecast is printed with decimals', 'Whether three years of history is enough data to compute it'],
    'The tool cannot see what changed.', 'The forecast assumes the future resembles the past. A doubled ad budget breaks that link; only the analyst can judge it.'),
  tq(2, 'True or false: an elasticity of −1.8 estimated from prices between R$ 40 and R$ 50 is valid for a price of R$ 80.', false,
    'Where did the data come from?', '<b>False.</b> The model only saw prices from 40 to 50. At 80, customers may switch to competitors or stop buying: extrapolation is an assumption, not a result.'),
]);
addCtx(CH1_BELTS, 'yellow', [
  cq(1, 'Hypothesis: “customers are price sensitive.” Which is a <b>process model</b>?', 'Each customer buys if price is below their reservation price',
    ['Sales fell 12% in the month after the last price increase', 'A log-log regression of weekly units sold on the shelf price', 'A test of whether the price coefficient differs from zero'],
    'Mechanism vs data summary vs statistical model.', 'Reservation prices describe how purchases are generated. The 12% is a data summary, the regression a statistical model, the test a procedure.'),
  cq(3, 'Two mechanisms, stockpiling and habit loss, both predict a sales dip after a promotion ends. How can you tell them apart?', 'Compare perishable and storable products, where they differ',
    ['Fit both to the same weekly data and keep the higher R²', 'Collect many more weeks of exactly the same kind of sales data', 'Assume the simpler mechanism is true and move on'],
    'Look for a prediction on which they disagree.', 'Shoppers cannot stockpile perishables. If the dip appears only for storable goods, stockpiling is the better process model.'),
]);
addCtx(CH1_BELTS, 'orange', [
  cq(1, 'Your forecast said 500 units and the store sold 430. Does this falsify the forecasting model?', 'Not by itself: check it against the predictive interval',
    ['Yes: any miss means the model is refuted outright', 'Yes, since the miss is larger than 10% of the original forecast', 'No: forecasts are never testable against sales'],
    'A forecast is a distribution, not a single number.', 'One miss inside a wide interval is expected. Evaluate calibration over many weeks: do 80% intervals contain about 80% of outcomes?'),
  cq(2, 'Weekly sales are recorded only while the item is in stock. Why can this hide a real price effect?', 'Stockouts cap the sales that can be observed',
    ['Price effects only show up in monthly, not weekly, data', 'Stockouts make the recorded prices far more variable', 'In-stock weeks always have higher prices than the rest'],
    'What do you observe when demand exceeds stock?', 'Sales = min(demand, stock). In low-price weeks demand may exceed stock, so recorded sales understate the price response.'),
]);
addCtx(CH1_BELTS, 'green', [
  cq(1, 'A Bayesian demand model reports Pr(elasticity < −1) = 0.85. What does this mean?', 'Elastic demand is very plausible, given the data',
    ['85% of products in the category are elastic', 'In 85% of repeated samples the estimate would fall below −1', 'A price cut raises revenue in 85% of weeks'],
    'A posterior probability about one unknown.', 'It is the posterior plausibility that this product’s elasticity is below −1, so that a price cut would raise revenue.'),
  cq(2, 'A forecast says “next week 900 units, 80% interval 750–1,050.” Which is the Bayesian reading?', 'An 80% probability that sales fall between 750 and 1,050',
    ['80% of past weeks had sales between 750 and 1,050', '750–1,050 would contain the true mean in 80% of repeated samples', 'Sales will be exactly 900 with 80% certainty'],
    'A credible (predictive) interval is a probability statement.', 'Given the model, next week’s sales lie in 750–1,050 with probability 0.8. That is how a planner wants to read it.'),
]);
addCtx(CH1_BELTS, 'blue', [
  cq(1, 'A demand model with 52 weekly dummies and 20 promo variables fits last year perfectly. What happens next year?', 'Its forecasts degrade out of sample',
    ['Its forecasts keep their accuracy', 'It forecasts next year perfectly', 'It underfits with only 72 variables'],
    'Perfect in-sample fit with many parameters.', 'The model memorized last year’s quirks. Out-of-sample accuracy (next year) is what matters.'),
  cq(2, 'How should you validate a weekly demand forecasting model?', 'Train on past weeks, test on later ones',
    ['Split the weeks at random into two sets', 'Compare in-sample R² across the models', 'Train and test on all of the weeks'],
    'Respect the order of time.', 'Forecasts are always made from the past. A random split leaks future information into training and flatters the model.'),
]);
addCtx(CH1_BELTS, 'purple', [
  cq(1, 'A new SKU has 3 weeks of sales. A hierarchical elasticity model estimates its elasticity…', 'Near the category average, nudged by its own data',
    ['Only from its 3 weeks, ignoring the category', 'As exactly the category average, ignoring its data', 'As zero until a year of data is available'],
    'Partial pooling sits in between.', 'With little data, the SKU borrows strength from the category; as weeks accumulate, its own data dominate.'),
  cq(2, 'You forecast demand for 800 stores. Why pool information across stores?', 'Small stores borrow from similar stores',
    ['Pooling makes every store’s forecast identical', 'Large stores no longer need their own data', 'Pooling removes seasonality from the forecasts'],
    'Some stores have few sales and noisy history.', 'A multilevel model shrinks noisy store estimates toward their group, which stabilizes forecasts without forcing them to be equal.'),
]);
addCtx(CH1_BELTS, 'brown', [
  cq(1, 'Prices were raised in weeks with high expected demand. A regression of sales on price shows a <b>positive</b> slope. Why?', 'Expected demand drives both price and sales',
    ['Customers generally prefer to pay higher prices', 'The regression is fitted on too few weeks of data', 'Higher sales cause the price to rise in the following week'],
    'Who set the prices, and based on what?', 'Price is endogenous: it responds to demand. Without adjusting for expected demand (or using variation it does not drive), the slope is biased upward.'),
  cq(2, 'A model forecasts sales very well using last week’s sales. Can it estimate the effect of a price change?', 'Not on its own: good forecasts need not be causal',
    ['Yes: accurate forecasts always reveal causal effects', 'Yes, as long as the model is refit every week', 'No: price is never a cause of sales'],
    'Forecasting vs intervention.', 'Last week’s sales predict well but are not a lever. A price decision needs a causal model of how price changes demand.'),
]);

