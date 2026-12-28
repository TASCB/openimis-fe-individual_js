import React from 'react';
import { FormattedMessage } from '@openimis/fe-core';
import { parseFormula } from '../../util/pmt-formula';

const show = (v) => (v === undefined || v === null ? '-' : String(v));

const PmtFormulaTaskTableHeaders = () => [
  <FormattedMessage module="individual" id="pmt.formula.field.cutoff" />,
  <FormattedMessage module="individual" id="pmt.formula.model.intercept" />,
  <FormattedMessage module="individual" id="pmt.formula.model.sizeCoef" />,
  <FormattedMessage module="individual" id="pmt.formula.model.crowdingCoef" />,
  <FormattedMessage module="individual" id="pmt.formula.model.count" />,
];

const PmtFormulaTaskItemFormatters = () => [
  (data) => show(parseFormula(data)?.cutoff),
  (data) => show(parseFormula(data)?.intercept),
  (data) => show(parseFormula(data)?.size?.coef),
  (data) => show(parseFormula(data)?.crowding?.coef),
  (data) => show(parseFormula(data)?.indicators?.length),
];

export { PmtFormulaTaskTableHeaders, PmtFormulaTaskItemFormatters };
