import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { program } from '../src/core/trace';
import type { Algorithm } from '../src/core/trace';
const available = spawnSync('python3', ['--version']).status === 0;
const checks: Record<Algorithm, string> = {
  sum: 'assert sum_values([4,-7,2]) == -1\nassert sum_values([]) == 0',
  maximum: 'assert maximum([-7,-2,-9]) == -2',
  linear: 'assert search([5,2,7],7) == 2\nassert search([],8) == -1',
  binary: 'assert search([1,3,8,12],8) == 2\nassert search([1],3) == -1',
  bubble: 'assert sort([3,1,2,2]) == [1,2,2,3]',
  reverse: 'assert reverse([1,2,3]) == [3,2,1]',
  prefix: 'assert prefix([3,-1,2]) == [0,3,2,4]',
  kadane: 'assert max_sum([-5,-2,-8]) == -2\nassert max_sum([-2,3,-1,4]) == 6',
  window: 'assert max_window([-4,-2,-3],2) == -5',
  stack:
    'import contextlib, io\ns=io.StringIO()\nwith contextlib.redirect_stdout(s): demo([3,2])\nassert s.getvalue() == "2\\n3\\n"',
  linked:
    'class Node:\n    def __init__(self,value,next=None): self.value,self.next=value,next\nhead=reverse(Node(1,Node(2,Node(3))))\nassert [head.value,head.next.value,head.next.next.value] == [3,2,1]\nassert head.next.next.next is None',
  tree: 'import contextlib, io\ns=io.StringIO()\nwith contextlib.redirect_stdout(s): inorder([4,2,6,1,3])\nassert list(map(int,s.getvalue().split())) == [1,2,3,4,6]',
  bfs: 'import contextlib, io\ns=io.StringIO()\nwith contextlib.redirect_stdout(s): bfs([[1,2],[0,2],[1,0,3],[2]])\nassert list(map(int,s.getvalue().split())) == [0,1,2,3]',
  dp: 'assert ways(6) == 13\nassert ways(0) == 1',
};
for (const [algorithm, checksCode] of Object.entries(checks))
  test(`${algorithm}: execute the displayed Python reference`, { skip: !available }, () => {
    const result = spawnSync(
      'python3',
      ['-c', program(algorithm as Algorithm, 'python').code.join('\n') + '\n' + checksCode],
      { encoding: 'utf8', timeout: 5000 },
    );
    assert.equal(result.status, 0, result.stderr);
  });
