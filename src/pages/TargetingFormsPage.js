import React from 'react';
import { useSelector } from 'react-redux';
import { makeStyles } from '@material-ui/core/styles';
import { Helmet, useModulesManager, useTranslations } from '@openimis/fe-core';
import TargetingFormSearcher from '../components/TargetingFormSearcher';
import { INDIVIDUAL_MODULE_NAME, RIGHT_TARGETING_FORM_SEARCH } from '../constants';

const useStyles = makeStyles((theme) => ({ page: theme.page }));

function TargetingFormsPage() {
  const classes = useStyles();
  const { formatMessage } = useTranslations(INDIVIDUAL_MODULE_NAME, useModulesManager());
  const rights = useSelector((state) => state.core?.user?.i_user?.rights ?? []);

  if (!rights.includes(RIGHT_TARGETING_FORM_SEARCH)) return null;
  return (
    <div className={classes.page}>
      <Helmet title={formatMessage('menu.targetingForms')} />
      <TargetingFormSearcher rights={rights} />
    </div>
  );
}

export default TargetingFormsPage;
