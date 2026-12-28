import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { Grid, Paper, Tab } from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';
import { useModulesManager, useTranslations } from '@openimis/fe-core';
import ImportCheckPanel from '../components/ImportCheckPanel';
import {
  IMPORT_CHECK_TAB_VALUE, IMPORT_DATA_TAB_VALUE, INDIVIDUAL_MODULE_NAME, RIGHT_IMPORT_CHECK,
} from '../constants';
import ImportDataApiPage from './ImportDataApiPage';

const useStyles = makeStyles((theme) => ({
  bar: { ...theme.page, paddingBottom: 0 },
  page: theme.page,
  paper: theme.paper.paper,
  tableTitle: theme.table.title,
  tabs: { display: 'flex', alignItems: 'center' },
  selectedTab: { borderBottom: '4px solid white' },
  unselectedTab: { borderBottom: '4px solid transparent' },
}));

function ImportDataPage() {
  const classes = useStyles();
  const { formatMessage } = useTranslations(INDIVIDUAL_MODULE_NAME, useModulesManager());
  const rights = useSelector((state) => state.core?.user?.i_user?.rights ?? []);
  const [activeTab, setActiveTab] = useState(IMPORT_DATA_TAB_VALUE);

  if (!rights.includes(RIGHT_IMPORT_CHECK)) return <ImportDataApiPage />;

  return (
    <>
      <div className={classes.bar}>
        <Paper className={classes.paper}>
          <Grid container className={`${classes.tableTitle} ${classes.tabs}`}>
            {[IMPORT_DATA_TAB_VALUE, IMPORT_CHECK_TAB_VALUE].map((tab) => (
              <Tab
                key={tab}
                onChange={(_, value) => setActiveTab(value)}
                className={tab === activeTab ? classes.selectedTab : classes.unselectedTab}
                selected={tab === activeTab}
                value={tab}
                label={formatMessage(`importCheck.tab.${tab}`)}
              />
            ))}
          </Grid>
        </Paper>
      </div>
      <div hidden={activeTab !== IMPORT_DATA_TAB_VALUE}>
        <ImportDataApiPage />
      </div>
      {activeTab === IMPORT_CHECK_TAB_VALUE && (
        <div className={classes.page}>
          <ImportCheckPanel />
        </div>
      )}
    </>
  );
}

export default ImportDataPage;
