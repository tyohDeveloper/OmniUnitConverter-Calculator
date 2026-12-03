import React from 'react';
import { motion } from 'framer-motion';
import type { CalcValue } from '@/lib/units/calcValue';
import { formatDimensions } from '@/lib/unit-symbols/formatDimensions';
import { formatCalcValueDisplay } from '@/lib/calculator/formatCalcValueDisplay';
import { FIELD_HEIGHT } from '../constants';
import { useUiText } from '../hooks/useUiText';

// §1.6: the display formula is single-sourced in
// lib/calculator/formatCalcValueDisplay, which uses composeUnit
// DisplaySymbol under the hood. The previous version accepted
// formatDimensions and applyPrefixToKgUnit as props (prop-drilled
// from every caller); those are pure lib fns and belong to the
// view's own imports, not the caller's prop bag.

interface CalculatorFieldDisplayProps {
  value: CalcValue | null;
  onClick?: () => void;
  onMouseDown?: (e: React.MouseEvent) => void;
  /** Register or field name ("Y", "Field 1"). With a label the field is
   *  always a focusable button named with its value (AX-8 F-10, F-12). */
  label?: string;
  /** Read as the description of an empty labelled field. */
  emptyHint?: string;
  isFlashing?: boolean;
  isResult?: boolean;
  formatNumberWithSeparators: (value: number, precision: number) => string;
  precision: number;
  width?: string;
  className?: string;
  testId?: string;
  preserveSourceUnit?: boolean;
}

export function CalculatorFieldDisplay({
  value,
  onClick,
  onMouseDown,
  label,
  emptyHint,
  isFlashing = false,
  isResult = false,
  formatNumberWithSeparators,
  precision,
  width,
  className = '',
  testId,
  preserveSourceUnit = false,
}: CalculatorFieldDisplayProps) {
  const t = useUiText();
  const descriptionId = React.useId();
  const baseClass = isResult 
    ? 'px-3 bg-muted/20 border border-accent/50 rounded-md flex items-center justify-between select-none'
    : 'px-3 bg-muted/30 border border-border/50 rounded-md flex items-center justify-between select-none';
  
  const interactiveClass = value 
    ? (isResult
        ? 'cursor-pointer hover:bg-accent/15 active:bg-accent/25 hover:border-accent/70 hover:shadow-sm transition-all duration-150'
        : 'cursor-pointer hover:bg-accent/10 active:bg-accent/20 hover:border-l-accent hover:border-l-2 hover:shadow-sm transition-all duration-150')
    : '';

  const useSourceDisplay = preserveSourceUnit && value?.originalUnit != null && value?.originalValue != null;

  const displayData = value
    ? useSourceDisplay
      ? {
          formattedValue: formatNumberWithSeparators(value.originalValue!, precision),
          unitSymbol: value.originalUnit!,
        }
      : formatCalcValueDisplay(value.value, formatDimensions(value.dimensions), value.prefix, precision, formatNumberWithSeparators)
    : null;

  const content = (
    <>
      <span className={`text-sm font-mono truncate ${isResult ? 'text-primary font-bold' : 'text-foreground'}`}>
        {displayData?.formattedValue || ''}
      </span>
      <span className="text-xs font-mono text-muted-foreground ml-2 shrink-0">
        {displayData?.unitSymbol || ''}
      </span>
    </>
  );

  const motionProps = {
    className: `${baseClass} ${interactiveClass} ${className}`,
    style: { height: FIELD_HEIGHT, width, pointerEvents: 'auto' as const },
    animate: {
      opacity: isFlashing ? [1, 0.3, 1] : 1,
      scale: isFlashing ? [1, 1.02, 1] : 1,
    },
    transition: { duration: 0.3 },
    'data-testid': testId,
  };

  if (label && onClick) {
    const spoken = displayData
      ? `${label}: ${[displayData.formattedValue, displayData.unitSymbol].filter(Boolean).join(' ')}`
      : `${label}: ${t('empty')}`;
    // An empty field stays focusable (aria-disabled, not disabled) so a
    // screen-reader user can find it and hear how to fill it.
    return (
      <motion.button
        type="button"
        aria-label={spoken}
        aria-describedby={descriptionId}
        aria-disabled={value ? undefined : true}
        onMouseDown={onMouseDown}
        onClick={value ? onClick : undefined}
        {...motionProps}
      >
        {content}
        <span id={descriptionId} hidden>{value ? t('Copy') : emptyHint}</span>
      </motion.button>
    );
  }

  if (value && onClick) {
    return (
      <motion.button
        type="button"
        onMouseDown={onMouseDown}
        onClick={onClick}
        {...motionProps}
      >
        {content}
      </motion.button>
    );
  }

  return (
    <motion.div {...motionProps}>
      {content}
    </motion.div>
  );
}
