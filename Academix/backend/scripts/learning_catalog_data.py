"""
Module 2 learning catalog: subjects, topics, resources and practice questions.

This is the content library used for content-based filtering (weak topic ->
resources / practice questions). Subject codes match the faculty subject
options in the frontend (``facultySubjects.js``).

Topic entries: ``name``, ``difficulty``, ``focus`` (sub-topics to study),
``resources`` as (type, title) and ``questions`` as (text, difficulty).
Topics are listed in learning order, which drives the learning path.
"""

CATALOG = [
    {
        "code": "programming",
        "name": "Programming",
        "department": "eng-cse",
        "topics": [
            {
                "name": "Variables and Control Flow",
                "difficulty": "easy",
                "focus": "data types, conditionals, loops",
                "resources": [
                    ("video", "Control flow in programming: conditionals and loops explained"),
                    ("notes", "Loops and conditionals cheat sheet"),
                ],
                "questions": [
                    ("Write a program that prints all prime numbers below 100.", "easy"),
                    ("Trace the output of a nested loop that prints a right-angled triangle of stars.", "easy"),
                    ("Explain the difference between while and do-while loops with an example.", "medium"),
                ],
            },
            {
                "name": "Arrays and Strings",
                "difficulty": "easy",
                "focus": "indexing, traversal, string manipulation",
                "resources": [
                    ("video", "Arrays and strings in programming explained"),
                    ("notes", "String manipulation practice notes"),
                ],
                "questions": [
                    ("Reverse an array in place without using extra space.", "easy"),
                    ("Check whether a string is a palindrome, ignoring case and spaces.", "medium"),
                    ("Find the second largest element in an unsorted array.", "medium"),
                ],
            },
            {
                "name": "Functions and Recursion",
                "difficulty": "medium",
                "focus": "call stack, base case, recursive thinking",
                "resources": [
                    ("video", "Recursion explained step by step"),
                    ("pdf", "Recursion and the call stack lecture notes"),
                ],
                "questions": [
                    ("Write a recursive function to compute factorial and explain the call stack.", "easy"),
                    ("Implement Fibonacci recursively and identify its time complexity.", "medium"),
                    ("Convert a recursive sum-of-digits solution into an iterative one.", "medium"),
                ],
            },
            {
                "name": "Object-Oriented Programming",
                "difficulty": "medium",
                "focus": "classes, inheritance, polymorphism, encapsulation",
                "resources": [
                    ("video", "Object-oriented programming concepts explained"),
                    ("notes", "OOP principles quick revision notes"),
                ],
                "questions": [
                    ("Differentiate between abstraction and encapsulation with examples.", "easy"),
                    ("Design a class hierarchy for Vehicle, Car and Bike using inheritance.", "medium"),
                    ("Explain method overriding versus overloading with code.", "medium"),
                ],
            },
        ],
    },
    {
        "code": "dbms",
        "name": "DBMS",
        "department": "eng-cse",
        "topics": [
            {
                "name": "ER Modeling",
                "difficulty": "easy",
                "focus": "entities, relationships, cardinality, keys",
                "resources": [
                    ("video", "ER diagrams explained with examples"),
                    ("notes", "ER to relational mapping notes"),
                ],
                "questions": [
                    ("Draw an ER diagram for a library system with books, members and loans.", "easy"),
                    ("Differentiate between weak and strong entity sets.", "easy"),
                    ("Convert a many-to-many relationship into relational tables.", "medium"),
                ],
            },
            {
                "name": "SQL Queries",
                "difficulty": "medium",
                "focus": "SELECT, joins, grouping, subqueries",
                "resources": [
                    ("video", "SQL joins and subqueries tutorial"),
                    ("notes", "SQL query practice sheet"),
                ],
                "questions": [
                    ("Write a query to find the second highest salary from an Employee table.", "medium"),
                    ("Explain INNER, LEFT and RIGHT joins with an example each.", "easy"),
                    ("Write a GROUP BY / HAVING query listing departments with more than 5 employees.", "medium"),
                ],
            },
            {
                "name": "Normalization",
                "difficulty": "hard",
                "focus": "1NF, 2NF, 3NF, BCNF",
                "resources": [
                    ("video", "Database normalization explained: 1NF to BCNF"),
                    ("pdf", "Normalization and functional dependencies notes"),
                ],
                "questions": [
                    ("Define 1NF, 2NF and 3NF and give one example of each.", "easy"),
                    ("Given R(A, B, C, D) with A->B and B->C, find the candidate key and the highest normal form.", "medium"),
                    ("Decompose a relation that violates BCNF into a lossless-join decomposition.", "hard"),
                ],
            },
            {
                "name": "Transactions and Concurrency",
                "difficulty": "hard",
                "focus": "ACID, isolation levels, locking, deadlocks",
                "resources": [
                    ("video", "ACID properties and isolation levels explained"),
                    ("notes", "Concurrency control and locking notes"),
                ],
                "questions": [
                    ("Explain the ACID properties with a bank-transfer example.", "easy"),
                    ("What problems do dirty reads and lost updates cause, and how do isolation levels prevent them?", "medium"),
                    ("Describe how two-phase locking prevents inconsistent schedules.", "hard"),
                ],
            },
        ],
    },
    {
        "code": "mathematics",
        "name": "Mathematics",
        "department": None,
        "topics": [
            {
                "name": "Linear Algebra",
                "difficulty": "medium",
                "focus": "matrices, determinants, eigenvalues",
                "resources": [
                    ("video", "Linear algebra essentials: matrices and eigenvalues"),
                    ("notes", "Determinants and eigenvalues revision notes"),
                ],
                "questions": [
                    ("Compute the determinant and inverse of a 3x3 matrix.", "medium"),
                    ("Find the eigenvalues and eigenvectors of [[2, 1], [1, 2]].", "medium"),
                    ("State and apply the rank-nullity theorem.", "hard"),
                ],
            },
            {
                "name": "Probability and Statistics",
                "difficulty": "medium",
                "focus": "conditional probability, Bayes theorem, distributions",
                "resources": [
                    ("video", "Conditional probability and Bayes theorem explained"),
                    ("notes", "Probability distributions formula sheet"),
                ],
                "questions": [
                    ("Two cards are drawn without replacement; find the probability both are aces.", "easy"),
                    ("Apply Bayes' theorem to a medical test with a given false-positive rate.", "medium"),
                    ("Compute the mean, variance and standard deviation of a given data set.", "easy"),
                ],
            },
            {
                "name": "Discrete Mathematics",
                "difficulty": "hard",
                "focus": "sets, relations, graphs, induction",
                "resources": [
                    ("video", "Discrete mathematics: sets, relations and induction"),
                    ("pdf", "Graph theory and induction practice notes"),
                ],
                "questions": [
                    ("Prove by induction that 1 + 2 + ... + n = n(n + 1) / 2.", "medium"),
                    ("Determine whether a given relation is reflexive, symmetric and transitive.", "medium"),
                    ("Count the number of spanning trees of the complete graph K4.", "hard"),
                ],
            },
            {
                "name": "Calculus",
                "difficulty": "easy",
                "focus": "limits, derivatives, integration",
                "resources": [
                    ("video", "Calculus review: limits, derivatives and integrals"),
                    ("notes", "Integration techniques cheat sheet"),
                ],
                "questions": [
                    ("Differentiate f(x) = x^3 ln(x).", "easy"),
                    ("Evaluate the integral of x * e^x dx using integration by parts.", "medium"),
                    ("Find the maximum and minimum of f(x) = x^3 - 3x + 2.", "medium"),
                ],
            },
        ],
    },
    {
        "code": "operating-systems",
        "name": "Operating Systems",
        "department": "eng-cse",
        "topics": [
            {
                "name": "Process Management",
                "difficulty": "easy",
                "focus": "process states, PCB, context switching, threads",
                "resources": [
                    ("video", "Process management in operating systems explained"),
                    ("notes", "Process states and PCB notes"),
                ],
                "questions": [
                    ("List the process states and describe the transitions between them.", "easy"),
                    ("What does a Process Control Block contain and why is it needed for a context switch?", "medium"),
                    ("Differentiate between a process and a thread.", "easy"),
                ],
            },
            {
                "name": "Process Scheduling",
                "difficulty": "medium",
                "focus": "FCFS, SJF, Round Robin, priority scheduling",
                "resources": [
                    ("video", "CPU scheduling algorithms explained with examples"),
                    ("notes", "Scheduling numericals practice sheet"),
                ],
                "questions": [
                    ("Compute the average waiting time for FCFS and SJF on the given burst times.", "medium"),
                    ("Simulate Round Robin with time quantum 4 and draw the Gantt chart.", "medium"),
                    ("Explain starvation in priority scheduling and how aging solves it.", "medium"),
                ],
            },
            {
                "name": "Memory Management",
                "difficulty": "hard",
                "focus": "paging, segmentation, virtual memory, page replacement",
                "resources": [
                    ("video", "Paging and virtual memory explained"),
                    ("pdf", "Page replacement algorithms notes"),
                ],
                "questions": [
                    ("Translate a logical address to a physical address using a given page table.", "medium"),
                    ("Apply FIFO, LRU and Optimal page replacement to a reference string and count the faults.", "hard"),
                    ("Explain thrashing and one way to prevent it.", "medium"),
                ],
            },
            {
                "name": "Deadlocks and Synchronization",
                "difficulty": "hard",
                "focus": "semaphores, mutex, deadlock conditions, Banker's algorithm",
                "resources": [
                    ("video", "Deadlocks and the Banker's algorithm explained"),
                    ("notes", "Semaphores and synchronization problems notes"),
                ],
                "questions": [
                    ("State the four necessary conditions for deadlock.", "easy"),
                    ("Use the Banker's algorithm to decide whether a given state is safe.", "hard"),
                    ("Solve the producer-consumer problem using semaphores.", "medium"),
                ],
            },
        ],
    },
    {
        "code": "computer-networks",
        "name": "Computer Networks",
        "department": "eng-cse",
        "topics": [
            {
                "name": "OSI and TCP/IP Models",
                "difficulty": "easy",
                "focus": "layers, encapsulation, protocols",
                "resources": [
                    ("video", "OSI and TCP/IP models explained"),
                    ("notes", "Network layers quick reference"),
                ],
                "questions": [
                    ("List the seven OSI layers and one protocol for each.", "easy"),
                    ("Explain encapsulation as data moves down the TCP/IP stack.", "medium"),
                    ("Compare the OSI and TCP/IP models.", "easy"),
                ],
            },
            {
                "name": "IP Addressing and Subnetting",
                "difficulty": "medium",
                "focus": "IPv4 classes, CIDR, subnet masks",
                "resources": [
                    ("video", "IP addressing and subnetting made simple"),
                    ("notes", "Subnetting practice problems"),
                ],
                "questions": [
                    ("Divide 192.168.10.0/24 into 4 equal subnets and list their ranges.", "medium"),
                    ("Convert a given subnet mask to CIDR notation and back.", "easy"),
                    ("Explain the difference between public and private IP addresses.", "easy"),
                ],
            },
            {
                "name": "TCP and UDP",
                "difficulty": "medium",
                "focus": "three-way handshake, flow control, TCP versus UDP",
                "resources": [
                    ("video", "TCP vs UDP and the three-way handshake explained"),
                    ("notes", "Transport layer revision notes"),
                ],
                "questions": [
                    ("Describe the TCP three-way handshake with a diagram.", "easy"),
                    ("Compare TCP and UDP and give one use case for each.", "easy"),
                    ("Explain how sliding-window flow control works.", "medium"),
                ],
            },
            {
                "name": "Routing and Congestion Control",
                "difficulty": "hard",
                "focus": "distance vector, link state, congestion avoidance",
                "resources": [
                    ("video", "Routing algorithms and congestion control explained"),
                    ("pdf", "Link state and distance vector notes"),
                ],
                "questions": [
                    ("Run the distance vector algorithm on a small network for two iterations.", "hard"),
                    ("Compare distance vector and link state routing.", "medium"),
                    ("Explain TCP slow start and congestion avoidance.", "medium"),
                ],
            },
        ],
    },
    {
        "code": "algorithms",
        "name": "Algorithms",
        "department": "eng-cse",
        "topics": [
            {
                "name": "Sorting Algorithms",
                "difficulty": "easy",
                "focus": "bubble, merge and quick sort, complexity",
                "resources": [
                    ("video", "Sorting algorithms explained with complexity analysis"),
                    ("notes", "Sorting algorithms comparison table"),
                ],
                "questions": [
                    ("Sort a given array with merge sort and show each merge step.", "medium"),
                    ("Compare the best, average and worst case of quick sort.", "medium"),
                    ("Why is bubble sort rarely used on large inputs?", "easy"),
                ],
            },
            {
                "name": "Searching and Hashing",
                "difficulty": "easy",
                "focus": "binary search, hash tables, collision handling",
                "resources": [
                    ("video", "Binary search and hash tables explained"),
                    ("notes", "Hashing and collision resolution notes"),
                ],
                "questions": [
                    ("Implement binary search and state its time complexity.", "easy"),
                    ("Explain chaining and open addressing for collision handling.", "medium"),
                    ("Insert a given key sequence into a hash table of size 7 using linear probing.", "medium"),
                ],
            },
            {
                "name": "Graph Algorithms",
                "difficulty": "hard",
                "focus": "BFS, DFS, shortest paths, minimum spanning trees",
                "resources": [
                    ("video", "Graph algorithms: BFS, DFS and Dijkstra explained"),
                    ("pdf", "Shortest path and spanning tree notes"),
                ],
                "questions": [
                    ("Perform BFS and DFS on a given graph starting from node A.", "easy"),
                    ("Apply Dijkstra's algorithm to find shortest paths from a source.", "hard"),
                    ("Find a minimum spanning tree using Kruskal's algorithm.", "medium"),
                ],
            },
            {
                "name": "Dynamic Programming",
                "difficulty": "hard",
                "focus": "overlapping subproblems, memoization, tabulation",
                "resources": [
                    ("video", "Dynamic programming explained: memoization and tabulation"),
                    ("notes", "Classic DP problems revision sheet"),
                ],
                "questions": [
                    ("Solve a small 0/1 knapsack instance using a DP table.", "hard"),
                    ("Compute the longest common subsequence of two short strings.", "medium"),
                    ("Explain memoization versus tabulation using Fibonacci.", "easy"),
                ],
            },
        ],
    },
]

# Demo student topic scores: (subject_code, topic) -> quiz, assignment, exam,
# attempts, previous average. Used only to populate the demo student account.
DEMO_TOPIC_SCORES = {
    ("programming", "Variables and Control Flow"): (55, 53, 54, 6, 50.0),
    ("programming", "Arrays and Strings"): (66, 64, 68, 3, 62.0),
    ("programming", "Functions and Recursion"): (30, 28, 33, 2, 27.0),
    ("programming", "Object-Oriented Programming"): (68, 70, 66, 4, 64.0),
    ("dbms", "ER Modeling"): (45, 40, 41, 3, 44.0),
    ("dbms", "SQL Queries"): (75, 80, 72, 7, 72.0),
    ("dbms", "Normalization"): (35, 40, 38, 2, 36.0),
    ("dbms", "Transactions and Concurrency"): (60, 58, 64, 3, 59.0),
    ("mathematics", "Linear Algebra"): (72, 70, 75, 4, 70.0),
    ("mathematics", "Probability and Statistics"): (66, 64, 70, 3, 65.0),
    ("mathematics", "Discrete Mathematics"): (60, 58, 62, 3, 55.0),
    ("mathematics", "Calculus"): (80, 78, 82, 5, 79.0),
}
