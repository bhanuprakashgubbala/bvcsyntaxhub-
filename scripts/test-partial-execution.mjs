import { executeCode } from '../src/lib/compiler/serverManager.js';

async function testStandardStudentCode() {
  const code = `#include <stdio.h>
int main() {
    int a, b;
    printf("Enter a value for a: ");
    scanf("%d", &a);
    printf("Enter a value for b: ");
    scanf("%d", &b);
    printf("Sum = %d\\n", a+b);
    return 0;
}`;

  console.log('Testing student code with 0 inputs:');
  const res0 = await executeCode({ serverId: 'default', language: 'c', code, stdin: '' });
  console.log('0 inputs stdout:', JSON.stringify(res0.stdout || res0.output));

  console.log('Testing student code with 1 input ("10\\n"):');
  const res1 = await executeCode({ serverId: 'default', language: 'c', code, stdin: '10\n' });
  console.log('1 input stdout:', JSON.stringify(res1.stdout || res1.output));

  console.log('Testing student code with 2 inputs ("10\\n20\\n"):');
  const res2 = await executeCode({ serverId: 'default', language: 'c', code, stdin: '10\n20\n' });
  console.log('2 inputs stdout:', JSON.stringify(res2.stdout || res2.output));
}

testStandardStudentCode();
