// Question bank organized by job domain
// Each question: { question, options: string[], correctIndex: number }

export interface Question {
  question: string;
  options: string[];
  correctIndex: number;
}

export interface GeneratedAssessment {
  jobId: string;
  jobTitle: string;
  domain: string;
  questions: Question[];
  timeLimitSeconds: number;
}

// Domain-to-keyword mapping for auto-detection from job titles/descriptions
const DOMAIN_KEYWORDS: Record<string, string[]> = {
  'software-engineering': ['software engineer', 'developer', 'full stack', 'fullstack', 'backend', 'frontend', 'sde', 'programming'],
  'data-science': ['data scientist', 'data analyst', 'machine learning', 'ml engineer', 'ai engineer', 'deep learning', 'analytics', 'nlp'],
  'systems': ['systems engineer', 'devops', 'infrastructure', 'cloud engineer', 'site reliability', 'sre', 'platform engineer'],
  'database': ['database', 'dba', 'data engineer', 'etl', 'sql developer', 'bi developer'],
  'mobile': ['mobile', 'android', 'ios', 'flutter', 'react native', 'app developer'],
  'networking': ['network', 'security', 'cybersecurity', 'information security', 'network engineer'],
  'testing': ['testing', 'qa', 'quality', 'test engineer', 'automation', 'selenium'],
  'web-development': ['web developer', 'web development', 'front-end', 'front end', 'ui developer', 'react developer'],
};

const QUESTION_BANK: Record<string, Question[]> = {
  'software-engineering': [
    { question: 'Which design pattern ensures a class has only one instance and provides a global point of access to it?', options: ['Factory Method', 'Observer', 'Singleton', 'Strategy'], correctIndex: 2 },
    { question: 'What is the time complexity of searching in a balanced Binary Search Tree (BST)?', options: ['O(1)', 'O(n)', 'O(log n)', 'O(n log n)'], correctIndex: 2 },
    { question: 'Which of the following is NOT a principle of SOLID design?', options: ['Single Responsibility', 'Open/Closed', 'Liskov Substitution', 'DRY (Don\'t Repeat Yourself)'], correctIndex: 3 },
    { question: 'In REST APIs, which HTTP method is idempotent and used to update an existing resource?', options: ['POST', 'PUT', 'PATCH', 'Both PUT and PATCH are idempotent'], correctIndex: 3 },
    { question: 'What does ACID stand for in database transactions?', options: ['Atomicity, Consistency, Isolation, Durability', 'Atomicity, Concurrency, Integrity, Dependency', 'Asynchronous, Consistent, Isolated, Durable', 'Atomic, Concurrency, Isolated, Distributed'], correctIndex: 0 },
    { question: 'Which data structure uses LIFO (Last In, First Out) ordering?', options: ['Queue', 'Stack', 'Linked List', 'Array'], correctIndex: 1 },
    { question: 'What is the primary purpose of Dependency Injection?', options: ['Memory management', 'Loose coupling between components', 'Database optimization', 'UI rendering'], correctIndex: 1 },
    { question: 'In a microservices architecture, which pattern handles communication between services?', options: ['Singleton', 'API Gateway', 'Observer', 'Decorator'], correctIndex: 1 },
    { question: 'What is a closure in JavaScript?', options: ['A way to close browser windows', 'A function with access to its outer scope', 'A method to end a loop', 'A type of error handling'], correctIndex: 1 },
    { question: 'Which sorting algorithm has the best average-case time complexity?', options: ['Bubble Sort — O(n²)', 'Merge Sort — O(n log n)', 'Selection Sort — O(n²)', 'Insertion Sort — O(n²)'], correctIndex: 1 },
    { question: 'What is the difference between process and thread?', options: ['They are the same', 'Threads share memory, processes do not', 'Processes are faster', 'Threads cannot run concurrently'], correctIndex: 1 },
    { question: 'Which protocol is used for real-time bidirectional communication in web applications?', options: ['HTTP/2', 'WebSocket', 'gRPC only', 'FTP'], correctIndex: 1 },
  ],

  'data-science': [
    { question: 'Which metric is best for evaluating classification models on imbalanced datasets?', options: ['Accuracy', 'F1-Score', 'Mean Squared Error', 'R-Squared'], correctIndex: 1 },
    { question: 'What technique prevents overfitting in neural networks?', options: ['Increasing model size', 'Dropout regularization', 'Removing training data', 'Increasing learning rate indefinitely'], correctIndex: 1 },
    { question: 'In pandas, which method is used to handle missing values by filling them?', options: ['dropna()', 'fillna()', 'isnull()', 'notnull()'], correctIndex: 1 },
    { question: 'What is the curse of dimensionality?', options: ['Too few features cause poor performance', 'As dimensions increase, data becomes sparse and distances lose meaning', 'High-dimensional data is always better', 'Dimensionality reduction always improves accuracy'], correctIndex: 1 },
    { question: 'Which algorithm is used for dimensionality reduction?', options: ['Random Forest', 'PCA (Principal Component Analysis)', 'K-Means Clustering', 'Linear Regression'], correctIndex: 1 },
    { question: 'What is the bias-variance tradeoff?', options: ['High bias + high variance = good model', 'Decreasing bias typically increases variance and vice versa', 'Bias and variance are independent', 'Only bias matters for model performance'], correctIndex: 1 },
    { question: 'Which type of learning uses labeled training data?', options: ['Unsupervised Learning', 'Supervised Learning', 'Reinforcement Learning', 'Self-supervised Learning'], correctIndex: 1 },
    { question: 'What does TF-IDF stand for in NLP?', options: ['Term Frequency - Inverse Document Frequency', 'Text Frequency - Internal Data Format', 'Token Frequency - Indexed Document File', 'Term Filter - Inverse Data Flow'], correctIndex: 0 },
    { question: 'Which library is primarily used for numerical computing in Python?', options: ['Pandas', 'NumPy', 'Matplotlib', 'Seaborn'], correctIndex: 1 },
    { question: 'What is cross-validation used for?', options: ['Data cleaning', 'Assessing model generalization to unseen data', 'Feature engineering', 'Hyperparameter tuning only'], correctIndex: 1 },
    { question: 'In a confusion matrix, what does a False Positive represent?', options: ['Correctly predicted negative', 'Incorrectly predicted positive (Type I error)', 'Incorrectly predicted negative (Type II error)', 'Correctly predicted positive'], correctIndex: 1 },
    { question: 'Which optimizer adapts learning rates for each parameter individually?', options: ['SGD', 'Adam', 'Batch Gradient Descent', 'All optimizers do this'], correctIndex: 1 },
  ],

  'systems': [
    { question: 'What is the main benefit of containerization with Docker?', options: ['Faster internet speed', 'Consistent environments across development and production', 'Better UI design', 'Automatic code compilation'], correctIndex: 1 },
    { question: 'In Kubernetes, what is a Pod?', options: ['A container image', 'The smallest deployable unit containing one or more containers', 'A type of virtual machine', 'A networking protocol'], correctIndex: 1 },
    { question: 'What does CI/CD stand for?', options: ['Code Integration/Code Deployment', 'Continuous Integration/Continuous Delivery', 'Centralized Intelligence/Centralized Data', 'Cloud Infrastructure/Cloud Deployment'], correctIndex: 1 },
    { question: 'Which Linux command shows real-time system resource usage?', options: ['ls', 'top', 'grep', 'cat'], correctIndex: 1 },
    { question: 'What is the purpose of a load balancer?', options: ['To store data', 'To distribute incoming traffic across multiple servers', 'To compile code faster', 'To encrypt database queries'], correctIndex: 1 },
    { question: 'In AWS, which service is used for serverless computing?', options: ['EC2', 'Lambda', 'S3', 'RDS'], correctIndex: 1 },
    { question: 'What is Infrastructure as Code (IaC)?', options: ['Writing code in infrastructure', 'Managing infrastructure through machine-readable configuration files', 'Coding inside data centers', 'A programming language for hardware'], correctIndex: 1 },
    { question: 'Which tool is commonly used for configuration management?', options: ['Docker', 'Ansible', 'React', 'PostgreSQL'], correctIndex: 1 },
    { question: 'What is a reverse proxy?', options: ['A proxy that forwards requests to backend servers', 'A proxy that blocks all traffic', 'A type of firewall', 'A database replication method'], correctIndex: 0 },
    { question: 'What does the "12-Factor App" methodology advocate?', options: ['Using 12 programming languages', 'Best practices for building cloud-native applications', '12 database tables maximum', '12 microservices per application'], correctIndex: 1 },
  ],

  'database': [
    { question: 'What is a foreign key constraint used for?', options: ['Encrypting data', 'Enforcing referential integrity between tables', 'Speeding up queries', 'Creating indexes'], correctIndex: 1 },
    { question: 'Which JOIN returns all rows from both tables, matching where possible?', options: ['INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'FULL OUTER JOIN'], correctIndex: 3 },
    { question: 'What is database normalization primarily used for?', options: ['Making queries faster', 'Reducing data redundancy and dependency', 'Encrypting sensitive data', 'Creating backups'], correctIndex: 1 },
    { question: 'Which SQL clause is used to filter aggregated results?', options: ['WHERE', 'HAVING', 'ORDER BY', 'GROUP BY'], correctIndex: 1 },
    { question: 'What is an index in a database?', options: ['A numbering system for rows', 'A data structure that improves query speed', 'A primary key', 'A foreign key reference'], correctIndex: 1 },
    { question: 'What is the difference between VARCHAR and CHAR?', options: ['No difference', 'VARCHAR is variable-length, CHAR is fixed-length', 'CHAR is variable-length, VARCHAR is fixed-length', 'CHAR can store more data'], correctIndex: 1 },
    { question: 'Which isolation level prevents dirty reads and non-repeatable reads?', options: ['Read Uncommitted', 'Read Committed', 'Repeatable Read', 'Serializable'], correctIndex: 2 },
    { question: 'What is a stored procedure?', options: ['A way to store files in a database', 'A pre-compiled SQL routine stored in the database', 'A backup of the database', 'A type of trigger'], correctIndex: 1 },
  ],

  'web-development': [
    { question: 'What is the Virtual DOM in React?', options: ['An actual DOM element', 'A lightweight JavaScript representation of the real DOM', 'A CSS framework', 'A Node.js module'], correctIndex: 1 },
    { question: 'Which HTTP status code indicates "Not Found"?', options: ['200', '301', '403', '404'], correctIndex: 3 },
    { question: 'What does CSS "flexbox" provide?', options: ['Database connectivity', 'A layout model for arranging items in one dimension', '3D graphics rendering', 'Audio processing'], correctIndex: 1 },
    { question: 'What is the purpose of the "useEffect" hook in React?', options: ['To manage state', 'To perform side effects in function components', 'To create context providers', 'To handle routing'], correctIndex: 1 },
    { question: 'What does CORS stand for?', options: ['Cross-Origin Resource Sharing', 'Client-Origin Request Service', 'Cross-Object Response System', 'Central Origin Routing Service'], correctIndex: 0 },
    { question: 'Which method prevents default event behavior in JavaScript?', options: ['event.stop()', 'event.preventDefault()', 'event.cancel()', 'event.block()'], correctIndex: 1 },
    { question: 'What is the difference between "==" and "===" in JavaScript?', options: ['No difference', '== checks value only, === checks value and type', '=== is deprecated', '== is for strings, === is for numbers'], correctIndex: 1 },
    { question: 'What does "responsive design" mean?', options: ['Fast loading pages', 'Adapting layout to different screen sizes', 'Server-side rendering', 'Real-time updates'], correctIndex: 1 },
  ],

  'mobile': [
    { question: 'Which layout system is fundamental to Flutter UI development?', options: ['HTML/CSS', 'Widgets and the Element tree', 'SwiftUI', 'XML layouts'], correctIndex: 1 },
    { question: 'What is the AndroidManifest.xml file used for?', options: ['Styling the app', 'Declaring app components, permissions, and metadata', 'Writing Java code', 'Database configuration'], correctIndex: 1 },
    { question: 'In React Native, which component renders a scrollable list efficiently?', options: ['<View>', '<ScrollView>', '<FlatList>', '<Div>'], correctIndex: 2 },
    { question: 'What is hot reloading in mobile development?', options: ['Restarting the device', 'Instantly seeing code changes without full rebuild', 'Overheating prevention', 'Network debugging'], correctIndex: 1 },
    { question: 'Which mobile platform uses Swift as its primary language?', options: ['Android', 'iOS', 'Windows Phone', 'BlackBerry'], correctIndex: 1 },
    { question: 'What is a "bridge" in React Native?', options: ['A design pattern', 'Communication layer between JavaScript and native modules', 'A navigation component', 'A database connector'], correctIndex: 1 },
  ],

  'networking': [
    { question: 'What is the OSI model and how many layers does it have?', options: ['5 layers', '7 layers', '4 layers', '3 layers'], correctIndex: 1 },
    { question: 'Which protocol operates at the Transport layer and provides reliable, ordered delivery?', options: ['IP', 'UDP', 'TCP', 'HTTP'], correctIndex: 2 },
    { question: 'What is DNS primarily responsible for?', options: ['Encrypting traffic', 'Translating domain names to IP addresses', 'Routing packets', 'Load balancing'], correctIndex: 1 },
    { question: 'What is a DDoS attack?', options: ['Data deletion attack', 'Distributed Denial of Service — overwhelming a target with traffic from multiple sources', 'Database destruction operation', 'Digital data overflow system'], correctIndex: 1 },
    { question: 'Which port does HTTPS typically use?', options: ['80', '443', '8080', '3000'], correctIndex: 1 },
    { question: 'What is a VPN used for?', options: ['Faster internet', 'Creating a secure, encrypted tunnel for network traffic', 'Blocking ads', 'Downloading files'], correctIndex: 1 },
  ],

  'testing': [
    { question: 'What is the difference between unit testing and integration testing?', options: ['No difference', 'Unit tests isolate individual components; integration tests verify component interactions', 'Integration tests are faster', 'Unit tests require a database'], correctIndex: 1 },
    { question: 'What does TDD stand for?', options: ['Test-Driven Development', 'Technical Design Document', 'Total Data Delivery', 'Type Definition Document'], correctIndex: 0 },
    { question: 'In Selenium, what is a WebDriver used for?', options: ['Database queries', 'Automating browser interactions', 'Performance testing', 'API testing'], correctIndex: 1 },
    { question: 'What is a "mock" in testing?', options: ['A real object', 'A simulated object that mimics the behavior of a real object', 'A test framework', 'A type of bug'], correctIndex: 1 },
    { question: 'What is code coverage?', options: ['Hiding source code', 'A metric measuring how much of the codebase is exercised by tests', 'A code review process', 'Documentation coverage'], correctIndex: 1 },
    { question: 'Which testing type focuses on the overall behavior of the system from end to end?', options: ['Unit Testing', 'E2E Testing', 'Static Analysis', 'Linting'], correctIndex: 1 },
  ],
};

// Detect the domain from job title and description
export function detectDomain(title: string, description: string): string {
  const combined = `${title} ${description}`.toLowerCase();

  let bestDomain = 'software-engineering'; // default
  let bestScore = 0;

  for (const [domain, keywords] of Object.entries(DOMAIN_KEYWORDS)) {
    let score = 0;
    for (const keyword of keywords) {
      if (combined.includes(keyword)) {
        score += keyword.split(' ').length; // multi-word matches score higher
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestDomain = domain;
    }
  }

  return bestDomain;
}

// Generate a randomized assessment for a job
export function generateAssessment(jobId: string, jobTitle: string, jobDescription: string): GeneratedAssessment {
  const domain = detectDomain(jobTitle, jobDescription);
  const pool = QUESTION_BANK[domain] || QUESTION_BANK['software-engineering'];

  // Shuffle and pick 5 questions
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  const questions = shuffled.slice(0, 5);

  return {
    jobId,
    jobTitle,
    domain,
    questions,
    timeLimitSeconds: 120, // 2 minutes per assessment
  };
}

// Get the question bank for a domain (for TPO preview)
export function getQuestionBank(): Record<string, { domain: string; questionCount: number }> {
  const result: Record<string, { domain: string; questionCount: number }> = {};
  for (const [domain, questions] of Object.entries(QUESTION_BANK)) {
    result[domain] = { domain, questionCount: questions.length };
  }
  return result;
}