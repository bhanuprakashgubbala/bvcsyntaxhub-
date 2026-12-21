const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seedTestCases() {
  console.log('Seeding real test cases into TestCase table...');

  // 1. Two Sum
  const twoSum = await prisma.problem.findFirst({
    where: { title: { contains: 'Two Sum' } }
  });

  if (twoSum) {
    await prisma.testCase.deleteMany({ where: { problemId: twoSum.id } });

    const twoSumCases = [
      {
        problemId: twoSum.id,
        input: '2 7 11 15\n9',
        expectedOutput: '0 1',
        isHidden: false,
        points: 4,
        order: 1
      },
      {
        problemId: twoSum.id,
        input: '3 2 4\n6',
        expectedOutput: '1 2',
        isHidden: false,
        points: 3,
        order: 2
      },
      {
        problemId: twoSum.id,
        input: '3 3\n6',
        expectedOutput: '0 1',
        isHidden: true,
        points: 3,
        order: 3
      }
    ];

    for (const tc of twoSumCases) {
      await prisma.testCase.create({ data: tc });
    }

    await prisma.problem.update({
      where: { id: twoSum.id },
      data: {
        description: `Given an array of integers \`nums\` and an integer \`target\`, return indices of the two numbers such that they add up to \`target\`.

### Input Format:
- Line 1: Space-separated integers representing the array
- Line 2: Single integer representing the target

### Output Format:
- Space-separated indices of the two numbers

### Example 1:
\`\`\`
Input:
2 7 11 15
9

Output:
0 1
\`\`\``,
        testCases: JSON.stringify(twoSumCases.map(c => ({
          name: c.isHidden ? 'Hidden Test Case' : `Sample Test Case`,
          input: c.input,
          expected: c.expectedOutput,
          isHidden: c.isHidden,
          points: c.points
        })))
      }
    });
    console.log('Seeded Two Sum test cases');
  }

  // 2. Reverse a Linked List / Array
  const reverseList = await prisma.problem.findFirst({
    where: { title: { contains: 'Reverse' } }
  });

  if (reverseList) {
    await prisma.testCase.deleteMany({ where: { problemId: reverseList.id } });

    const reverseCases = [
      {
        problemId: reverseList.id,
        input: '1 2 3 4 5',
        expectedOutput: '5 4 3 2 1',
        isHidden: false,
        points: 7,
        order: 1
      },
      {
        problemId: reverseList.id,
        input: '1 2',
        expectedOutput: '2 1',
        isHidden: false,
        points: 6,
        order: 2
      },
      {
        problemId: reverseList.id,
        input: '10 20 30 40 50 60',
        expectedOutput: '60 50 40 30 20 10',
        isHidden: true,
        points: 7,
        order: 3
      }
    ];

    for (const tc of reverseCases) {
      await prisma.testCase.create({ data: tc });
    }

    await prisma.problem.update({
      where: { id: reverseList.id },
      data: {
        description: `Given a sequence of values, reverse the sequence and print the reversed values separated by spaces.

### Input Format:
- Line 1: Space-separated integers

### Output Format:
- Space-separated integers in reverse order

### Example:
\`\`\`
Input:
1 2 3 4 5

Output:
5 4 3 2 1
\`\`\``,
        testCases: JSON.stringify(reverseCases.map(c => ({
          name: c.isHidden ? 'Hidden Test Case' : `Sample Test Case`,
          input: c.input,
          expected: c.expectedOutput,
          isHidden: c.isHidden,
          points: c.points
        })))
      }
    });
    console.log('Seeded Reverse List test cases');
  }

  // 3. Merge K Sorted Lists
  const mergeK = await prisma.problem.findFirst({
    where: { title: { contains: 'Merge' } }
  });

  if (mergeK) {
    await prisma.testCase.deleteMany({ where: { problemId: mergeK.id } });

    const mergeCases = [
      {
        problemId: mergeK.id,
        input: '1 4 5\n1 3 4\n2 6',
        expectedOutput: '1 1 2 3 4 4 5 6',
        isHidden: false,
        points: 13,
        order: 1
      },
      {
        problemId: mergeK.id,
        input: '2\n1',
        expectedOutput: '1 2',
        isHidden: false,
        points: 13,
        order: 2
      },
      {
        problemId: mergeK.id,
        input: '10 50\n5 25 100\n1 2',
        expectedOutput: '1 2 5 10 25 50 100',
        isHidden: true,
        points: 14,
        order: 3
      }
    ];

    for (const tc of mergeCases) {
      await prisma.testCase.create({ data: tc });
    }

    await prisma.problem.update({
      where: { id: mergeK.id },
      data: {
        description: `Merge multiple sorted arrays/sequences into one sorted output.

### Input Format:
- Multiple lines, each containing space-separated sorted integers.

### Output Format:
- Space-separated integers representing the merged sorted sequence.

### Example:
\`\`\`
Input:
1 4 5
1 3 4
2 6

Output:
1 1 2 3 4 4 5 6
\`\`\``,
        testCases: JSON.stringify(mergeCases.map(c => ({
          name: c.isHidden ? 'Hidden Test Case' : `Sample Test Case`,
          input: c.input,
          expected: c.expectedOutput,
          isHidden: c.isHidden,
          points: c.points
        })))
      }
    });
    console.log('Seeded Merge K Sorted Lists test cases');
  }

  console.log('Finished seeding test cases!');
}

seedTestCases().catch(console.error).finally(() => prisma.$disconnect());
