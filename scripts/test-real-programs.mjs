import { executeCode } from '../src/lib/compiler/serverManager.js';

const realWorldPrograms = [
  // 1. C: Addition with custom stdin "10 20"
  {
    lang: 'c',
    name: 'C: Two Number Addition',
    code: `#include <stdio.h>
int main() {
    int a, b;
    scanf("%d %d", &a, &b);
    printf("Sum = %d", a + b);
    return 0;
}`,
    stdin: '10 20',
    expect: 'Sum = 30'
  },
  // 2. C: Factorial with custom stdin "5"
  {
    lang: 'c',
    name: 'C: Factorial via Recursion',
    code: `#include <stdio.h>
long long fact(int n) {
    if (n <= 1) return 1;
    return n * fact(n - 1);
}
int main() {
    int n;
    scanf("%d", &n);
    printf("Factorial of %d = %lld", n, fact(n));
    return 0;
}`,
    stdin: '5',
    expect: 'Factorial of 5 = 120'
  },
  // 3. C: Prime Number Check with custom stdin "29"
  {
    lang: 'c',
    name: 'C: Prime Number Check',
    code: `#include <stdio.h>
int isPrime(int n) {
    if (n <= 1) return 0;
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) return 0;
    }
    return 1;
}
int main() {
    int n;
    scanf("%d", &n);
    if (isPrime(n)) printf("%d is Prime", n);
    else printf("%d is Not Prime", n);
    return 0;
}`,
    stdin: '29',
    expect: '29 is Prime'
  },
  // 4. C: Array Bubble Sort with custom stdin "5 \n 64 25 12 22 11"
  {
    lang: 'c',
    name: 'C: Array Bubble Sort',
    code: `#include <stdio.h>
int main() {
    int n;
    scanf("%d", &n);
    int arr[100];
    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);
    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                int tmp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = tmp;
            }
        }
    }
    printf("Sorted: ");
    for (int i = 0; i < n; i++) printf("%d ", arr[i]);
    return 0;
}`,
    stdin: '5\n64 25 12 22 11',
    expect: 'Sorted: 11 12 22 25 64'
  },
  // 5. Java: Addition with custom stdin "10 20"
  {
    lang: 'java',
    name: 'Java: Two Number Addition',
    code: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();
        System.out.print("Sum = " + (a + b));
    }
}`,
    stdin: '10 20',
    expect: 'Sum = 30'
  },
  // 6. Java: Palindrome Check with custom stdin "racecar"
  {
    lang: 'java',
    name: 'Java: Palindrome String',
    code: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.next();
        String rev = new StringBuilder(s).reverse().toString();
        if (s.equalsIgnoreCase(rev)) {
            System.out.print(s + " is a Palindrome");
        } else {
            System.out.print(s + " is Not a Palindrome");
        }
    }
}`,
    stdin: 'racecar',
    expect: 'racecar is a Palindrome'
  },
  // 7. Java: Fibonacci with custom stdin "7"
  {
    lang: 'java',
    name: 'Java: Fibonacci Series',
    code: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int a = 0, b = 1;
        System.out.print("Fibo: ");
        for (int i = 0; i < n; i++) {
            System.out.print(a + " ");
            int next = a + b;
            a = b;
            b = next;
        }
    }
}`,
    stdin: '7',
    expect: 'Fibo: 0 1 1 2 3 5 8'
  },
  // 8. Python: Addition with custom stdin "10\n20"
  {
    lang: 'python',
    name: 'Python: Two Number Addition',
    code: `a, b = map(int, input().split())
print(f"Sum = {a + b}")`,
    stdin: '10 20',
    expect: 'Sum = 30'
  },
  // 9. Python: Factorial with custom stdin "6"
  {
    lang: 'python',
    name: 'Python: Factorial',
    code: `def fact(n):
    return 1 if n <= 1 else n * fact(n - 1)

n = int(input())
print(f"Factorial of {n} = {fact(n)}")`,
    stdin: '6',
    expect: 'Factorial of 6 = 720'
  },
  // 10. Python: String & Loop with custom stdin "hello world"
  {
    lang: 'python',
    name: 'Python: Word Count & Reverse',
    code: `line = input().strip()
words = line.split()
print(f"Count: {len(words)}, Reversed: {line[::-1]}")`,
    stdin: 'hello world',
    expect: 'Count: 2, Reversed: dlrow olleh'
  }
];

async function runTests() {
  console.log('======================================================');
  console.log('  TESTING REAL MULTI-LANGUAGE DYNAMIC COMPILER LOGIC  ');
  console.log('======================================================\n');

  for (const t of realWorldPrograms) {
    process.stdout.write(`Testing [${t.lang.toUpperCase()}] ${t.name.padEnd(35)} ... `);
    const start = performance.now();
    try {
      const res = await executeCode({
        serverId: 'default',
        language: t.lang,
        code: t.code,
        stdin: t.stdin,
        autoFallback: true
      });

      const elapsed = ((performance.now() - start) / 1000).toFixed(2) + 's';
      const output = (res.stdout || res.output || '').trim();

      if (output.includes(t.expect) && res.exitCode === 0 && res.success) {
        console.log(`✅ PASS (${elapsed}) -> Output: "${output}"`);
      } else {
        console.log(`❌ FAIL (${elapsed}) -> Exit: ${res.exitCode}, Out: "${output}", Expected: "${t.expect}"`);
      }
    } catch (err) {
      console.log(`⚠️ ERROR -> ${err.message}`);
    }
  }
}

runTests();
