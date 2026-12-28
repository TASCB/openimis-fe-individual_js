import React, {
  useEffect, useMemo, useRef, useState,
} from 'react';
import { connect } from 'react-redux';
import { bindActionCreators } from 'redux';
import { injectIntl } from 'react-intl';
import { withTheme, withStyles } from '@material-ui/core/styles';
import {
  Tab, Typography, Button, CircularProgress,
} from '@material-ui/core';
import Alert from '@material-ui/lab/Alert';
import {
  formatMessage,
  PublishedComponent,
  ProgressOrError,
  journalize,
  coreConfirm,
  clearConfirm,
  withModulesManager,
} from '@openimis/fe-core';
import {
  PMT_FORMULA_TAB_VALUE,
  INDIVIDUAL_MODULE_NAME,
  RIGHT_PMT_FORMULA_UPDATE,
} from '../../constants';
import { fetchPmtGlobalFormula, updatePmtGlobalFormula } from '../../actions';
import { parseFormula } from '../../util/pmt-formula';
import PmtFormulaForm, { toForm, fromForm, validateForm } from './PmtFormulaForm';

const styles = (theme) => ({
  paper: { padding: theme.spacing(2) },
  meta: { color: theme.palette.text.secondary, marginBottom: theme.spacing(1) },
  pendingAlert: { marginBottom: theme.spacing(2) },
  inlineAlert: { marginTop: theme.spacing(1) },
  buttonContainer: { marginTop: theme.spacing(2), display: 'flex', gap: theme.spacing(1) },
});

function PmtFormulaTabLabel({
  intl, onChange, tabStyle, isSelected,
}) {
  return (
    <Tab
      onChange={onChange}
      className={tabStyle(PMT_FORMULA_TAB_VALUE)}
      selected={isSelected(PMT_FORMULA_TAB_VALUE)}
      value={PMT_FORMULA_TAB_VALUE}
      style={{ fontWeight: 'bold' }}
      label={formatMessage(intl, INDIVIDUAL_MODULE_NAME, 'pmt.formula.tab')}
    />
  );
}

function PmtFormulaTabPanelComponent({
  intl,
  classes,
  value,
  rights,
  modulesManager,
  pmtGlobalFormula,
  fetchingPmtGlobalFormula,
  errorPmtGlobalFormula,
  submittingPmtFormulaUpdate,
  pmtFormulaUpdateMutation,
  confirmed,
  fetchPmtGlobalFormula: fetchAction,
  updatePmtGlobalFormula: updateAction,
  journalize: journalizeAction,
  coreConfirm: confirmAction,
  clearConfirm: clearConfirmAction,
}) {
  const canEdit = (rights || []).includes(RIGHT_PMT_FORMULA_UPDATE);
  const [form, setForm] = useState(null);
  const [pendingSubmit, setPendingSubmit] = useState(false);
  const prevSubmitRef = useRef();
  const isActiveTab = value === PMT_FORMULA_TAB_VALUE;

  // Fetch once when this tab becomes active.
  useEffect(() => {
    if (isActiveTab && !pmtGlobalFormula && !fetchingPmtGlobalFormula) {
      fetchAction();
    }
  }, [isActiveTab]);

  // Hydrate local form state from the loaded record.
  useEffect(() => {
    const formula = parseFormula(pmtGlobalFormula);
    setForm(formula ? toForm(formula) : null);
  }, [pmtGlobalFormula]);

  // Journalize mutation completion + refetch so the new pending state shows.
  useEffect(() => {
    if (prevSubmitRef.current && !submittingPmtFormulaUpdate) {
      journalizeAction(pmtFormulaUpdateMutation);
      fetchAction();
    }
  }, [submittingPmtFormulaUpdate]);
  useEffect(() => { prevSubmitRef.current = submittingPmtFormulaUpdate; });

  const hasPending = !!pmtGlobalFormula?.hasPendingTask;
  const readOnly = !canEdit || hasPending;

  const validationError = useMemo(() => (form ? validateForm(intl, form) : null), [form]);

  // Confirmation flow (canonical coreConfirm pattern).
  useEffect(() => {
    if (pendingSubmit && confirmed) {
      updateAction(modulesManager, pmtGlobalFormula.id, fromForm(form), !!pmtGlobalFormula.isActive);
    }
    if (pendingSubmit && confirmed !== null) {
      setPendingSubmit(false);
    }
    return () => confirmed !== null && clearConfirmAction(false);
  }, [confirmed]);

  const onSubmit = () => {
    setPendingSubmit(true);
    confirmAction(
      formatMessage(intl, INDIVIDUAL_MODULE_NAME, 'pmt.formula.submit.confirm.title'),
      formatMessage(intl, INDIVIDUAL_MODULE_NAME, 'pmt.formula.submit.confirm.message'),
    );
  };

  if (!isActiveTab) return null;

  return (
    <PublishedComponent
      pubRef="policyHolder.TabPanel"
      module="individual"
      index={PMT_FORMULA_TAB_VALUE}
      value={value}
    >
      <div className={classes.paper}>
        <ProgressOrError progress={fetchingPmtGlobalFormula} error={errorPmtGlobalFormula} />

        {pmtGlobalFormula && (
          <Typography variant="body2" className={classes.meta}>
            {formatMessage(intl, INDIVIDUAL_MODULE_NAME, 'pmt.formula.version')}
            {`: ${pmtGlobalFormula.version ?? '-'} `}
            {pmtGlobalFormula.updatedBy ? `· ${pmtGlobalFormula.updatedBy}` : ''}
            {form?.name ? ` · ${form.name}` : ''}
          </Typography>
        )}

        {hasPending && (
          <Alert severity="warning" className={classes.pendingAlert}>
            {formatMessage(intl, INDIVIDUAL_MODULE_NAME, 'pmt.formula.pendingNotice')}
          </Alert>
        )}

        {form && <PmtFormulaForm form={form} readOnly={readOnly} onChange={setForm} />}

        {validationError && !readOnly && (
          <Alert severity="error" className={classes.inlineAlert}>
            {validationError}
          </Alert>
        )}

        <div className={classes.buttonContainer}>
          <Button
            variant="contained"
            color="primary"
            onClick={onSubmit}
            disabled={readOnly || !!validationError || submittingPmtFormulaUpdate || !form}
            startIcon={submittingPmtFormulaUpdate ? <CircularProgress size={20} /> : null}
          >
            {formatMessage(intl, INDIVIDUAL_MODULE_NAME, 'pmt.formula.submit.button')}
          </Button>
        </div>
      </div>
    </PublishedComponent>
  );
}

const mapStateToProps = (state) => ({
  pmtGlobalFormula: state.individual.pmtGlobalFormula,
  fetchingPmtGlobalFormula: state.individual.fetchingPmtGlobalFormula,
  errorPmtGlobalFormula: state.individual.errorPmtGlobalFormula,
  submittingPmtFormulaUpdate: state.individual.submittingPmtFormulaUpdate,
  pmtFormulaUpdateMutation: state.individual.pmtFormulaUpdateMutation,
  confirmed: state.core.confirmed,
});

const mapDispatchToProps = (dispatch) => bindActionCreators(
  {
    fetchPmtGlobalFormula,
    updatePmtGlobalFormula,
    journalize,
    coreConfirm,
    clearConfirm,
  },
  dispatch,
);

const PmtFormulaTabPanel = withModulesManager(
  injectIntl(withTheme(withStyles(styles)(
    connect(mapStateToProps, mapDispatchToProps)(PmtFormulaTabPanelComponent),
  ))),
);

export { PmtFormulaTabLabel, PmtFormulaTabPanel };
