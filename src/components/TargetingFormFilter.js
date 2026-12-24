import React from 'react';
import { injectIntl } from 'react-intl';
import {
  Grid, MenuItem, TextField, withStyles, withTheme,
} from '@material-ui/core';
import { formatMessage, PublishedComponent } from '@openimis/fe-core';
import { INDIVIDUAL_MODULE_NAME, TARGETING_FORM_TYPES } from '../constants';
import { defaultFilterStyles } from '../util/styles';

const DATES = [
  { id: 'dateCreated_Gte', label: 'targetingForm.uploadedFrom', time: 'T00:00:00' },
  { id: 'dateCreated_Lte', label: 'targetingForm.uploadedTo', time: 'T23:59:59' },
];

const toUtc = (day, time) => new Date(`${day}${time}`).toISOString().slice(0, 19);

function TargetingFormFilter({
  intl, classes, filters, onChangeFilters,
}) {
  const type = filters?.formType?.value ?? '';

  return (
    <Grid container className={classes.form}>
      <Grid item xs={12}>
        <PublishedComponent
          pubRef="location.DetailedLocationFilter"
          withNull
          filters={filters}
          onChangeFilters={onChangeFilters}
          anchor="parentLocation"
        />
      </Grid>
      <Grid item xs={3} className={classes.item}>
        <TextField
          select
          fullWidth
          label={formatMessage(intl, INDIVIDUAL_MODULE_NAME, 'targetingForm.type')}
          value={type}
          onChange={({ target: { value } }) => onChangeFilters([
            { id: 'formType', value: value || null, filter: `formType: "${value}"` },
          ])}
          InputLabelProps={{ shrink: true }}
          SelectProps={{ displayEmpty: true }}
        >
          <MenuItem value="">{formatMessage(intl, INDIVIDUAL_MODULE_NAME, 'targetingForm.type.any')}</MenuItem>
          {TARGETING_FORM_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
        </TextField>
      </Grid>
      {DATES.map(({ id, label, time }) => (
        <Grid item xs={3} key={id} className={classes.item}>
          <PublishedComponent
            pubRef="core.DatePicker"
            module={INDIVIDUAL_MODULE_NAME}
            label={label}
            value={filters?.[id]?.value ?? null}
            onChange={(day) => onChangeFilters([
              { id, value: day || null, filter: day ? `${id}: "${toUtc(day, time)}"` : null },
            ])}
          />
        </Grid>
      ))}
    </Grid>
  );
}

export default injectIntl(withTheme(withStyles(defaultFilterStyles)(TargetingFormFilter)));
