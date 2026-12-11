(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.TMEngine = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  const BLANK = '_';
  const MAX_STEPS = 2000;

  class TuringMachine {
    constructor(problem, input = '') {
      this.problem = problem;
      this.reset(input);
    }

    reset(input = '') {
      this.initialInput = String(input ?? '');
      const tape = {};
      for (let i = 0; i < this.initialInput.length; i++) {
        const ch = this.initialInput[i];
        if (ch !== BLANK) {
          tape[i] = ch;
        }
      }

      const initialSnapshot = {
        step: 0,
        state: this.problem.initialState,
        head: 0,
        tape,
        status: this._resolveStatus(this.problem.initialState),
        lastAction: null,
      };

      this.history = [initialSnapshot];
      this.cursor = 0;
    }

    _resolveStatus(state) {
      if ((this.problem.acceptStates || []).includes(state)) return 'accepted';
      if ((this.problem.rejectStates || []).includes(state)) return 'rejected';
      return 'running';
    }

    get current() {
      return this.history[this.cursor];
    }

    canStepBack() {
      return this.cursor > 0;
    }

    isHalted() {
      return this.current.status !== 'running';
    }

    readAt(tape, index) {
      return Object.prototype.hasOwnProperty.call(tape, index) ? tape[index] : BLANK;
    }

    stepForward() {
      if (this.cursor < this.history.length - 1) {
        this.cursor += 1;
        return this.current;
      }

      const curr = this.current;
      if (curr.status !== 'running') {
        return curr;
      }

      if (curr.step >= MAX_STEPS) {
        const limitSnapshot = {
          step: curr.step,
          state: curr.state,
          head: curr.head,
          tape: { ...curr.tape },
          status: 'step_limit',
          lastAction: {
            fromState: curr.state,
            readSymbol: this.readAt(curr.tape, curr.head),
            toState: curr.state,
            writeSymbol: this.readAt(curr.tape, curr.head),
            move: 'S',
            ruleKey: null,
            explanation: `Execution paused at safety limit (${MAX_STEPS} steps) to prevent an infinite loop.`,
          },
        };
        this.history.push(limitSnapshot);
        this.cursor += 1;
        return limitSnapshot;
      }

      const readSymbol = this.readAt(curr.tape, curr.head);
      const ruleKey = `${curr.state},${readSymbol}`;
      const rule = this.problem.transitions[ruleKey];

      if (!rule) {
        const rejectState = (this.problem.rejectStates && this.problem.rejectStates[0]) || 'q_reject';
        const nextSnapshot = {
          step: curr.step + 1,
          state: rejectState,
          head: curr.head,
          tape: { ...curr.tape },
          status: 'rejected',
          lastAction: {
            fromState: curr.state,
            readSymbol,
            toState: rejectState,
            writeSymbol: readSymbol,
            move: 'S',
            ruleKey: null,
            cellIndex: curr.head,
            explanation: `No transition is defined for state "${curr.state}" reading "${readSymbol === BLANK ? '␣ (blank)' : readSymbol}" at cell ${curr.head}. The machine halts and rejects the input.`,
          },
        };
        this.history.push(nextSnapshot);
        this.cursor += 1;
        return nextSnapshot;
      }

      const nextTape = { ...curr.tape };
      const writeSymbol = rule.write ?? readSymbol;
      if (writeSymbol === BLANK) {
        delete nextTape[curr.head];
      } else {
        nextTape[curr.head] = writeSymbol;
      }

      const moveDelta = rule.move === 'L' ? -1 : rule.move === 'R' ? 1 : 0;
      const nextHead = curr.head + moveDelta;
      const nextState = rule.nextState;
      const nextStatus = this._resolveStatus(nextState);

      const nextSnapshot = {
        step: curr.step + 1,
        state: nextState,
        head: nextHead,
        tape: nextTape,
        status: nextStatus,
        lastAction: {
          fromState: curr.state,
          readSymbol,
          toState: nextState,
          writeSymbol,
          move: rule.move,
          ruleKey,
          cellIndex: curr.head,
          explanation: rule.explain || this._defaultExplanation(curr.state, readSymbol, rule, curr.head),
        },
      };

      this.history.push(nextSnapshot);
      this.cursor += 1;
      return nextSnapshot;
    }

    stepBackward() {
      if (this.cursor > 0) {
        this.cursor -= 1;
      }
      return this.current;
    }

    jumpToStep(stepIndex) {
      if (stepIndex >= 0 && stepIndex < this.history.length) {
        this.cursor = stepIndex;
      }
      return this.current;
    }

    runToEnd(maxSteps = MAX_STEPS) {
      let guard = 0;
      while (this.current.status === 'running' && guard < maxSteps) {
        this.stepForward();
        guard += 1;
      }
      return this.current;
    }

    getTapeString(snapshot = this.current) {
      const keys = Object.keys(snapshot.tape).map(Number);
      if (keys.length === 0) return '';
      const min = Math.min(...keys);
      const max = Math.max(...keys);
      let out = '';
      for (let i = min; i <= max; i++) {
        out += this.readAt(snapshot.tape, i);
      }
      return out.replace(/^_+|_+$/g, '');
    }

    _defaultExplanation(state, readSymbol, rule, cellIndex) {
      const readLabel = readSymbol === BLANK ? '␣ (blank)' : `'${readSymbol}'`;
      const writeLabel = rule.write === BLANK ? '␣ (blank)' : `'${rule.write}'`;
      const dirLabel = rule.move === 'L' ? 'Left' : rule.move === 'R' ? 'Right' : 'Stay';
      return `In state ${state} at cell ${cellIndex}, read ${readLabel}, write ${writeLabel}, move ${dirLabel}, and transition to ${rule.nextState}.`;
    }
  }

  return { TuringMachine, BLANK, MAX_STEPS };
});
