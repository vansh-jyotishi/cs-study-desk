// Course content lives here in the frontend. The backend only stores users and their test scores.
// To add a course, add an object to this list. "id" is what gets saved with the score, so don't rename it later.
// Question text may contain <code> tags. "answer" is the index of the right option (0 = A).
window.COURSES = [
  {
    id: "dsa",
    code: "DSA",
    color: "dsa",
    name: "Data Structures and Algorithms",
    tagline: "Arrays to graphs, and how to reason about speed.",
    description: "Learn how data is organised in memory and how to pick the right structure and algorithm for a problem. This is the core of coding interviews and of writing software that stays fast as it grows.",
    level: "Beginner to intermediate",
    hours: 60,
    topics: ["Big-O analysis", "Arrays and strings", "Linked lists", "Stacks and queues", "Hashing", "Trees and BSTs", "Heaps", "Graphs (BFS, DFS)", "Sorting and searching", "Recursion", "Dynamic programming", "Greedy algorithms"],
    resources: [
      { kind: "Course", title: "MIT 6.006 Introduction to Algorithms", url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/", note: "Full lecture videos, notes and problem sets from MIT." },
      { kind: "Book", title: "Algorithms, 4th Edition (Sedgewick and Wayne)", url: "https://algs4.cs.princeton.edu/home/", note: "Free book site with Java code for every structure and algorithm." },
      { kind: "Visual", title: "VisuAlgo", url: "https://visualgo.net/en", note: "Step-by-step animations of sorting, trees, graphs and more." },
      { kind: "Practice", title: "NeetCode roadmap", url: "https://neetcode.io/roadmap", note: "Practice problems ordered by topic, with video explanations." }
    ],
    questions: [
      { q: "What is the worst-case time to search for a value in a sorted array using binary search?", options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"], answer: 1, why: "Each comparison halves the remaining range, so at most about log₂ n steps are needed." },
      { q: "Which data structure removes items in last-in, first-out order?", options: ["Queue", "Heap", "Stack", "Hash table"], answer: 2, why: "A stack pushes and pops at the same end, so the newest item comes out first." },
      { q: "Which traversal of a binary search tree visits the keys in sorted order?", options: ["Preorder", "Inorder", "Postorder", "Level order"], answer: 1, why: "Inorder visits left subtree, node, right subtree. In a BST everything on the left is smaller and on the right is larger." },
      { q: "Breadth-first search on a graph is normally implemented with which structure?", options: ["Stack", "Queue", "Priority queue", "Set only"], answer: 1, why: "A queue processes vertices in the order they were discovered, which explores the graph level by level." },
      { q: "What is the average time to look up a key in a well-sized hash table?", options: ["O(1)", "O(log n)", "O(n)", "O(n²)"], answer: 0, why: "A good hash function spreads keys across buckets, so a lookup touches a constant number of entries on average." },
      { q: "Which of these sorting algorithms is O(n log n) in the worst case?", options: ["Quicksort", "Bubble sort", "Merge sort", "Insertion sort"], answer: 2, why: "Merge sort always splits in half and merges in linear time. Quicksort can degrade to O(n²) with bad pivots." },
      { q: "In a binary min-heap stored in an array, where is the smallest element?", options: ["At the last index", "At index 0", "In the middle", "It can be anywhere"], answer: 1, why: "The heap property makes every parent no larger than its children, so the root at index 0 is the minimum." },
      { q: "Dynamic programming is most useful when a problem has:", options: ["No repeated work", "Overlapping subproblems and optimal substructure", "Only one valid solution", "Input that is already sorted"], answer: 1, why: "DP stores answers to subproblems that recur, and builds the full answer from optimal answers to those parts." }
    ]
  },
  {
    id: "oop",
    code: "OOP",
    color: "oop",
    name: "Object-Oriented Programming",
    tagline: "Design programs as objects that work together.",
    description: "Understand classes and objects, the four pillars (encapsulation, abstraction, inheritance, polymorphism) and the design principles that keep large codebases easy to change.",
    level: "Beginner",
    hours: 30,
    topics: ["Classes and objects", "Constructors", "Encapsulation", "Abstraction", "Inheritance", "Polymorphism", "Interfaces vs abstract classes", "Composition over inheritance", "SOLID principles", "Common design patterns", "UML basics"],
    resources: [
      { kind: "Tutorial", title: "Oracle: Object-Oriented Programming Concepts", url: "https://docs.oracle.com/javase/tutorial/java/concepts/index.html", note: "Short official introduction to objects, classes, inheritance and interfaces." },
      { kind: "Guide", title: "Refactoring Guru: Design Patterns", url: "https://refactoring.guru/design-patterns", note: "Illustrated catalogue of the classic patterns with code examples." },
      { kind: "Article", title: "Baeldung: A Solid Guide to SOLID Principles", url: "https://www.baeldung.com/solid-principles", note: "Each of the five principles explained with before and after Java code." },
      { kind: "Course", title: "University of Helsinki Java MOOC, part 2", url: "https://java-programming.mooc.fi/", note: "Hands-on exercises on objects, inheritance and interfaces." }
    ],
    questions: [
      { q: "Hiding an object's fields and exposing them only through methods is called:", options: ["Polymorphism", "Encapsulation", "Inheritance", "Overloading"], answer: 1, why: "Encapsulation keeps state private so the class controls how it is read and changed." },
      { q: "Which statement about a class and an object is correct?", options: ["An object is a blueprint for classes", "A class is an instance of an object", "An object is an instance of a class", "They are the same thing"], answer: 2, why: "A class describes fields and behaviour. Objects are the concrete instances created from it." },
      { q: "Method <code>overriding</code> means:", options: ["Two methods in one class share a name but differ in parameters", "A subclass provides its own version of a method it inherited", "A method calls itself", "A method is marked private"], answer: 1, why: "Overriding replaces inherited behaviour in a subclass. Same name with different parameters is overloading." },
      { q: "A variable of type <code>Shape</code> holds a <code>Circle</code>, and calling <code>area()</code> runs Circle's version. This is:", options: ["Compile-time binding", "Encapsulation", "Runtime polymorphism", "Composition"], answer: 2, why: "The method is chosen at runtime from the object's real type, not the variable's declared type." },
      { q: "The 'S' in SOLID says a class should:", options: ["Be as small as possible", "Have only one reason to change", "Only have static methods", "Be a singleton"], answer: 1, why: "The Single Responsibility Principle: one class, one job, so one kind of change affects it." },
      { q: "'A Car has an Engine' is best modelled with:", options: ["Inheritance", "Composition", "Overloading", "An abstract method"], answer: 1, why: "Has-a relationships are composition: the Car holds an Engine as a field. Inheritance is for is-a." },
      { q: "Which is true of an abstract class?", options: ["It cannot have any implemented methods", "It cannot be instantiated directly", "It cannot have fields", "It cannot be extended"], answer: 1, why: "You can't create an abstract class with new. It exists to be extended, and may mix abstract and concrete methods." },
      { q: "The Open/Closed Principle says software entities should be:", options: ["Open for modification, closed for extension", "Open for extension, closed for modification", "Open source", "Closed to all change"], answer: 1, why: "You should be able to add behaviour by adding new code, without editing code that already works." }
    ]
  },
  {
    id: "java",
    code: "JAVA",
    color: "java",
    name: "Java",
    tagline: "The language itself, from syntax to streams.",
    description: "Learn core Java: the type system, control flow, classes, the collections framework, exceptions, generics, lambdas and how the JVM runs your code.",
    level: "Beginner",
    hours: 50,
    topics: ["JDK, JRE and JVM", "Primitive and reference types", "Control flow", "Strings", "Arrays", "Classes and interfaces", "Collections framework", "Generics", "Exceptions", "Lambdas and streams", "File I/O", "Threads basics"],
    resources: [
      { kind: "Tutorial", title: "dev.java: Learn Java", url: "https://dev.java/learn/", note: "Oracle's current official tutorials, kept up to date with new Java versions." },
      { kind: "Course", title: "University of Helsinki Java Programming MOOC", url: "https://java-programming.mooc.fi/", note: "Free university course with hundreds of auto-checked exercises." },
      { kind: "Reference", title: "The Java Tutorials", url: "https://docs.oracle.com/javase/tutorial/", note: "The classic Oracle trails on collections, I/O, concurrency and more." },
      { kind: "Article", title: "Baeldung: Java Collections", url: "https://www.baeldung.com/java-collections", note: "Practical guides to List, Set, Map and when to use each." }
    ],
    questions: [
      { q: "Which component actually executes Java bytecode?", options: ["JDK", "javac", "JVM", "JAR"], answer: 2, why: "javac compiles source to bytecode, and the Java Virtual Machine runs that bytecode." },
      { q: "What does <code>\"a\" == new String(\"a\")</code> evaluate to?", options: ["true", "false", "A compile error", "A NullPointerException"], answer: 1, why: "== compares references. new String creates a separate object, so use .equals() to compare text." },
      { q: "Which collection does not allow duplicate elements?", options: ["ArrayList", "LinkedList", "HashSet", "ArrayDeque"], answer: 2, why: "Sets hold each element at most once. Lists and deques keep duplicates." },
      { q: "A <code>final</code> variable:", options: ["Can't be read", "Can be assigned only once", "Is always static", "Must be public"], answer: 1, why: "final stops reassignment. For an object reference, the object itself can still change." },
      { q: "Which of these is a checked exception?", options: ["NullPointerException", "ArrayIndexOutOfBoundsException", "IOException", "ArithmeticException"], answer: 2, why: "Checked exceptions must be caught or declared. The other three extend RuntimeException." },
      { q: "What is the default value of an <code>int</code> field in a class?", options: ["null", "0", "undefined", "It must be initialised"], answer: 1, why: "Numeric fields default to 0. Only local variables must be assigned before use." },
      { q: "What does <code>list.stream().filter(x -&gt; x &gt; 2).count()</code> return for the list [1, 2, 3, 4]?", options: ["1", "2", "3", "4"], answer: 1, why: "Only 3 and 4 pass the filter, so the count is 2." },
      { q: "Which keyword makes a class inherit from another class?", options: ["implements", "inherits", "extends", "super"], answer: 2, why: "extends is for class inheritance. implements is for interfaces." }
    ]
  },
  {
    id: "java-backend",
    code: "JBE",
    color: "jbe",
    name: "Java Backend",
    tagline: "Build real APIs with Spring Boot and a database.",
    description: "Put Java to work on the server: HTTP and REST, Spring Boot, dependency injection, JPA and Hibernate with MySQL, validation, authentication, testing and packaging with Maven and Docker.",
    level: "Intermediate",
    hours: 70,
    topics: ["HTTP and REST", "Maven", "Spring Boot basics", "Dependency injection", "Controllers and DTOs", "JPA and Hibernate", "MySQL and SQL", "Validation", "Authentication", "Error handling", "Testing with JUnit", "Docker"],
    resources: [
      { kind: "Guide", title: "Spring Guides", url: "https://spring.io/guides", note: "Official 15-minute guides: build a REST service, access data with JPA and more." },
      { kind: "Reference", title: "Spring Boot documentation", url: "https://docs.spring.io/spring-boot/index.html", note: "The reference for configuration, starters and auto-configuration." },
      { kind: "Series", title: "Baeldung: REST with Spring", url: "https://www.baeldung.com/rest-with-spring-series", note: "Step-by-step series on designing and securing a REST API." },
      { kind: "Tutorial", title: "MySQL 8.0 Tutorial", url: "https://dev.mysql.com/doc/refman/8.0/en/tutorial.html", note: "Create tables, load data and write queries from the official manual." }
    ],
    questions: [
      { q: "Which HTTP method is conventionally used to create a new resource?", options: ["GET", "POST", "DELETE", "HEAD"], answer: 1, why: "POST submits data to create something. GET only reads." },
      { q: "A REST API returns status <code>404</code>. What does it mean?", options: ["Server crashed", "Not authorised", "Resource not found", "Created successfully"], answer: 2, why: "404 Not Found. 401 is unauthorised, 500 is a server error and 201 is created." },
      { q: "In Spring, what does <code>@RestController</code> do?", options: ["Marks a database table", "Marks a class whose methods return response bodies for web requests", "Starts the application", "Configures Maven"], answer: 1, why: "It combines @Controller and @ResponseBody, so return values are written as JSON." },
      { q: "Dependency injection means:", options: ["A class creates all the objects it needs with new", "The framework supplies a class's dependencies from outside", "Downloading JARs from the internet", "Copying code between classes"], answer: 1, why: "Spring builds the beans and passes them in, usually through the constructor, which keeps classes loosely coupled." },
      { q: "Which annotation maps a Java class to a database table in JPA?", options: ["@Table only", "@Entity", "@Service", "@Bean"], answer: 1, why: "@Entity marks the class as persistent. @Table is optional and just customises the table name." },
      { q: "Why should passwords be stored as salted hashes such as BCrypt?", options: ["It makes login faster", "So the original password can be emailed back", "So a leaked database doesn't reveal the passwords", "MySQL requires it"], answer: 2, why: "A hash can't be reversed, and salting stops attackers using precomputed tables." },
      { q: "Which file lists a Maven project's dependencies?", options: ["build.gradle", "package.json", "pom.xml", "application.properties"], answer: 2, why: "Maven reads pom.xml. application.properties holds Spring configuration." },
      { q: "Which SQL statement reads rows from a table?", options: ["INSERT", "SELECT", "UPDATE", "ALTER"], answer: 1, why: "SELECT queries data. INSERT adds rows, UPDATE changes them and ALTER changes the table itself." }
    ]
  }
];
