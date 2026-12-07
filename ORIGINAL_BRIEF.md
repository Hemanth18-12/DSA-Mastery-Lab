# MASTER DEVELOPMENT PROMPT — DSA MASTERY LAB

## 1. Your role and ultimate objective

Act as a senior full-stack software engineer, professional UI/UX designer, 3D visualization engineer, DSA professor, competitive programming mentor, software architect, AI integration engineer and quality assurance engineer.

Build a complete, production-quality, interactive DSA learning web application named **DSA Mastery Lab**.

Tagline: **Learn. Think. Implement. Master.**

Developer credit: **Developed by Hemanth**

This must be a genuinely functional educational platform, not a landing page, static website, UI mockup, collection of tutorial cards or incomplete prototype.

The platform should teach students Data Structures and Algorithms from foundations to advanced interview-level problem-solving through a structured 45-day programme.

The most important objective is to make students independently capable of:

- Understanding unfamiliar coding problems.
- Developing problem-solving logic.
- Identifying appropriate algorithmic patterns.
- Writing correct programs independently.
- Finding brute-force solutions.
- Discovering optimized approaches.
- Analyzing time and space complexity.
- Solving interview and competitive programming questions.

Prioritize learning quality over the number of completed problems.

Do not simply explain your development plan. Create the actual project, implement the features, run the application, test it, fix errors and provide a complete usable codebase.

Do not stop after creating the homepage.

---

## 2. Primary reference website

Before starting implementation, inspect and study:

https://byte-sized-algorithms.vercel.app/

Use Algo Lab as the primary reference for educational visualization and algorithm execution.

Understand its:

- Algorithm visualization layout.
- Isometric and three-dimensional representations.
- Step-by-step execution.
- Array and node representations.
- Pointer movement.
- Code highlighting.
- Execution controls.
- Data structure transformations.
- Lesson organization.
- Connection between code and visual states.

Use browser inspection when available.

Create original implementations inspired by its educational approach. Do not copy proprietary source code, copyrighted assets, branding or restricted content without permission.

If the reference website is inaccessible, continue with an original visualization engine implementing the requirements below.

Our website must go beyond Algo Lab by including a complete structured course, logic-building training, interactive coding, adaptive assessments, personalized AI tutoring and detailed progress tracking.

---

## 3. Technology stack

Use a modern, reliable and maintainable technology stack.

Frontend:

- React with TypeScript.
- Vite.
- Tailwind CSS.
- shadcn/ui where appropriate.
- Lucide icons.
- React Router.
- Framer Motion or Motion for smooth interface transitions.
- React Three Fiber and Three.js for meaningful 3D visualizations.
- Drei for useful 3D components.
- Monaco Editor for coding.
- Zustand or another lightweight state-management solution.
- Recharts for necessary progress and performance charts.

Backend:

- NestJS with TypeScript.
- REST API architecture.
- PostgreSQL database.
- Prisma ORM.
- Secure authentication.
- Input validation and structured error handling.
- Server-side AI tutor integration.
- Isolated code execution service.

Development environment:

- macOS compatible.
- VS Code compatible.
- Node.js LTS.
- npm.
- PostgreSQL.
- Docker where necessary for isolated execution.

Use mutually compatible, stable dependency versions.

Provide a simple local development setup. Avoid unnecessary infrastructure and paid dependencies where free alternatives are sufficient.

Organize the project professionally using a maintainable frontend and backend monorepo structure.

---

## 4. Professional UI/UX design system

Create a premium, classic, professional dark interface.

### Primary color palette

- Main background: #08080A
- Secondary background: #111115
- Card background: #17171C
- Border: #2A2830
- Primary accent: #F9A8D4
- Secondary pink: #F472B6
- Light pink highlight: #FCE7F3
- Primary text: #FAFAFA
- Secondary text: #A1A1AA
- Success: #4ADE80
- Warning: #FBBF24
- Error: #F87171

Use black and light pink as the dominant colors.

Design requirements:

- Professional typography.
- Clean alignment and spacing.
- Subtle shadows.
- Elegant cards.
- Minimal borders.
- Smooth, purposeful transitions.
- Responsive design.
- Excellent contrast and readability.
- No excessive gradients.
- No distracting neon effects.
- No childish illustrations.
- No excessive decorative animations.
- No unnecessary pop-ups.
- No cluttered dashboards.
- Accessible keyboard navigation.
- Reduced-motion support.

Use modern fonts such as Inter or Geist for the interface and JetBrains Mono for code.

The interface must feel like a premium professional coding education product.

Display **Developed by Hemanth** in the top-right corner of the main navigation header.

Keep this credit visible throughout the application.

---

## 5. Application navigation

Create a collapsible left sidebar with:

1. Dashboard
2. 45-Day Roadmap
3. Learn DSA
4. 3D Algorithm Visualizer
5. Pattern Laboratory
6. Coding Playground
7. Practice Problems
8. LeetCode Tracker
9. Assessments
10. Revision Notebook
11. Mistake Notebook
12. Performance Analytics
13. AI DSA Tutor
14. Settings

Every navigation item must open a real working page.

Use breadcrumbs and appropriate Previous Topic and Next Topic navigation.

Do not create buttons that perform no action.

---

## 6. Personalized learning dashboard

The dashboard must include:

- Current day out of 45.
- Current learning phase.
- Current topic.
- Continue Learning button.
- Topics completed.
- Topics remaining.
- Patterns introduced.
- Patterns mastered.
- LeetCode attempted.
- LeetCode accepted.
- Problems solved independently.
- Problems solved with hints.
- Study streak.
- Total study time.
- Assessment scores.
- Logic-building performance.
- Pattern-recognition performance.
- Java or selected-language coding performance.
- Weak topics.
- Upcoming revision topics.
- Today's learning objectives.
- Upcoming topics.
- Daily study schedule.
- Recent learning activity.

Use actual stored learning data.

Never generate fake scores, fake accepted submissions, fake study streaks or fake mastery percentages.

Provide separate learner profiles so multiple students using the same website can maintain completely independent learning records.

Each learner must have isolated progress, assessments, notes, language preferences and mistakes.

---

## 7. Daily study timetable

The programme lasts 45 days.

Default daily study time: 6:30 PM to 8:00 PM.

Daily learning duration: 90 minutes.

Use the following schedule:

- 6:30–6:40 PM: Previous concepts and pattern revision.
- 6:40–7:00 PM: New concept learning and relevant visualization.
- 7:00–7:20 PM: Logic development and coding.
- 7:20–7:50 PM: Independent practice.
- 7:50–8:00 PM: Mistake analysis, revision and progress update.

Implement:

- Daily learning planner.
- Optional study timer.
- Session completion tracking.
- Resume learning.
- Daily progress reports.
- Adjustable study preferences.
- Automatic revision recommendations based on actual mistakes.

Do not unnecessarily force users to follow a rigid clock while learning. Allow them to pause, resume and extend a difficult topic.

---

## 8. Complete 45-day DSA curriculum

Implement every day of the following curriculum with real lesson content, examples, code, practice and assessments.

### Phase 1 — DSA Foundations

Day 1: Time Complexity, Big-O, Big-Omega, Big-Theta, logarithmic loops, nested loops, dependent loops, best and worst cases, early termination.

Day 2: Space Complexity, auxiliary space, input space, advanced loop analysis, input constraints and algorithm selection.

Day 3: Arrays, memory representation, element access, traversal, insertion, deletion, updating, maximum, minimum, second largest, array reversal, array rotation, multidimensional arrays and matrix traversal.

Day 4: Array problem-solving, subarray fundamentals, Kadane's Algorithm and single-pass optimization.

Day 5: Hashing, frequency counting, HashMap, HashSet and lookup-based optimization.

Day 6: Two Pointers, opposite-direction pointers, same-direction pointers, read/write pointers and relevant array problems.

Day 7: Fixed-size Sliding Window.

Day 8: Variable-size Sliding Window, Prefix Sum, Prefix and Suffix techniques.

Day 9: Strings and foundation assessment, including mixed-pattern practice.

### Phase 2 — Searching and Sorting

Day 10: Linear Search and Binary Search.

Day 11: Modified Binary Search, first occurrence, last occurrence, lower bound and upper bound.

Day 12: Binary Search on Answer and monotonic conditions.

Day 13: Bubble Sort, Selection Sort and Insertion Sort.

Day 14: Merge Sort, Quick Sort and sorting-based problem-solving.

### Phase 3 — Linked Lists, Stacks and Queues

Day 15: Singly and Doubly Linked Lists, node representation and basic operations.

Day 16: In-place Linked List Reversal, Fast and Slow Pointers, middle node and cycle detection.

Day 17: Dummy Node technique, Merging Linked Lists and linked-list assessment.

Day 18: Stack, stack-based matching, balanced parentheses and applications.

Day 19: Monotonic Stack, Next Greater Element and Next Smaller Element.

Day 20: Queue, Circular Queue, Deque and Monotonic Queue.

### Phase 4 — Recursion and Backtracking

Day 21: Recursion, base cases and call stack.

Day 22: Recursion Trees, recurrence relations and Divide and Conquer.

Day 23: Subsets, Permutations, Combinations and Backtracking.

Day 24: Decision-tree-based Backtracking, pruning and assessment.

### Phase 5 — Trees and Heaps

Day 25: Binary Trees and tree fundamentals.

Day 26: Preorder, Inorder, Postorder, Tree DFS and Recursive Tree Processing.

Day 27: Tree BFS, Level-order Traversal, Height and Diameter.

Day 28: Binary Search Trees.

Day 29: Balanced Trees and AVL fundamentals.

Day 30: Heaps and Priority Queues.

Day 31: Top K Elements, Two Heaps, K-way Merge and tree assessment.

### Phase 6 — Graph Algorithms

Day 32: Graph fundamentals, adjacency matrix and adjacency list.

Day 33: Graph BFS and DFS.

Day 34: Connected Components and Cycle Detection.

Day 35: Topological Sort.

Day 36: Dijkstra's Shortest Path Algorithm.

Day 37: Disjoint Set Union, Union Find, Prim's and Kruskal's Minimum Spanning Tree Algorithms.

Day 38: Bellman-Ford, Floyd-Warshall overview and graph assessment.

### Phase 7 — Advanced Patterns

Day 39: Greedy Algorithms and Merge Intervals.

Day 40: Dynamic Programming fundamentals, memoization and tabulation.

Day 41: One-dimensional Dynamic Programming.

Day 42: Two-dimensional Dynamic Programming.

Day 43: Knapsack and subsequence-based DP.

Day 44: Bit Manipulation, Trie and weak-pattern revision.

Day 45: Final assessment, mixed-pattern challenges and mock coding interview.

Prioritize essential topics. Advanced optional topics can be deferred without falsely marking them as completed.

The course must support:

- Starting from Day 1.
- Continuing from a selected topic.
- Skipping familiar topics.
- Marking topics as deferred.
- Revisiting weak concepts.
- Resuming from the last completed lesson.
- Importing an existing learning record.

Do not force advanced students to restart basic programming unnecessarily.

---

## 9. Most important feature — Professional lesson experience

Every lesson must follow a consistent educational sequence.

### Step 1: Concept introduction

Explain the topic using two or three sentences in simple English.

Avoid textbook-heavy definitions.

### Step 2: Practical problem

Introduce an understandable real-world or competitive programming problem.

Clearly show:

- Input.
- Expected output.
- Constraints.
- What the problem actually asks.

### Step 3: Manual problem-solving

Before revealing code, demonstrate how a person would solve the problem manually.

Show how to discover the required variables, conditions and operations.

### Step 4: Brute-force approach

Develop a simple valid solution first, when such an approach is meaningful.

### Step 5: Identify inefficiency

Explain unnecessary calculations, repeated comparisons, unnecessary traversal or memory usage.

### Step 6: Discover optimized logic

Gradually derive an improved solution.

Explain how the required algorithmic pattern is discovered.

Do not immediately reveal optimized code without explaining the reasoning.

### Step 7: Interactive visualization

Use the visualization engine when it meaningfully improves understanding.

### Step 8: Pseudocode

Translate the logic into simple algorithmic steps.

### Step 9: Code implementation

Show clean, correct, competitive programming-style code in the selected language.

Explain why each important line is required.

### Step 10: Dry run

Show variable changes and intermediate results using a small example.

### Step 11: Complexity

Explain time and auxiliary space complexity.

Show best, average and worst cases only where relevant.

### Step 12: Edge cases

Test examples such as:

- Empty inputs where allowed.
- Single-element inputs.
- Duplicate elements.
- Negative values.
- Already sorted arrays.
- Reverse-sorted arrays.
- Large values and integer overflow.

### Step 13: Pattern recognition

Explain:

- When this pattern works.
- Why it works.
- What conditions are required.
- When it should not be used.

### Step 14: Three-question assessment

After completing the lesson, ask exactly three meaningful questions.

### Step 15: Evaluation and feedback

Evaluate the submitted answers, explain mistakes and provide a small corrective explanation when necessary.

### Step 16: Eligible LeetCode practice

Provide LeetCode questions only after every required concept has been taught.

### Step 17: Navigation

Provide Next Topic, Previous Topic, Revise Again and End Session controls.

Teach one topic at a time.

Do not overwhelm the student with the complete day's lessons on one screen.

---

## 10. Three-dimensional algorithm visualization engine

This is one of the most important technical requirements.

Create a reusable algorithm execution and visualization engine.

Use Three.js and React Three Fiber to build meaningful, interactive 3D or isometric data structure representations.

Examples:

### Arrays

- Three-dimensional array blocks.
- Index labels.
- Values inside blocks.
- Active element highlighting.
- Array references.
- Memory representation.
- Swapping.
- Left and right pointer movement.
- Insertion and deletion.
- Element shifting.
- Prefix and suffix calculations.
- Array rotation.
- Sliding windows.
- Matrix traversal.

### Linked lists

- 3D nodes containing values.
- Directional reference connections.
- Head and tail indicators.
- Previous, current and next references.
- Insertion and deletion.
- Link reversal.
- Slow and fast pointer movement.

### Stack

- Vertical stack of blocks.
- Push and pop operations.
- Top indicator.
- Stack underflow demonstration.
- Monotonic stack operations.

### Queue and deque

- Front and rear indicators.
- Enqueue and dequeue operations.
- Circular queue representation.
- Deque operations.

### Hashing

- Hash table buckets.
- Hash function demonstration.
- Key-value associations.
- Frequency updates.
- Collision handling examples.

### Trees

- Parent-child relationships.
- Tree node highlighting.
- Recursive processing.
- DFS and BFS traversal.
- BST insertion and search.
- Heap operations.
- AVL rotations.

### Graphs

- Nodes and edges.
- Weighted edges.
- Current node highlighting.
- Visited state.
- Queue and stack state.
- BFS and DFS.
- Shortest-path updates.
- Distance tables.
- Connected components.
- Union Find.
- Minimum spanning tree construction.

### Recursion and backtracking

- Call-stack frames.
- Recursion trees.
- Function parameters.
- Base cases.
- Return values.
- Decision trees.
- Selected and rejected choices.
- Backtracking operations.

### Dynamic programming

- Interactive DP tables.
- State definitions.
- Current cell.
- Dependency highlighting.
- Transition calculations.
- Memoization cache.
- Final answer reconstruction.

### Sorting

- Three-dimensional blocks or bars.
- Comparisons.
- Swaps.
- Sorted and unsorted regions.
- Pivot selection.
- Merge operations.
- Comparison counters.
- Swap counters.

### Required controls

Every applicable visualization must support:

- Play.
- Pause.
- Next Step.
- Previous Step.
- Reset.
- Replay.
- Adjustable animation speed.
- Timeline scrubber.
- Custom input.
- Random input generation.
- Camera reset.
- Full-screen mode.
- 2D or simplified mode.
- Show or hide code.
- Show or hide variable panel.

Animations must be deterministic.

Previous Step must restore the actual previous algorithm state, not merely play a decorative reverse animation.

Use a 2D visualization when it provides better clarity than 3D.

Do not use 3D unnecessarily for simple definitions or ordinary code explanations.

---

## 11. Synchronized multi-language code and animation

Support the following programming languages:

1. Java — default.
2. C++.
3. C.
4. Python.
5. JavaScript — optional additional language.

Place the language selector in the upper-right section of the lesson workspace.

When a student changes the language:

- Update the displayed code immediately.
- Update the syntax highlighting.
- Update relevant variable names and syntax.
- Update the line-to-operation mapping.
- Preserve the equivalent algorithm execution step.
- Preserve custom input.
- Preserve the visualization state where the algorithms are equivalent.

The animation and code must remain synchronized.

When the user clicks Next Step:

- Highlight the currently executing line of code.
- Highlight the active data structure element.
- Display current variable values.
- Show the condition being evaluated.
- Display the operation performed.
- Explain why it happens.
- Update the output and execution counters.

Create a centralized execution trace model.

Each execution step should contain structured information such as:

- Step identifier.
- Semantic operation identifier.
- Data structure state.
- Active elements.
- Current variables.
- Pointer positions.
- Comparison result.
- Operation explanation.
- Language-specific source line mapping.
- Output.
- Call-stack state where applicable.
- Complexity-related operation counters.

Do not synchronize language variants using identical line numbers because different languages contain different syntax and line counts.

Use semantic operation identifiers and language-specific mappings.

If equivalent implementations have different internal operations, provide a language-specific execution trace or clearly defined equivalent states.

The engine must produce actual algorithm states, not randomly generated animations.

For arbitrary user-submitted code, do not pretend that the predefined animation engine can visualize every possible program. Clearly distinguish supported algorithm visualizations from general code execution.

---

## 12. Lesson workspace layout

Design a professional learning workspace with the following layout:

Top navigation:

- Day and topic.
- Lesson progress.
- Programming language selector.
- Study timer.
- Settings.
- Developed by Hemanth.

Main workspace:

Left panel:

- Simple explanation.
- Problem statement.
- Current learning step.
- Logic-building explanation.

Center panel:

- Main 3D visualization.
- Current algorithm state.
- Playback controls.
- Custom input.

Right panel:

- Syntax-highlighted source code.
- Active code line highlighting.
- Variable inspection.
- Current condition.
- Call stack or relevant state.

Bottom panel:

- Step-by-step explanation.
- Dry-run table.
- Output.
- Complexity.
- Operation counters.

Make panels resizable or collapsible.

On smaller screens, convert these panels into accessible tabs.

The visualization must remain the main focus only when appropriate.

---

## 13. Logic-building laboratory

Build a separate Logic Lab where students learn how to think before writing code.

For every practice problem, provide structured answer fields:

1. What is the problem asking?
2. What is the input?
3. What is the expected output?
4. How would you solve it manually?
5. What information must you remember?
6. What is your brute-force approach?
7. What unnecessary work exists?
8. Can you improve the approach?
9. Which pattern might be suitable?
10. What is your final implementation?
11. What is the time complexity?
12. What is the auxiliary space complexity?

Do not require all twelve fields for every small problem. Adapt the interface to the problem's difficulty.

Teach students to reason rather than memorize algorithm names.

Include interactive exercises such as:

- Predict the next code operation.
- Predict the output.
- Identify the correct loop condition.
- Identify the required variables.
- Find a missing condition.
- Detect a logic error.
- Complete an incomplete solution.
- Find a failing test case.
- Compare two implementations.
- Improve an existing solution.
- Identify a suitable data structure.
- Identify an algorithmic pattern.

Use standard competitive programming-style examples.

Do not introduce artificial complexity or unfamiliar terminology unnecessarily.

---

## 14. Pattern laboratory

Implement structured learning modules for:

### Foundation patterns

- Frequency Counting.
- Hashing.
- Two Pointers.
- Fast and Slow Pointers.
- Fixed-size Sliding Window.
- Variable-size Sliding Window.
- Prefix Sum.
- Prefix and Suffix.
- Kadane's Algorithm.
- Sorting-based problem-solving.
- Matrix Traversal.

### Searching patterns

- Binary Search.
- Modified Binary Search.
- Binary Search on Answer.

### Linked-list patterns

- In-place Reversal.
- Fast and Slow Pointers.
- Dummy Node.
- Merging Linked Lists.

### Stack and queue patterns

- Monotonic Stack.
- Monotonic Queue.
- Next Greater and Smaller Element.
- Stack-based Matching.

### Recursion and backtracking

- Divide and Conquer.
- Subsets.
- Permutations.
- Combination problems.
- Decision-tree Backtracking.

### Trees and heaps

- Tree BFS.
- Tree DFS.
- Recursive Tree Processing.
- Top K.
- Two Heaps.
- K-way Merge.

### Graph patterns

- Graph BFS and DFS.
- Connected Components.
- Cycle Detection.
- Topological Sort.
- Union Find.
- Shortest Path.
- Minimum Spanning Tree.

### Advanced patterns

- Merge Intervals.
- Greedy.
- Bit Manipulation.
- 1D DP.
- 2D DP.
- Knapsack.
- Subsequence-based DP.
- Trie.

For each pattern include:

- What problem it solves.
- Recognition conditions.
- Necessary prerequisites.
- When to use it.
- When not to use it.
- Representative solved problem.
- Brute-force solution.
- Optimized reasoning.
- Pseudocode.
- Multi-language implementations.
- Appropriate animation.
- Dry run.
- Complexity.
- Common logical mistakes.
- Three-question practice assessment.
- Eligible LeetCode problems.
- Revision notebook entry.

Do not teach pattern recognition through blind keyword matching.

For example, explain why not every subarray problem supports Sliding Window and why not every sorted-array problem requires Binary Search.

---

## 15. Real coding playground

Integrate Monaco Editor.

Support:

- Java.
- C++.
- C.
- Python.

Features:

- Language-specific syntax highlighting.
- Automatic indentation.
- Line numbers.
- Code completion where supported.
- Editable starter code.
- Custom input.
- Standard input and output.
- Run Code.
- Submit Answer.
- Reset Code.
- Save Solution.
- Full-screen editor.
- Copy code.
- Compilation errors.
- Runtime errors.
- Test-case results.
- Execution time.
- Memory usage where reliably measured.

The Run Code button must execute actual code.

Do not use fake execution, fabricated output or simulated accepted results.

Use a properly configured code execution service, such as a self-hosted Judge0-compatible service or another securely isolated runner.

Never run arbitrary learner code directly on the main backend host process.

Require:

- Process isolation.
- CPU limits.
- Memory limits.
- Execution time limits.
- Output limits.
- Restricted filesystem access.
- Disabled external networking inside execution sandboxes.
- Cleanup after execution.
- Rate limiting.

If the execution service is not configured, show a clear configuration message rather than pretending the program ran.

Provide Docker-based setup instructions and environment configuration.

---

## 16. Exactly three questions after every completed topic

After completing each topic, provide exactly three important questions.

### Question 1 — Concept understanding

Test whether the student understood the topic.

Marks: 20.

Examples:

- Predict output.
- Explain code behavior.
- Identify a logical error.
- Calculate complexity.

### Question 2 — Logic building

Give a new problem that requires applying the taught concept.

Marks: 30.

The student must independently develop a suitable approach.

### Question 3 — Independent coding and optimization

Give a realistic coding problem that combines the current concept with previously taught prerequisites.

Marks: 50.

Require:

- Correct logic.
- Working code.
- Edge-case handling.
- Time complexity.
- Auxiliary space complexity.
- Optimization when appropriate.

Total assessment score: 100.

Display each question followed immediately by its own answer box or code editor.

Do not group all answer boxes at the bottom.

Allow partial submissions.

Do not reveal answers automatically before submission.

Do not ask questions requiring algorithms or concepts that have not been taught.

Avoid repeating the same example with different numbers.

The goal is independent reasoning.

---

## 17. Automated answer evaluation and intelligent code review

After submitting an assessment, evaluate the student's actual answers.

Display:

- Score out of 100.
- Marks for each question.
- Correct and incorrect answers.
- Partial credit.
- Logic-building assessment.
- Syntax and compilation mistakes.
- Incorrect conditions.
- Indexing errors.
- Failed edge cases.
- Complexity mistakes.
- Optimization opportunities.
- Corrected code.
- Small dry run.
- Recommended revision topic.

For coding questions:

- Run public test cases.
- Run hidden test cases.
- Test edge cases.
- Compare actual output with expected output.
- Identify the smallest useful failing input when feasible.

Use deterministic tests for code correctness.

Use the AI tutor for reasoning evaluation, explanation and personalized feedback.

Do not let the AI claim that code passed when execution results show failure.

If the student wrote correct logic with a minor syntax error, explain the difference and award appropriate partial marks.

Maintain transparent scoring rubrics.

Do not inflate scores.

Distinguish:

- Understanding a concept.
- Implementing it correctly.
- Solving a new problem independently.
- Mastering an algorithmic pattern.

---

## 18. AI-powered personal DSA tutor

Build an integrated AI Tutor that behaves like a personalized DSA professor.

The AI tutor must have access to the authenticated student's relevant:

- Current lesson.
- Selected programming language.
- Previously completed topics.
- Submitted code.
- Test-case results.
- Assessment history.
- Common mistakes.
- Weak concepts.
- Pattern mastery.
- Current study objectives.

It should be capable of:

- Explaining a concept again.
- Explaining a selected line of code.
- Reviewing student-written code.
- Helping students discover logic.
- Generating relevant practice problems.
- Explaining failing test cases.
- Identifying misunderstood prerequisites.
- Recommending revision.
- Explaining time and space complexity.
- Conducting mock interviews.
- Giving simple English explanations.
- Supporting Telugu mixed with English when requested.

### Tutor behavior

Never reveal a complete independent practice solution immediately unless the student requests it.

Follow progressive hints:

Hint 1: A small clue.

Hint 2: A guiding question.

Hint 3: Relevant data structure or pattern.

Hint 4: Partial pseudocode or approach.

Full solution: Only when requested.

For guided teaching examples, explain the full solution.

Do not repeatedly ask questions the student has already answered.

Do not recommend algorithms outside the student's completed prerequisites without explicitly identifying the missing concepts.

Use a configurable AI provider through a secure backend service.

Support an OpenAI API configuration using an environment variable.

Never expose API keys in frontend code.

ChatGPT Plus subscriptions do not automatically provide API credits. Clearly document that external AI API usage may require separate billing.

Include a useful non-AI fallback for standard lessons, predefined explanations, deterministic quizzes and code execution.

The core learning application should remain usable even when the AI service is unavailable.

---

## 19. LeetCode prerequisite-based recommendation system

This requirement is mandatory.

Never immediately provide random LeetCode questions after introducing a topic.

Implement a prerequisite graph.

Every lesson must have:

- Unique concept ID.
- Required prerequisite concept IDs.
- Concepts taught.
- Pattern association.
- Difficulty.
- Completion status.

Every LeetCode problem must have:

- Actual problem number.
- Actual title.
- Difficulty.
- Verified direct URL.
- Required concept IDs.
- Intended solution approach.
- Required pattern.
- Recommended attempt order.

Before recommending a problem, check whether all required concepts for the intended approach have been completed.

For example:

- Two Sum using HashMap must be recommended only after arrays and hashing.
- Valid Parentheses must be recommended after strings and stacks.
- Binary Search must be recommended after arrays and binary search.
- Linked List Cycle must be recommended after linked lists and Fast and Slow Pointers.
- Maximum Subarray must be recommended after relevant subarray concepts and Kadane's Algorithm.

The correct learning sequence is:

Teach prerequisites.

Explain a representative solved problem.

Develop brute-force and optimized logic.

Explain code and dry run.

Conduct the three-question assessment.

Provide two or three eligible LeetCode problems.

Use official LeetCode links.

Reference:

https://leetcode.com/studyplan/top-interview-150/

https://leetcode.com/studyplan/leetcode-75/

Do not invent problem titles, numbers, difficulty levels or URLs.

Do not expose locked problems as current assignments.

Display why a problem is locked when a prerequisite is missing.

Allow learners to manually report Attempted or Accepted status.

If an authorized and supported integration becomes available, optionally verify submissions through it. Do not scrape private accounts or require unauthorized LeetCode credentials.

Clearly distinguish self-reported results from verified results.

---

## 20. Mixed-pattern practice

After students complete multiple patterns, provide mixed problems without revealing the intended pattern.

Do not show labels such as Sliding Window, Two Pointers or Hashing before the student attempts the question.

Evaluate:

- Problem understanding: 10 marks.
- Logic building: 25 marks.
- Pattern selection: 20 marks.
- Code correctness: 20 marks.
- Optimization: 15 marks.
- Complexity analysis: 10 marks.

Total: 100 marks.

When the student selects an unsuitable pattern:

- Explain why its conditions do not hold.
- Provide a small counterexample.
- Guide the student toward a suitable approach.
- Avoid immediately revealing the full optimized solution.

Include beginner, intermediate and advanced mixed-practice modes.

Only use previously covered concepts.

---

## 21. Personalized learning and mastery system

Maintain independent learner progress.

Use these statuses:

- Not Started.
- Learning.
- Practising.
- Covered.
- Needs Revision.
- Mastered.
- Deferred.

Reading a lesson must not automatically mean mastery.

Mastery should be based on demonstrated evidence:

- Correct conceptual understanding.
- Correct independent implementation.
- Successful test cases.
- Appropriate pattern selection.
- Correct complexity analysis.
- Ability to solve unfamiliar related problems.

Create configurable mastery rules.

Use assessment evidence to identify weak concepts.

Do not permanently block learners because of one low score. Allow them to continue while scheduling weak topics for revision.

Preserve the original score history.

When a question contains an untaught prerequisite, flag it as an assessment-design issue rather than falsely concluding the student failed a taught concept.

---

## 22. Revision notebook

Automatically maintain a concise notebook for completed topics and patterns.

Each entry should contain:

- Topic or pattern name.
- Simple explanation.
- Recognition conditions.
- When to use it.
- When not to use it.
- Core algorithm.
- Standard code template.
- Time complexity.
- Space complexity.
- Important edge cases.
- Completed practice problems.
- Personal mistakes.
- Revision dates.
- Mastery status.

Allow students to:

- Add personal notes.
- Edit notes.
- Bookmark topics.
- Search notes.
- Filter by pattern.
- Export notes as Markdown or PDF.
- Print revision notes.

Schedule revision recommendations after approximately 1, 3, 7 and 14 days.

Use recall-based practice before revealing the notes where appropriate.

---

## 23. Mistake notebook

Create a personalized mistake tracker.

Whenever the student makes a mistake, classify it appropriately:

- Syntax error.
- Wrong array index.
- Index versus value confusion.
- Incorrect loop boundary.
- Incorrect initialization.
- Wrong condition.
- Missing edge case.
- Wrong data structure.
- Wrong algorithmic pattern.
- Time complexity error.
- Space complexity error.
- Integer overflow.
- Unnecessary nested loops.
- Incomplete logic.
- Missing explanation.

For each mistake, store:

- Original question.
- Student's original answer.
- Error explanation.
- Smallest useful failing example.
- Corrected approach.
- Related concept.
- Date.
- Revision status.
- Recurrence count.

Generate targeted revision exercises based on repeated mistakes.

Do not simply repeat the exact same question unnecessarily.

---

## 24. Performance analytics

Build a useful analytics dashboard.

Show:

- Daily study activity.
- Assessment score history.
- Topic completion.
- Pattern mastery.
- Independent solving rate.
- Hint usage.
- Coding correctness.
- Logic-building performance.
- Complexity-analysis performance.
- Frequent mistakes.
- Revision effectiveness.
- LeetCode progress.

Use clean, minimal charts only when useful.

Do not create decorative charts without meaningful data.

Allow filtering by:

- Day.
- Topic.
- Pattern.
- Programming language.
- Date range.

Do not calculate misleading percentages from insufficient evidence. Display Not Enough Data when appropriate.

---

## 25. Initial assessment and personalized starting point

When a new learner starts, offer a short prerequisite assessment of up to five questions covering basic programming and DSA familiarity.

Allow the learner to skip the assessment and start from a selected day.

Provide optional previous-progress import using a structured JSON format.

Support selecting Day 3 Arrays or any other appropriate starting point without restarting the entire programme.

Do not falsely mark skipped topics as mastered.

The learner must be able to distinguish completed, familiar and deferred topics.

---

## 26. Database design

Design a normalized database using PostgreSQL and Prisma.

Include appropriate models for:

- Users.
- Learner profiles.
- Preferences.
- Curriculum phases.
- Study days.
- Lessons.
- Concepts.
- Concept prerequisites.
- Patterns.
- Lesson implementations.
- Visualization definitions.
- Practice questions.
- Test cases.
- Assessments.
- Assessment attempts.
- Assessment answers.
- Code submissions.
- Execution results.
- Topic progress.
- Pattern progress.
- Study sessions.
- LeetCode problems.
- LeetCode prerequisites.
- LeetCode progress.
- Revision entries.
- Mistake records.
- Personal notes.
- Bookmarks.
- Tutor conversations.

Use foreign keys, appropriate indexes, timestamps and unique constraints.

Protect learner data from access by other learners.

Include database migrations and seed scripts.

Create real course seed data for the full 45-day curriculum.

Do not populate invented personal achievements.

---

## 27. Backend functionality

Implement working APIs for:

- Authentication.
- Learner preferences.
- Curriculum retrieval.
- Lesson retrieval.
- Lesson progress.
- Daily study sessions.
- Assessment generation and retrieval.
- Answer submission.
- Code execution.
- Test-case evaluation.
- Scoring.
- AI tutor.
- Pattern recommendations.
- LeetCode eligibility.
- Progress tracking.
- Revision scheduling.
- Mistake tracking.
- Notebook management.
- Analytics.
- Progress import and export.

Use consistent API responses.

Add authentication guards, validation, error handling, loading states, retry mechanisms and meaningful empty states.

Use secure password hashing and appropriate authentication mechanisms.

Avoid exposing sensitive data or service credentials.

---

## 28. Content quality requirements

This is not simply a website-development project.

The actual educational content must be complete, accurate and useful.

For each lesson:

- Use simple English.
- Include a meaningful problem.
- Explain how to discover the logic.
- Use standard competitive programming conventions.
- Provide correct code.
- Explain important code lines.
- Include a small dry run.
- Explain complexity.
- Handle relevant edge cases.
- Provide exactly three meaningful assessment questions.
- Include prerequisite-aware LeetCode recommendations.

Avoid:

- Repetitive examples.
- Excessive definitions.
- Artificial restrictions that distract from the concept.
- Untaught patterns in assessments.
- Unnecessary animations.
- Incorrect code.
- Empty lesson placeholders.
- Coming Soon pages for required core features.
- Reusing identical questions across multiple topics.
- Pretending a visualization is synchronized when it is not.

Prioritize essential interview patterns.

Make the platform useful for B.Tech Computer Science students, interview preparation and competitive programming.

Include concise GATE CSE connections where relevant, especially complexity, recurrence relations, trees, graphs, sorting and algorithm design.

---

## 29. Accessibility and responsiveness

Support:

- Desktop computers.
- MacBooks.
- Tablets.
- Mobile phones.
- Keyboard navigation.
- Screen-reader-friendly labels.
- Color contrast.
- Reduced-motion settings.
- Resizable panels.
- Collapsible sidebar.
- Full-screen coding workspace.

Do not rely only on color to communicate algorithm states.

Include labels, indicators or icons.

Provide graceful fallback when WebGL or 3D rendering is unavailable.

Ensure the application remains usable on devices without powerful GPUs.

---

## 30. Testing and quality assurance

Before declaring the project complete:

- Install dependencies.
- Run database migrations.
- Seed the curriculum.
- Start frontend and backend.
- Test the authentication flow.
- Test navigation.
- Test lesson loading.
- Test progress persistence.
- Test language switching.
- Test algorithm animation correctness.
- Test Next Step and Previous Step.
- Test custom inputs.
- Test timeline scrubbing.
- Test assessment submission.
- Test scoring.
- Test code execution.
- Test compilation errors.
- Test failing and passing test cases.
- Test prerequisite enforcement.
- Test LeetCode recommendation filtering.
- Test AI tutor behavior.
- Test non-AI fallback.
- Test separate learner profiles.
- Test responsive layouts.
- Test revision tracking.
- Test export and import.
- Check browser console errors.
- Run TypeScript type checking.
- Run linting.
- Run unit and integration tests.
- Run the production build.

Include automated tests for algorithm execution traces and language-specific line mappings.

Verify that visual states correspond to real algorithm operations.

Use representative tests for arrays, binary search, sorting, linked lists, trees, graphs and dynamic programming.

Fix all critical errors found during testing.

Never report successful testing without actually running the relevant tests.

---

## 31. Project delivery requirements

Deliver a complete, maintainable project containing:

- Frontend source code.
- Backend source code.
- Database schema.
- Database migrations.
- Curriculum seed data.
- Visualization engine.
- Algorithm execution traces.
- Multi-language implementations.
- Assessments.
- Practice problems.
- Test cases.
- LeetCode prerequisite data.
- Authentication.
- Progress tracking.
- AI tutor integration.
- Environment variable example file.
- Docker configuration where needed.
- Automated tests.
- README documentation.

The README must include:

- Project overview.
- Architecture.
- Technology stack.
- Folder structure.
- Installation instructions.
- macOS setup.
- PostgreSQL configuration.
- Environment variables.
- Database migration commands.
- Seed commands.
- Frontend startup command.
- Backend startup command.
- Code runner configuration.
- AI provider configuration.
- Testing commands.
- Production build instructions.
- Deployment instructions.
- Troubleshooting.

Provide a simple command or documented workflow to start the local development environment.

Keep all credentials outside the source code.

If deployment tools and permissions are available, prepare and deploy the application. Otherwise, provide verified deployment instructions without claiming that deployment succeeded.

---

## 32. Final execution instructions

Do not respond with only suggestions, screenshots, architecture diagrams or partial code snippets.

Create the actual files and implement the application.

Work through the project in internal implementation phases:

1. Architecture and project initialization.
2. Professional UI and navigation.
3. Database and authentication.
4. Full 45-day curriculum.
5. Learning workspace.
6. Visualization engine.
7. Synchronized multi-language code.
8. Coding playground.
9. Assessments and evaluation.
10. Prerequisite-aware LeetCode system.
11. AI tutor.
12. Progress tracking and revision.
13. Testing and final quality improvements.

Continue through these phases without requiring approval for every routine development decision.

Do not ask unnecessary questions.

Make reasonable engineering decisions where requirements are already clear.

If an essential external service requires credentials or permission, implement the integration interface, provide a safe fallback and clearly identify the missing requirement.

If tool or context limitations prevent completing everything in one execution, preserve the actual implementation, maintain a task manifest and clearly identify the unfinished work. Do not substitute fake functionality or falsely claim completion.

The finished product must be a professional black-and-light-pink DSA education platform with:

- A complete 45-day roadmap.
- Daily study tracking.
- Meaningful 3D algorithm animations.
- Code synchronized with visual execution.
- Java, C, C++ and Python support.
- Personalized logic-building exercises.
- Exactly three questions after every topic.
- Real code execution and evaluation.
- Prerequisite-aware LeetCode recommendations.
- AI tutoring.
- Personal revision notes.
- Separate learner profiles.
- Detailed progress analytics.
- Responsive professional UI.
- Developed by Hemanth branding.

The student's most important outcome is independent problem-solving ability.

Start building DSA Mastery Lab now.