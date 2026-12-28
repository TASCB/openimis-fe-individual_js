import React from 'react';
import { injectIntl } from 'react-intl';
import { withTheme, withStyles } from '@material-ui/core/styles';
import {
  Grid, Typography, Button, IconButton, Divider,
} from '@material-ui/core';
import { Add, Delete } from '@material-ui/icons';
import { formatMessage, formatMessageWithValues, TextInput } from '@openimis/fe-core';
import { INDIVIDUAL_MODULE_NAME } from '../../constants';

const styles = (theme) => ({
  sectionTitle: { fontWeight: 600, marginBottom: theme.spacing(1) },
  meta: { color: theme.palette.text.secondary, marginTop: theme.spacing(1) },
});

const isNumber = (v) => v !== '' && v !== null && v !== undefined && !Number.isNaN(Number(v));

const codesText = (codes) => (codes || []).join(', ');
const codesList = (text) => String(text || '').split(',').map((c) => c.trim()).filter((c) => c !== '');

export const toForm = (formula) => ({
  ...formula,
  questionnaires: codesText(formula.questionnaires),
  indicators: (formula.indicators || []).map((ind) => ({ ...ind, codes: codesText(ind.codes) })),
});

export const fromForm = (form) => ({
  ...form,
  questionnaires: codesList(form.questionnaires),
  cutoff: Number(form.cutoff),
  intercept: Number(form.intercept),
  size: { ...form.size, coef: Number(form.size?.coef) },
  crowding: { ...form.crowding, coef: Number(form.crowding?.coef) },
  score_1_100: { low: Number(form.score_1_100?.low), high: Number(form.score_1_100?.high) },
  indicators: (form.indicators || []).map((ind) => ({ ...ind, codes: codesList(ind.codes), coef: Number(ind.coef) })),
});

export const validateForm = (intl, form) => {
  const message = (key) => formatMessage(intl, INDIVIDUAL_MODULE_NAME, `pmt.formula.validation.${key}`);
  const numbers = [form.cutoff, form.intercept, form.size?.coef, form.crowding?.coef,
    form.score_1_100?.low, form.score_1_100?.high];
  if (!numbers.every(isNumber) || !form.crowding?.rooms_field) return message('coefRequired');
  if (Number(form.cutoff) <= 0 || Number(form.cutoff) > 50) return message('cutoffRange');
  const rows = form.indicators || [];
  if (!rows.length || rows.some((r) => !r.key || !r.field || !codesList(r.codes).length || !isNumber(r.coef))) {
    return message('indicatorIncomplete');
  }
  if (new Set(rows.map((r) => r.key)).size !== rows.length) return message('indicatorDuplicate');
  return null;
};

function PmtFormulaForm({
  intl, classes, form, readOnly, onChange,
}) {
  const set = (path, v) => {
    const [head, sub] = path.split('.');
    onChange(sub ? { ...form, [head]: { ...form[head], [sub]: v } } : { ...form, [head]: v });
  };
  const setRow = (idx, key, v) => onChange({
    ...form,
    indicators: form.indicators.map((r, i) => (i === idx ? { ...r, [key]: v } : r)),
  });
  const scalars = [
    ['cutoff', 'pmt.formula.field.cutoff'],
    ['intercept', 'pmt.formula.model.intercept'],
    ['size.coef', 'pmt.formula.model.sizeCoef'],
    ['crowding.coef', 'pmt.formula.model.crowdingCoef'],
    ['crowding.rooms_field', 'pmt.formula.model.roomsField'],
    ['score_1_100.low', 'pmt.formula.model.low'],
    ['score_1_100.high', 'pmt.formula.model.high'],
    ['questionnaires', 'pmt.formula.model.questionnaires'],
  ];
  const valueAt = (path) => {
    const [head, sub] = path.split('.');
    const v = sub ? form[head]?.[sub] : form[head];
    return v === undefined || v === null ? '' : String(v);
  };
  const members = form.members || {};

  return (
    <>
      <Typography variant="h6" className={classes.sectionTitle}>
        {formatMessage(intl, INDIVIDUAL_MODULE_NAME, 'pmt.formula.coefficients.title')}
      </Typography>
      <Grid container spacing={2}>
        {scalars.map(([path, label]) => (
          <Grid item xs={12} sm={6} md={3} key={path}>
            <TextInput
              module={INDIVIDUAL_MODULE_NAME}
              label={label}
              value={valueAt(path)}
              readOnly={readOnly}
              onChange={(v) => set(path, v)}
            />
          </Grid>
        ))}
      </Grid>
      <Typography variant="body2" className={classes.meta}>
        {formatMessageWithValues(intl, INDIVIDUAL_MODULE_NAME, 'pmt.formula.model.scale', {
          bands: (form.size?.scale || []).length,
        })}
        {members.status_field ? ` · ${formatMessageWithValues(intl, INDIVIDUAL_MODULE_NAME, 'pmt.formula.model.members', {
          field: members.status_field, codes: codesText(members.count_codes),
        })}` : ''}
      </Typography>

      <Divider style={{ margin: '16px 0' }} />

      <Typography variant="h6" className={classes.sectionTitle}>
        {formatMessage(intl, INDIVIDUAL_MODULE_NAME, 'pmt.formula.model.indicators')}
      </Typography>
      {(form.indicators || []).map((row, idx) => (
        // eslint-disable-next-line react/no-array-index-key
        <Grid container spacing={2} alignItems="center" key={idx}>
          <Grid item xs={12} sm={3}>
            <TextInput
              module={INDIVIDUAL_MODULE_NAME}
              label="pmt.formula.model.key"
              value={row.key || ''}
              readOnly={readOnly}
              onChange={(v) => setRow(idx, 'key', v)}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextInput
              module={INDIVIDUAL_MODULE_NAME}
              label={row.source === 'head' ? 'pmt.formula.model.headField' : 'pmt.formula.model.field'}
              value={row.field || ''}
              readOnly={readOnly}
              onChange={(v) => setRow(idx, 'field', v)}
            />
          </Grid>
          <Grid item xs={8} sm={3}>
            <TextInput
              module={INDIVIDUAL_MODULE_NAME}
              label="pmt.formula.model.codes"
              value={row.codes || ''}
              readOnly={readOnly}
              onChange={(v) => setRow(idx, 'codes', v)}
            />
          </Grid>
          <Grid item xs={3} sm={2}>
            <TextInput
              module={INDIVIDUAL_MODULE_NAME}
              label="pmt.formula.model.coef"
              value={row.coef === undefined || row.coef === null ? '' : String(row.coef)}
              readOnly={readOnly}
              onChange={(v) => setRow(idx, 'coef', v)}
            />
          </Grid>
          {!readOnly && (
            <Grid item>
              <IconButton
                size="small"
                onClick={() => onChange({ ...form, indicators: form.indicators.filter((r, i) => i !== idx) })}
              >
                <Delete />
              </IconButton>
            </Grid>
          )}
        </Grid>
      ))}
      {!readOnly && (
        <Button
          startIcon={<Add />}
          size="small"
          onClick={() => onChange({
            ...form,
            indicators: [...(form.indicators || []), {
              key: '', source: 'household', field: '', codes: '', coef: '',
            }],
          })}
        >
          {formatMessage(intl, INDIVIDUAL_MODULE_NAME, 'pmt.formula.model.add')}
        </Button>
      )}
    </>
  );
}

export default injectIntl(withTheme(withStyles(styles)(PmtFormulaForm)));
