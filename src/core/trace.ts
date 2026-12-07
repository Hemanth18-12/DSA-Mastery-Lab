export type Language = 'java' | 'cpp' | 'c' | 'python';
export type Algorithm =
  | 'sum'
  | 'maximum'
  | 'linear'
  | 'binary'
  | 'bubble'
  | 'reverse'
  | 'prefix'
  | 'kadane'
  | 'window'
  | 'stack'
  | 'linked'
  | 'tree'
  | 'bfs'
  | 'dp';
export type Step = {
  id: number;
  op: string;
  values: number[];
  active: number[];
  done: number[];
  pointers: Record<string, number>;
  vars: Record<string, number | string>;
  explanation: string;
  output: number[];
  comparisons: number;
  writes: number;
  edges?: number[][];
  visited?: number[];
  stack?: number[];
};
export type Program = { code: string[]; mapping: Record<string, number> };
export const algorithmNames: Record<Algorithm, string> = {
  sum: 'Running sum',
  maximum: 'Find the maximum',
  linear: 'Linear search',
  binary: 'Binary search',
  bubble: 'Bubble sort',
  reverse: 'Two-pointer reversal',
  prefix: 'Prefix sum',
  kadane: 'Maximum subarray',
  window: 'Fixed sliding window',
  stack: 'Stack: push and pop',
  linked: 'Reverse a linked list',
  tree: 'Binary tree: inorder',
  bfs: 'Graph: breadth-first search',
  dp: 'Climbing stairs: dynamic programming',
};
export const complexity: Record<Algorithm, [string, string]> = {
  sum: ['O(n)', 'O(1)'],
  maximum: ['O(n)', 'O(1)'],
  linear: ['O(n)', 'O(1)'],
  binary: ['O(log n)', 'O(1)'],
  bubble: ['O(n²)', 'O(1)'],
  reverse: ['O(n)', 'O(1)'],
  prefix: ['O(n)', 'O(n) for output'],
  kadane: ['O(n)', 'O(1)'],
  window: ['O(n)', 'O(1)'],
  stack: ['O(n)', 'O(n)'],
  linked: ['O(n)', 'O(1)'],
  tree: ['O(n)', 'O(h) recursion'],
  bfs: ['O(V + E)', 'O(V)'],
  dp: ['O(n)', 'O(n)'],
};
// Each semantic event maps to the relevant language's source, never a shared line number.
const sources: Record<Algorithm, Record<Language, string>> = {
  sum: {
    java: `static long sum(int[] a) {
  long total=0; // @init
  for(int i=0;i<a.length;i++) {
    total+=a[i]; // @update
  }
  return total; // @end
}`,
    cpp: `long long sum(const vector<int>& a) {
  long long total=0; // @init
  for(int value:a) {
    total+=value; // @update
  }
  return total; // @end
}`,
    c: `long long sum(int a[], int n) {
  long long total=0; // @init
  for(int i=0;i<n;i++) {
    total+=a[i]; // @update
  }
  return total; // @end
}`,
    python: `def sum_values(a):
    total = 0 # @init
    for value in a:
        total += value # @update
    return total # @end`,
  },
  maximum: {
    java: `// Non-empty input.
static int maximum(int[] a) {
  int best=a[0]; // @init
  for(int i=1;i<a.length;i++) {
    if(a[i]>best) { // @check
      best=a[i]; // @update
    }
  }
  return best; // @end
}`,
    cpp: `// Non-empty input.
int maximum(const vector<int>& a) {
  int best=a[0]; // @init
  for(int i=1;i<(int)a.size();i++) {
    if(a[i]>best) { // @check
      best=a[i]; // @update
    }
  }
  return best; // @end
}`,
    c: `// n >= 1.
int maximum(int a[], int n) {
  int best=a[0]; // @init
  for(int i=1;i<n;i++) {
    if(a[i]>best) { // @check
      best=a[i]; // @update
    }
  }
  return best; // @end
}`,
    python: `# Non-empty input.
def maximum(a):
    best = a[0] # @init
    for i in range(1, len(a)):
        value = a[i]
        if value > best: # @check
            best = value # @update
    return best # @end`,
  },
  linear: {
    java: `static int search(int[] a, int target) {\n  for (int i = 0; i < a.length; i++) { // @check\n    if (a[i] == target) return i; // @found\n  }\n  return -1; // @end\n}`,
    cpp: `int search(const vector<int>& a, int target) {\n  for (int i = 0; i < (int)a.size(); ++i) { // @check\n    if (a[i] == target) return i; // @found\n  }\n  return -1; // @end\n}`,
    c: `int search(int a[], int n, int target) {\n  for (int i = 0; i < n; ++i) { // @check\n    if (a[i] == target) return i; // @found\n  }\n  return -1; // @end\n}`,
    python: `def search(a, target):\n    for i, value in enumerate(a): # @check\n        if value == target: # @found\n            return i\n    return -1 # @end`,
  },
  binary: {
    java: `static int search(int[] a, int target) {\n  int left = 0, right = a.length - 1; // @init\n  while (left <= right) {\n    int mid = left + (right - left) / 2; // @check\n    if (a[mid] == target) return mid; // @found\n    if (a[mid] < target) left = mid + 1; // @right\n    else right = mid - 1; // @left\n  }\n  return -1; // @end\n}`,
    cpp: `int search(const vector<int>& a, int target) {\n  int left = 0, right = (int)a.size() - 1; // @init\n  while (left <= right) {\n    int mid = left + (right - left) / 2; // @check\n    if (a[mid] == target) return mid; // @found\n    if (a[mid] < target) left = mid + 1; // @right\n    else right = mid - 1; // @left\n  }\n  return -1; // @end\n}`,
    c: `int search(int a[], int n, int target) {\n  int left = 0, right = n - 1; // @init\n  while (left <= right) {\n    int mid = left + (right - left) / 2; // @check\n    if (a[mid] == target) return mid; // @found\n    if (a[mid] < target) left = mid + 1; // @right\n    else right = mid - 1; // @left\n  }\n  return -1; // @end\n}`,
    python: `def search(a, target):\n    left, right = 0, len(a) - 1 # @init\n    while left <= right:\n        mid = left + (right - left) // 2 # @check\n        if a[mid] == target: return mid # @found\n        if a[mid] < target: left = mid + 1 # @right\n        else: right = mid - 1 # @left\n    return -1 # @end`,
  },
  bubble: {
    java: `static void sort(int[] a) {\n  for (int end = a.length - 1; end > 0; end--) { // @pass\n    for (int j = 0; j < end; j++) {\n      if (a[j] > a[j + 1]) { // @check\n        int t = a[j]; a[j] = a[j+1]; a[j+1] = t; // @swap\n      }\n    }\n  } // @end\n}`,
    cpp: `void sort(vector<int>& a) {\n  for (int end = (int)a.size() - 1; end > 0; --end) { // @pass\n    for (int j = 0; j < end; ++j) {\n      if (a[j] > a[j+1]) { // @check\n        swap(a[j], a[j+1]); // @swap\n      }\n    }\n  } // @end\n}`,
    c: `void sort(int a[], int n) {\n  for (int end = n - 1; end > 0; --end) { // @pass\n    for (int j = 0; j < end; ++j) {\n      if (a[j] > a[j+1]) { // @check\n        int t = a[j]; a[j] = a[j+1]; a[j+1] = t; // @swap\n      }\n    }\n  } // @end\n}`,
    python: `def sort(a):\n    for end in range(len(a) - 1, 0, -1): # @pass\n        for j in range(end):\n            if a[j] > a[j+1]: # @check\n                a[j], a[j+1] = a[j+1], a[j] # @swap\n    return a # @end`,
  },
  reverse: {
    java: `static void reverse(int[] a) {\n  int left = 0, right = a.length - 1; // @init\n  while (left < right) { // @check\n    int t = a[left]; a[left] = a[right]; a[right] = t; // @swap\n    left++; right--; // @move\n  } // @end\n}`,
    cpp: `void reverse(vector<int>& a) {\n  int left = 0, right = (int)a.size() - 1; // @init\n  while (left < right) { // @check\n    swap(a[left], a[right]); // @swap\n    ++left; --right; // @move\n  } // @end\n}`,
    c: `void reverse(int a[], int n) {\n  int left = 0, right = n - 1; // @init\n  while (left < right) { // @check\n    int t = a[left]; a[left] = a[right]; a[right] = t; // @swap\n    ++left; --right; // @move\n  } // @end\n}`,
    python: `def reverse(a):\n    left, right = 0, len(a) - 1 # @init\n    while left < right: # @check\n        a[left], a[right] = a[right], a[left] # @swap\n        left += 1; right -= 1 # @move\n    return a # @end`,
  },
  prefix: {
    java: `static long[] prefix(int[] a) {\n  long[] sums = new long[a.length + 1]; // @init\n  for (int i = 0; i < a.length; i++) {\n    sums[i+1] = sums[i] + a[i]; // @update\n  }\n  return sums; // @end\n}`,
    cpp: `vector<long long> prefix(const vector<int>& a) {\n  vector<long long> sums(a.size()+1, 0); // @init\n  for (int i=0; i<(int)a.size(); ++i) {\n    sums[i+1] = sums[i] + a[i]; // @update\n  }\n  return sums; // @end\n}`,
    c: `void prefix(int a[], int n, long long sums[]) {\n  sums[0] = 0; // @init\n  for (int i=0; i<n; ++i) {\n    sums[i+1] = sums[i] + a[i]; // @update\n  }\n  return; // @end\n}`,
    python: `def prefix(a):\n    sums = [0] # @init\n    for value in a:\n        sums.append(sums[-1] + value) # @update\n    return sums # @end`,
  },
  kadane: {
    java: `static long maxSum(int[] a) { // non-empty input\n  long current = a[0], best = a[0]; // @init\n  for (int i=1; i<a.length; i++) {\n    current = Math.max(a[i], current + a[i]); // @update\n    best = Math.max(best, current); // @best\n  }\n  return best; // @end\n}`,
    cpp: `long long maxSum(const vector<int>& a) {\n  long long current=a[0], best=a[0]; // @init\n  for (int i=1; i<(int)a.size(); ++i) {\n    current = max((long long)a[i], current+a[i]); // @update\n    best = max(best, current); // @best\n  }\n  return best; // @end\n}`,
    c: `long long maxSum(int a[], int n) {\n  long long current=a[0], best=a[0]; // @init\n  for (int i=1; i<n; ++i) {\n    current = a[i]>current+a[i] ? a[i] : current+a[i]; // @update\n    best = best>current ? best : current; // @best\n  }\n  return best; // @end\n}`,
    python: `def max_sum(a):\n    current = best = a[0] # @init\n    for i in range(1, len(a)):\n        value = a[i]\n        current = max(value, current + value) # @update\n        best = max(best, current) # @best\n    return best # @end`,
  },
  window: {
    java: `static long maxWindow(int[] a, int k) {\n  long sum=0; // @init\n  for (int i=0; i<k; i++) sum+=a[i]; // @first\n  long best=sum;\n  for (int i=k; i<a.length; i++) {\n    sum += (long)a[i] - a[i-k]; // @update\n    best = Math.max(best, sum); // @best\n  }\n  return best; // @end\n}`,
    cpp: `long long maxWindow(const vector<int>& a, int k) {\n  long long sum=0; // @init\n  for(int i=0;i<k;++i) sum+=a[i]; // @first\n  long long best=sum;\n  for(int i=k;i<(int)a.size();++i) {\n    sum+=(long long)a[i]-a[i-k]; // @update\n    best=max(best,sum); // @best\n  }\n  return best; // @end\n}`,
    c: `long long maxWindow(int a[], int n, int k) {\n  long long sum=0; // @init\n  for(int i=0;i<k;++i) sum+=a[i]; // @first\n  long long best=sum;\n  for(int i=k;i<n;++i) {\n    sum+=(long long)a[i]-a[i-k]; // @update\n    if(sum>best) best=sum; // @best\n  }\n  return best; // @end\n}`,
    python: `def max_window(a, k):\n    total = 0 # @init\n    for i in range(k): total += a[i] # @first\n    best = total\n    for i in range(k, len(a)):\n        total += a[i] - a[i-k] # @update\n        best = max(best, total) # @best\n    return best # @end`,
  },
  stack: {
    java: `static void demo(int[] a) {\n  Deque<Integer> stack = new ArrayDeque<>(); // @init\n  for (int value : a) stack.push(value); // @push\n  while (!stack.isEmpty()) {\n    System.out.println(stack.pop()); // @pop\n  } // @end\n}`,
    cpp: `void demo(const vector<int>& a) {\n  stack<int> s; // @init\n  for (int value : a) s.push(value); // @push\n  while (!s.empty()) {\n    cout << s.top() << ' '; s.pop(); // @pop\n  } // @end\n}`,
    c: `void demo(int a[], int n) {\n  int s[64], top=0; // @init\n  for (int i=0;i<n;++i) s[top++]=a[i]; // @push\n  while (top>0) {\n    printf("%d ", s[--top]); // @pop\n  } // @end\n}`,
    python: `def demo(a):\n    stack = [] # @init\n    for value in a: stack.append(value) # @push\n    while stack:\n        print(stack.pop()) # @pop\n    return # @end`,
  },
  linked: {
    java: `// Node has int value and Node next.\nstatic Node reverse(Node head) {\n  Node previous=null, current=head; // @init\n  while(current!=null) {\n    Node next=current.next; // @save\n    current.next=previous; // @link\n    previous=current; current=next; // @move\n  }\n  return previous; // @end\n}`,
    cpp: `// Node has int value and Node* next.\nNode* reverse(Node* head) {\n  Node *previous=nullptr, *current=head; // @init\n  while(current) {\n    Node* next=current->next; // @save\n    current->next=previous; // @link\n    previous=current; current=next; // @move\n  }\n  return previous; // @end\n}`,
    c: `// struct Node has int value; struct Node* next.\nstruct Node* reverse(struct Node* head) {\n  struct Node *previous=NULL, *current=head; // @init\n  while(current!=NULL) {\n    struct Node* next=current->next; // @save\n    current->next=previous; // @link\n    previous=current; current=next; // @move\n  }\n  return previous; // @end\n}`,
    python: `# Node has value and next attributes.\ndef reverse(head):\n    previous, current = None, head # @init\n    while current is not None:\n        next_node = current.next # @save\n        current.next = previous # @link\n        previous, current = current, next_node # @move\n    return previous # @end`,
  },
  tree: {
    java: `// Array representation: children are 2*i+1, 2*i+2.\nstatic void inorder(int[] a, int i) {\n  if(i>=a.length) return; // @base\n  inorder(a, 2*i+1); // @left\n  System.out.println(a[i]); // @visit\n  inorder(a, 2*i+2); // @right\n} // @end`,
    cpp: `void inorder(const vector<int>& a, int i) {\n  if(i>=(int)a.size()) return; // @base\n  inorder(a,2*i+1); // @left\n  cout << a[i] << ' '; // @visit\n  inorder(a,2*i+2); // @right\n} // @end`,
    c: `void inorder(int a[], int n, int i) {\n  if(i>=n) return; // @base\n  inorder(a,n,2*i+1); // @left\n  printf("%d ",a[i]); // @visit\n  inorder(a,n,2*i+2); // @right\n} // @end`,
    python: `def inorder(a, i=0):\n    if i >= len(a): return # @base\n    inorder(a, 2*i+1) # @left\n    print(a[i]) # @visit\n    inorder(a, 2*i+2) # @right\n    return # @end`,
  },
  bfs: {
    java: `static void bfs(List<List<Integer>> adj) {\n  boolean[] seen=new boolean[adj.size()];\n  Queue<Integer> q=new ArrayDeque<>();\n  seen[0]=true; q.add(0); // @init\n  while(!q.isEmpty()) {\n    int u=q.remove(); System.out.println(u); // @visit\n    for(int v:adj.get(u)) if(!seen[v]) {\n      seen[v]=true; q.add(v); // @enqueue\n    }\n  } // @end\n}`,
    cpp: `void bfs(const vector<vector<int>>& adj) {\n  vector<bool> seen(adj.size(),false); queue<int> q;\n  seen[0]=true; q.push(0); // @init\n  while(!q.empty()) {\n    int u=q.front(); q.pop(); cout << u << ' '; // @visit\n    for(int v:adj[u]) if(!seen[v]) {\n      seen[v]=true; q.push(v); // @enqueue\n    }\n  } // @end\n}`,
    c: `// n<=64, adjacency matrix g; start at vertex 0.\nvoid bfs(int g[64][64], int n) {\n  int seen[64]={0}, q[64], front=0, rear=0;\n  seen[0]=1; q[rear++]=0; // @init\n  while(front<rear) {\n    int u=q[front++]; printf("%d ",u); // @visit\n    for(int v=0;v<n;v++) if(g[u][v] && !seen[v]) {\n      seen[v]=1; q[rear++]=v; // @enqueue\n    }\n  } // @end\n}`,
    python: `from collections import deque\ndef bfs(adj):\n    seen, queue = {0}, deque([0]) # @init\n    while queue:\n        u = queue.popleft(); print(u) # @visit\n        for v in adj[u]:\n            if v not in seen:\n                seen.add(v); queue.append(v) # @enqueue\n    return # @end`,
  },
  dp: {
    java: `// n <= 30; climb 1 or 2 stairs at a time.\nstatic int ways(int n) {\n  int[] dp=new int[n+2]; dp[0]=1; dp[1]=1; // @init\n  for(int i=2;i<=n;i++) {\n    dp[i]=dp[i-1]+dp[i-2]; // @update\n  }\n  return dp[n]; // @end\n}`,
    cpp: `int ways(int n) {\n  vector<int> dp(n+2,0); dp[0]=dp[1]=1; // @init\n  for(int i=2;i<=n;++i) {\n    dp[i]=dp[i-1]+dp[i-2]; // @update\n  }\n  return dp[n]; // @end\n}`,
    c: `int ways(int n) {\n  int dp[32]={0}; dp[0]=dp[1]=1; // @init\n  for(int i=2;i<=n;++i) {\n    dp[i]=dp[i-1]+dp[i-2]; // @update\n  }\n  return dp[n]; // @end\n}`,
    python: `def ways(n):\n    dp = [1, 1] + [0] * n # @init\n    for i in range(2, n+1):\n        dp[i] = dp[i-1] + dp[i-2] # @update\n    return dp[n] # @end`,
  },
};
export function program(algorithm: Algorithm, language: Language): Program {
  const mapping: Record<string, number> = {};
  const code = sources[algorithm][language].split('\n').map((line, i) => {
    const match = line.match(/(?:\/\/|#) @(\w+)/);
    if (match) mapping[match[1]] = i + 1;
    return line.replace(/\s*(?:\/\/|#) @\w+/, '');
  });
  return { code, mapping };
}
export function parseInput(raw: string): number[] {
  if (!raw.trim()) throw new Error('Add at least one number. Try 4, 2, 7, 1.');
  const tokens = raw.trim().split(/[\s,]+/);
  if (tokens.length > 16) throw new Error('Use up to 16 numbers so every step stays readable.');
  const a = tokens.map(Number);
  if (a.some((n) => !Number.isSafeInteger(n) || Math.abs(n) > 1000000))
    throw new Error('Use whole numbers between -1,000,000 and 1,000,000.');
  return a;
}
export function trace(algorithm: Algorithm, input: number[], parameter = 7): Step[] {
  if (input.length > 16 || input.some((n) => !Number.isSafeInteger(n) || Math.abs(n) > 1000000))
    throw new Error('Invalid input');
  if (!input.length && ['kadane', 'maximum', 'window', 'bfs'].includes(algorithm))
    throw new Error('This example needs a non-empty input.');
  if (algorithm === 'binary' && input.some((v, i) => i > 0 && v < input[i - 1]))
    throw new Error('Binary search needs sorted numbers. Sort the input first.');
  if (
    algorithm === 'window' &&
    (!Number.isInteger(parameter) || parameter < 1 || parameter > input.length)
  )
    throw new Error('Window size must be between 1 and the input length.');
  if (algorithm === 'dp' && (!Number.isInteger(parameter) || parameter < 0 || parameter > 30))
    throw new Error('Choose 0 to 30 stairs.');
  const values = [...input],
    steps: Step[] = [];
  let comparisons = 0,
    writes = 0;
  let output: number[] = [];
  let done: number[] = [];
  let pointers: Record<string, number> = {};
  let vars: Record<string, number | string> = {};
  let edges: number[][] | undefined;
  let visited: number[] = [];
  let stack: number[] = [];
  const push = (op: string, explanation: string, active: number[] = []) =>
    steps.push(
      structuredClone({
        id: steps.length,
        op,
        values,
        active,
        done,
        pointers,
        vars,
        explanation,
        output,
        comparisons,
        writes,
        edges,
        visited,
        stack,
      }),
    );
  if (algorithm === 'sum') {
    let total = 0;
    vars = { total };
    push(
      'init',
      'Start with a total of 0. This one value is all the extra working memory we need.',
    );
    for (let i = 0; i < values.length; i++) {
      total += values[i];
      writes++;
      vars = { i, total };
      pointers = { i };
      done.push(i);
      push('update', `Add ${values[i]}. The running total is now ${total}.`, [i]);
    }
    output = [total];
    push('end', `Return the sum: ${total}.`);
  }
  if (algorithm === 'maximum') {
    let best = values[0];
    vars = { best };
    push('init', `Start best at the first value, ${best}.`, [0]);
    for (let i = 1; i < values.length; i++) {
      vars = { i, best };
      pointers = { i };
      comparisons++;
      push('check', `Is ${values[i]} larger than our remembered best, ${best}?`, [i]);
      if (values[i] > best) {
        best = values[i];
        writes++;
        vars = { i, best };
        push('update', `Yes. Replace best with ${best}.`, [i]);
      }
      done.push(i);
    }
    output = [best];
    push('end', `The largest value is ${best}.`);
  }
  if (algorithm === 'linear') {
    let found = -1;
    for (let i = 0; i < values.length; i++) {
      pointers = { i };
      vars = { i, target: parameter };
      comparisons++;
      push('check', `Look at box ${i}: is ${values[i]} equal to ${parameter}?`, [i]);
      if (values[i] === parameter) {
        found = i;
        output = [i];
        done = [i];
        push(
          'found',
          `Yes! The value is at index ${i}. An index is a box's position, starting at 0.`,
          [i],
        );
        break;
      }
    }
    if (found < 0) {
      output = [-1];
      push('end', 'No box matched. Return -1 to say “not found”.');
    }
  }
  if (algorithm === 'binary') {
    let left = 0,
      right = values.length - 1,
      found = false;
    vars = { left, right, target: parameter };
    pointers = { left, right };
    push('init', 'Start with the whole sorted row.');
    while (left <= right) {
      const mid = left + Math.floor((right - left) / 2);
      pointers = { left, mid, right };
      vars = { left, right, mid, target: parameter };
      comparisons++;
      push(
        'check',
        `The middle box is ${mid}, holding ${values[mid]}. Compare it with ${parameter}.`,
        [mid],
      );
      if (values[mid] === parameter) {
        output = [mid];
        done = [mid];
        push('found', `Found ${parameter} at index ${mid}.`, [mid]);
        found = true;
        break;
      }
      if (values[mid] < parameter) {
        left = mid + 1;
        pointers = { left, right };
        vars = { ...vars, left };
        push(
          'right',
          `${values[mid]} is too small. Because the row is sorted, everything to its left is too small too.`,
        );
      } else {
        right = mid - 1;
        pointers = { left, right };
        vars = { ...vars, right };
        push('left', `${values[mid]} is too big. Keep only the part on the left.`);
      }
    }
    if (!found) {
      output = [-1];
      push('end', 'The search space is empty. The target is not in the row.');
    }
  }
  if (algorithm === 'bubble') {
    for (let end = values.length - 1; end > 0; end--) {
      vars = { end };
      push('pass', `Move the largest remaining value into box ${end}.`);
      for (let j = 0; j < end; j++) {
        pointers = { j, next: j + 1 };
        vars = { end, j };
        comparisons++;
        push('check', `Compare neighbors ${values[j]} and ${values[j + 1]}.`, [j, j + 1]);
        if (values[j] > values[j + 1]) {
          [values[j], values[j + 1]] = [values[j + 1], values[j]];
          writes += 2;
          push('swap', 'The left value was bigger. Swap the two values.', [j, j + 1]);
        }
      }
      done.push(end);
    }
    done = values.map((_, i) => i);
    output = [...values];
    pointers = {};
    push('end', 'Every box is now in ascending order.');
  }
  if (algorithm === 'reverse') {
    let left = 0,
      right = values.length - 1;
    pointers = { left, right };
    vars = { left, right };
    push('init', 'Put one finger at each end of the row.');
    while (left < right) {
      comparisons++;
      push('check', 'The fingers have not met. These two values still need to trade places.', [
        left,
        right,
      ]);
      [values[left], values[right]] = [values[right], values[left]];
      writes += 2;
      push('swap', 'Swap the values under the two fingers.', [left, right]);
      done.push(left, right);
      left++;
      right--;
      pointers = { left, right };
      vars = { left, right };
      push('move', 'Move both fingers one box inward.');
    }
    done = values.map((_, i) => i);
    output = [...values];
    push('end', 'The fingers met or crossed. The row is reversed.');
  }
  if (algorithm === 'prefix') {
    output = [0];
    vars = { sum: 0 };
    push('init', 'Start with 0: no boxes have been added yet.');
    for (let i = 0; i < values.length; i++) {
      output.push(output[output.length - 1] + values[i]);
      writes++;
      pointers = { i };
      vars = { i, sum: output[output.length - 1] };
      done.push(i);
      push(
        'update',
        `Add ${values[i]} to the previous total. The new running total is ${output[output.length - 1]}.`,
        [i],
      );
    }
    push('end', 'Use sums[r+1] - sums[l] to get the sum from index l through r.');
  }
  if (algorithm === 'kadane') {
    let current = values[0],
      best = current;
    vars = { current, best };
    push(
      'init',
      'Start with the first value. Starting with 0 would give a wrong answer for all-negative inputs.',
      [0],
    );
    for (let i = 1; i < values.length; i++) {
      const extend = current + values[i];
      current = Math.max(values[i], extend);
      vars = { i, current, best };
      pointers = { i };
      comparisons++;
      push(
        'update',
        `Choose: start fresh with ${values[i]}, or extend the previous run to ${extend}. Keep ${current}.`,
        [i],
      );
      best = Math.max(best, current);
      vars = { i, current, best };
      comparisons++;
      push('best', `Remember the best sum seen anywhere: ${best}.`, [i]);
    }
    output = [best];
    push('end', `The largest non-empty contiguous subarray sum is ${best}.`);
  }
  if (algorithm === 'window') {
    let sum = 0;
    vars = { k: parameter, sum };
    push('init', `Use a window of exactly ${parameter} neighboring boxes.`);
    for (let i = 0; i < parameter; i++) sum += values[i];
    let best = sum;
    pointers = { left: 0, right: parameter - 1 };
    vars = { k: parameter, sum, best };
    push(
      'first',
      `Add the first ${parameter} values once. Total: ${sum}.`,
      Array.from({ length: parameter }, (_, i) => i),
    );
    for (let i = parameter; i < values.length; i++) {
      sum += values[i] - values[i - parameter];
      writes++;
      pointers = { left: i - parameter + 1, right: i };
      vars = { i, k: parameter, sum, best };
      push(
        'update',
        `Remove ${values[i - parameter]} and add ${values[i]}. Reuse the other values.`,
        Array.from({ length: parameter }, (_, j) => i - parameter + 1 + j),
      );
      best = Math.max(best, sum);
      comparisons++;
      vars = { ...vars, best };
      push('best', `Keep the best window total so far: ${best}.`);
    }
    output = [best];
    push('end', `The greatest sum of ${parameter} consecutive values is ${best}.`);
  }
  if (algorithm === 'stack') {
    push('init', 'A stack is like a pile of plates: the last item added is the first taken off.');
    for (let i = 0; i < values.length; i++) {
      stack.push(values[i]);
      pointers = { top: i };
      vars = { top: stack.length - 1 };
      writes++;
      push('push', `Put ${values[i]} on top of the stack.`, [i]);
    }
    while (stack.length) {
      const value = stack.pop()!;
      output.push(value);
      vars = { top: stack.length - 1 };
      pointers = stack.length ? { top: stack.length - 1 } : {};
      push('pop', `Take ${value} off the top.`, [stack.length]);
    }
    push('end', 'The stack is empty. Check this before trying another pop.');
  }
  if (algorithm === 'linked') {
    const next = values.map((_, i) => (i + 1 < values.length ? i + 1 : -1));
    let previous = -1,
      current = values.length ? 0 : -1;
    const update = () => {
      edges = next.flatMap((v, i) => (v < 0 ? [] : [[i, v]]));
      pointers = { previous, current };
      vars = {
        previous: previous < 0 ? 'null' : previous,
        current: current < 0 ? 'null' : current,
      };
    };
    update();
    push('init', 'Each node points to the next node. We will turn each arrow around.');
    while (current >= 0) {
      const saved = next[current];
      vars = { ...vars, next: saved < 0 ? 'null' : saved };
      push('save', 'Save the next node before changing the arrow.', [current]);
      next[current] = previous;
      writes++;
      update();
      push('link', 'Point the current node back to the previous node.', [current]);
      done.push(current);
      previous = current;
      current = saved;
      update();
      push('move', 'Move previous and current forward along the original chain.');
    }
    output = [...values].reverse();
    vars = { ...vars, head: previous < 0 ? 'null' : previous };
    push('end', 'The previous pointer is the new head. Values did not move; only arrows changed.');
  }
  if (algorithm === 'tree') {
    edges = values.flatMap((_, i) =>
      [2 * i + 1, 2 * i + 2].filter((j) => j < values.length).map((j) => [i, j]),
    );
    const walk = (i: number) => {
      if (i >= values.length) {
        vars = { i };
        push('base', 'There is no node here. Return to the parent.');
        return;
      }
      stack.push(i);
      pointers = { current: i };
      vars = { i };
      push('left', `Visit the left subtree of node ${i} first.`, [i]);
      walk(2 * i + 1);
      pointers = { current: i };
      vars = { i };
      visited.push(i);
      output.push(values[i]);
      push('visit', `The left subtree is done. Read node ${i}: ${values[i]}.`, [i]);
      push('right', `Now visit the right subtree of node ${i}.`, [i]);
      walk(2 * i + 2);
      stack.pop();
    };
    walk(0);
    push(
      'end',
      'Inorder means left subtree, node, right subtree. This is a complete binary tree, not necessarily a BST.',
    );
  }
  if (algorithm === 'bfs') {
    // Explicit sample topology: undirected chain plus edge (0,2), when present.
    edges = values.slice(1).map((_, i) => [i, i + 1]);
    if (values.length > 2) edges.push([0, 2]);
    const adj = values.map((_, i) =>
      edges!.flatMap(([u, v]) => (u === i ? [v] : v === i ? [u] : [])),
    );
    const queue = [0];
    visited = [0];
    stack = [0];
    vars = { start: 0 };
    push('init', 'Start at node 0. Mark it discovered as soon as it enters the queue.');
    while (queue.length) {
      const u = queue.shift()!;
      stack = [...queue];
      pointers = { current: u };
      vars = { u, queue: queue.join(', ') || 'empty' };
      output.push(u);
      push('visit', `Remove node ${u} from the front. Its displayed value is ${values[u]}.`, [u]);
      for (const v of adj[u]) {
        comparisons++;
        if (!visited.includes(v)) {
          visited.push(v);
          queue.push(v);
          stack = [...queue];
          vars = { u, v, queue: queue.join(', ') };
          push('enqueue', `Node ${v} has not been discovered. Mark it and add it to the back.`, [
            v,
          ]);
        }
      }
      done.push(u);
    }
    push('end', 'The queue is empty. Every reachable node has been visited.');
  }
  if (algorithm === 'dp') {
    values.splice(0, values.length, ...Array(parameter + 1).fill(0));
    values[0] = 1;
    if (parameter >= 1) values[1] = 1;
    vars = { n: parameter };
    push('init', 'One way to stay at step 0; one way to reach step 1.');
    for (let i = 2; i <= parameter; i++) {
      values[i] = values[i - 1] + values[i - 2];
      writes++;
      pointers = { i, one: i - 1, two: i - 2 };
      vars = { i, one: values[i - 1], two: values[i - 2], ways: values[i] };
      done.push(i);
      push(
        'update',
        `To reach stair ${i}, come from ${i - 1} or ${i - 2}. Add ${values[i - 1]} + ${values[i - 2]} = ${values[i]}.`,
        [i, i - 1, i - 2],
      );
    }
    output = [values[parameter]];
    push('end', `There are ${values[parameter]} different ways to climb ${parameter} stairs.`);
  }
  return steps;
}
