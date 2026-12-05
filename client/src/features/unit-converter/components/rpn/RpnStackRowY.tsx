import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { CalculatorFieldDisplay } from '@/components/unit-converter/components/CalculatorFieldDisplay';
import { CommonFieldWidth, RpnBtnWidth } from '@/components/unit-converter/constants';
import type {
  UseCalculatorControllerReturn, RpnBinaryOp,
} from '@/components/unit-converter/hooks/useCalculatorControllerReturn';

interface RpnStackRowYProps {
  controller: UseCalculatorControllerReturn;
  flashRpnField3: boolean;
  // Shared X-register focus-preservation mousedown (see useRpnXEditField).
  onOpButtonMouseDown: (e: React.MouseEvent) => void;
}

/**
 * y row (bottom of stack display, just above the x-register): the
 * stack[2] register plus ENTER/DROP, UNDO/PULL, the four unit-aware
 * binary operators (× ÷ + −, or their unit-preserving variants with
 * SHIFT), and LASTx/SWAP.
 */
export function RpnStackRowY({ controller, flashRpnField3, onOpButtonMouseDown }: RpnStackRowYProps) {
  const {
    shiftActive, setShiftActive,
    calculatorPrecision,
    rpnStack, previousRpnStack,
    preserveSourceUnit,
    copyRpnField,
    applyRpnBinary, canApplyRpnBinary,
    pushToRpnStack, dropRpnStack, undoRpnStack, pullFromPane,
    swapRpnXY, recallLastX,
    formatNumberWithSeparators, t,
  } = controller;

  const yBinaryButtons: Array<{ id: string; label: string; shiftLabel: string; nameKey: string; shiftNameKey: string; op: RpnBinaryOp; shiftOp: RpnBinaryOp }> = [
    { id: 'mul', label: '×ᵤ', shiftLabel: '×', nameKey: 'op-name-multiply-units', shiftNameKey: 'op-name-multiply-keep-x', op: 'mulUnit', shiftOp: 'mul' },
    { id: 'div', label: '÷ᵤ', shiftLabel: '÷', nameKey: 'op-name-divide-units', shiftNameKey: 'op-name-divide-keep-x', op: 'divUnit', shiftOp: 'div' },
    { id: 'add', label: '+ᵤ', shiftLabel: '+', nameKey: 'op-name-add-units', shiftNameKey: 'op-name-add-keep-x', op: 'addUnit', shiftOp: 'add' },
    { id: 'sub', label: '−ᵤ', shiftLabel: '−', nameKey: 'op-name-subtract-units', shiftNameKey: 'op-name-subtract-keep-x', op: 'subUnit', shiftOp: 'sub' },
  ];

  return (
    <div
      className="grid gap-2 items-center"
      style={{ gridTemplateColumns: `${CommonFieldWidth} repeat(8, ${RpnBtnWidth})` }}
    >
      <CalculatorFieldDisplay
        value={rpnStack[2]}
        onMouseDown={onOpButtonMouseDown}
        onClick={() => copyRpnField(2)}
        isFlashing={flashRpnField3}
        formatNumberWithSeparators={formatNumberWithSeparators}
        precision={calculatorPrecision}
        testId="rpn-field-y"
        label="Y"
        preserveSourceUnit={preserveSourceUnit}
      />
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            data-testid={shiftActive ? 'button-rpn-drop' : 'button-rpn-enter'}
            className={`text-xs font-mono w-full border !border-border/30 ${shiftActive && !rpnStack[3] ? 'text-muted-foreground/50' : 'text-foreground hover:text-accent'}`}
            style={{ gridColumn: 'span 2' }}
            disabled={shiftActive && !rpnStack[3]}
            onMouseDown={onOpButtonMouseDown}
            onClick={() => { shiftActive ? dropRpnStack() : pushToRpnStack(); setShiftActive(false); }}
          >
            {shiftActive ? 'DROP' : 'ENTER'}
          </Button>
        </TooltipTrigger>
        <TooltipContent>{shiftActive ? t('rpn-tooltip-drop') : t('rpn-tooltip-enter')}</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            data-testid={shiftActive ? 'button-rpn-pull' : 'button-rpn-undo'}
            className={`text-xs font-mono w-full border !border-border/30 ${shiftActive ? 'text-foreground hover:text-accent' : (!previousRpnStack.some(v => v !== null) ? 'text-muted-foreground/50' : 'text-foreground hover:text-accent')}`}
            disabled={!shiftActive && !previousRpnStack.some(v => v !== null)}
            onMouseDown={onOpButtonMouseDown}
            onClick={() => { shiftActive ? pullFromPane() : undoRpnStack(); setShiftActive(false); }}
          >
            {shiftActive ? 'PULL' : 'UNDO'}
          </Button>
        </TooltipTrigger>
        <TooltipContent>{shiftActive ? t('rpn-tooltip-pull') : t('rpn-tooltip-undo')}</TooltipContent>
      </Tooltip>
      {yBinaryButtons.map((btn, i) => {
        const currentOp = shiftActive ? btn.shiftOp : btn.op;
        const isDisabled = !canApplyRpnBinary(currentOp);
        return (
          <Button
            key={`y-bin-${i}`}
            variant="ghost"
            size="sm"
            data-testid={`button-rpn-${btn.id}`}
            className={`text-xs font-mono w-full border !border-border/30 ${isDisabled ? 'text-muted-foreground/50' : 'text-foreground hover:text-accent'}`}
            onMouseDown={onOpButtonMouseDown}
            onClick={() => { applyRpnBinary(currentOp); setShiftActive(false); }}
            disabled={isDisabled}
            aria-label={shiftActive ? `${btn.shiftLabel} ${t(btn.shiftNameKey)}` : `${btn.label} ${t(btn.nameKey)}`}
          >
            {shiftActive ? btn.shiftLabel : btn.label}
          </Button>
        );
      })}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            data-testid={shiftActive ? 'button-rpn-swap' : 'button-rpn-lastx'}
            className="text-xs font-mono w-full border !border-border/30 text-foreground hover:text-accent"
            onMouseDown={onOpButtonMouseDown}
            onClick={() => { shiftActive ? swapRpnXY() : recallLastX(); setShiftActive(false); }}
          >
            {shiftActive ? 'SWAP' : 'LASTx'}
          </Button>
        </TooltipTrigger>
        <TooltipContent>{shiftActive ? t('rpn-tooltip-swap') : t('rpn-tooltip-lastx')}</TooltipContent>
      </Tooltip>
    </div>
  );
}
