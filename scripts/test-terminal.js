const { extractInteractivePrompts, reconstructTerminalSession } = require('../src/lib/compiler/terminalInteractive');

// Java test
const javaCode = `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter number 1: ");
        int a = sc.nextInt();
        System.out.print("Enter number 2: ");
        int b = sc.nextInt();
        System.out.println("Sum = " + (a + b));
    }
}`;

const javaPrompts = extractInteractivePrompts(javaCode, 'java');
console.log('Java prompts:', javaPrompts);

const javaStdout = "Enter number 1: Enter number 2: Sum = 55\n";
const javaPairs = [
  { prompt: javaPrompts[0], answer: "25" },
  { prompt: javaPrompts[1], answer: "30" }
];
console.log('--- JAVA RECONSTRUCTED ---');
console.log(reconstructTerminalSession(javaStdout, javaPairs));
console.log('--------------------------');
